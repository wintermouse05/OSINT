import {ContractValidator, DomainError} from '@osint/contracts';
import type {
  ArtifactRef, BasePlugin, CompiledPlan, CompiledPluginStep, ExecutionContext,
  HostnameRecord, PipelineArtifactStore, ScanContext, ScanStatus, Scope,
} from '@osint/contracts';
import {hashCanonical} from './hash.js';
import {canonicalHostname, canonicalScope, isWithinScope} from './scope.js';
import {asHostname, mergeHostnames} from './hostnames.js';

export interface StepResult {
  readonly step_id: string;
  readonly role: 'collection' | 'merge';
  readonly status: 'succeeded' | 'failed' | 'cancelled' | 'skipped';
  readonly records: readonly HostnameRecord[];
  readonly artifacts: readonly ArtifactRef[];
  readonly output: ArtifactRef | null;
  readonly complete: boolean;
  readonly truncated: boolean;
  readonly error_code: string | null;
  readonly rejected: Readonly<Record<string, number>>;
}
export interface PipelinePorts {
  readonly scan_id: string;
  readonly store: PipelineArtifactStore;
  readonly now: () => string;
  readonly createId: () => string;
  resolvePlugin(id: string, version: string): BasePlugin;
  createContext(scan: ScanContext, step: CompiledPluginStep, inputs: readonly ArtifactRef[], signal: AbortSignal): ExecutionContext;
}
export interface CollectionPipelineResult {
  readonly status: Extract<ScanStatus, 'completed' | 'partial' | 'failed' | 'cancelled'>;
  readonly steps: readonly StepResult[];
  readonly observed_assets: readonly HostnameRecord[];
  readonly merged: readonly HostnameRecord[];
}

// Executor này kiểm chứng collection/merge; vòng đời job bền vững thuộc Worker/Repository ở mốc sau.
export class CollectionPipelineExecutor {
  constructor(private readonly validator: ContractValidator, private readonly maxHosts = 10_000) {
    if (!Number.isSafeInteger(maxHosts) || maxHosts <= 0 || maxHosts > 10_000) {
      throw new DomainError('INVALID_LIMIT', 'Giới hạn hostname phải từ 1 đến 10.000.');
    }
  }

  async run(plan: CompiledPlan, scopeInput: Scope, ports: PipelinePorts, signal: AbortSignal): Promise<CollectionPipelineResult> {
    const scope = canonicalScope(scopeInput);
    const {plan_hash, ...snapshot} = plan;
    if (hashCanonical(scope) !== plan.scope_fingerprint || hashCanonical(snapshot) !== plan_hash) {
      throw new DomainError('PLAN_MISMATCH', 'Plan hoặc Scope không khớp snapshot đã khóa.');
    }
    if (plan.steps.some(step => step.kind === 'plugin' && step.role !== 'collection')) {
      throw new DomainError('CAPABILITY_UNAVAILABLE', 'Executor giai đoạn này chỉ hỗ trợ collection và merge.');
    }
    signal.throwIfAborted();
    const owner = (stepId: string, runId: string | null, contract: 'domain_seed/v1' | 'hostname_set/v1') => ({
      scan_id: ports.scan_id, producer_step_id: stepId, tool_run_id: runId,
      artifact_class: 'derived' as const, contract_id: contract, schema_version: '1.0' as const,
      scope_fingerprint: plan.scope_fingerprint,
    });
    const seed = await ports.store.writeRecords(owner('seed', null, 'domain_seed/v1'), {
      contract_id: 'domain_seed/v1', schema_version: '1.0', scan_id: ports.scan_id,
      scope_fingerprint: plan.scope_fingerprint, records: [{root_domain: scope.root_domain}],
    }, {complete: true, truncated: false, record_count: 1});
    const outputs = new Map<string, ArtifactRef>([['seed', seed]]);
    const results: StepResult[] = [];
    const observedNames = new Set<string>();
    let cancelled = false;
    for (const step of plan.steps) {
      if (signal.aborted) cancelled = true;
      if (cancelled) {
        results.push({step_id: step.id, role: step.kind === 'merge' ? 'merge' : 'collection', status: 'cancelled', records: [], artifacts: [], output: null, complete: false, truncated: false, error_code: 'CANCELLED', rejected: {}});
        continue;
      }
      if (step.kind === 'merge') {
        const parents = results.filter(result => step.input_from.includes(result.step_id));
        const succeeded = parents.filter(result => result.status === 'succeeded');
        if (!succeeded.length) {
          results.push({step_id: step.id, role: 'merge', status: 'skipped', records: [], artifacts: [], output: null, complete: false, truncated: false, error_code: 'NO_SUCCESSFUL_COLLECTOR', rejected: {}});
          continue;
        }
        const complete = parents.length === step.input_from.length && parents.every(result => result.status === 'succeeded' && result.complete);
        const truncated = succeeded.some(result => result.truncated);
        const records = mergeHostnames(succeeded.flatMap(result => result.records));
        const output = await ports.store.writeRecords(owner(step.id, null, 'hostname_set/v1'), {
          contract_id: 'hostname_set/v1', schema_version: '1.0', scan_id: ports.scan_id,
          scope_fingerprint: plan.scope_fingerprint, records,
        }, {complete, truncated, record_count: records.length});
        outputs.set(step.id, output);
        results.push({step_id: step.id, role: 'merge', status: 'succeeded', records, output, artifacts: [output], complete, truncated, error_code: null, rejected: {}});
        continue;
      }
      const runId = ports.createId();
      const records: HostnameRecord[] = [];
      const artifacts: ArtifactRef[] = [];
      const rejected: Record<string, number> = {};
      let status: StepResult['status'] = 'failed';
      let complete = false;
      let truncated = false;
      let errorCode: string | null = null;
      let output: ArtifactRef | null = null;
      try {
        const plugin = ports.resolvePlugin(step.plugin_id, step.plugin_version);
        if (plugin.descriptor.id !== step.plugin_id || plugin.descriptor.plugin_version !== step.plugin_version) {
          throw new DomainError('PLUGIN_VERSION_UNAVAILABLE', 'Factory không khớp version trong plan.');
        }
        const readiness = await plugin.preflight({runtime_key: step.runtime_key, config: {}});
        if (!readiness.ready) throw new DomainError(readiness.reason_code ?? 'TOOL_NOT_READY', 'Plugin chưa sẵn sàng.');
        const inputs = step.input_from.map(id => {
          const input = outputs.get(id);
          if (!input) throw new DomainError('UPSTREAM_UNAVAILABLE', 'Thiếu artifact đầu vào.');
          return input;
        });
        const scan: ScanContext = {scan_id: ports.scan_id, tool_run_id: runId, step_id: step.id, scope,
          scope_fingerprint: plan.scope_fingerprint, deadline: new Date(Date.parse(ports.now()) + step.timeout_ms).toISOString()};
        const executionSignal = AbortSignal.any([signal, AbortSignal.timeout(step.timeout_ms)]);
        const execution = await plugin.execute(ports.createContext(scan, step, inputs, executionSignal));
        complete = execution.outcome === 'succeeded' && execution.complete && !execution.truncated;
        truncated = execution.truncated;
        errorCode = execution.error?.code ?? (execution.outcome === 'succeeded' ? null : 'TOOL_FAILED');
        for (const ref of execution.artifacts) {
          this.validator.assert('artifact-ref', ref);
          if (ref.scan_id !== ports.scan_id || ref.tool_run_id !== runId || ref.scope_fingerprint !== plan.scope_fingerprint || ref.artifact_class !== 'raw') {
            throw new DomainError('EVIDENCE_SCOPE_MISMATCH', 'Raw ref không thuộc run hiện tại.');
          }
          await ports.store.openVerified(ref);
          artifacts.push(ref);
        }
        if (!artifacts.length) throw new DomainError('RAW_UNAVAILABLE', 'Không có raw để kiểm chứng output.');
        const reader = await ports.store.openVerified(artifacts[0]!);
        // Deadline chạy tool không hủy parser đọc phần raw đã đóng; hủy scan vẫn dừng parser.
        for await (const candidate of plugin.normalize({artifacts, inputContract: step.input_contract, reader, signal})) {
          try {
            const parsed = asHostname(candidate);
            const hostname = canonicalHostname(parsed.hostname);
            if (!isWithinScope(hostname, scope)) throw new DomainError('OUT_OF_SCOPE', 'Hostname ngoài Scope.');
            const record = {...parsed, hostname, data_quality: complete ? parsed.data_quality : 'partial' as const};
            this.validator.assert('records', {contract_id: 'hostname_set/v1', schema_version: '1.0', scan_id: ports.scan_id, scope_fingerprint: plan.scope_fingerprint, records: [record]});
            for (const evidence of record.evidence_refs) {
              if (evidence.tool_run_id !== runId || !artifacts.some(ref => ref.artifact_id === evidence.raw_result_id)) {
                throw new DomainError('EVIDENCE_SCOPE_MISMATCH', 'Provenance không thuộc raw của collector.');
              }
              await ports.store.verifyEvidence(evidence, ports.scan_id);
            }
            if (!observedNames.has(hostname) && observedNames.size >= this.maxHosts) {
              complete = false; truncated = true; errorCode = 'HOST_LIMIT_REACHED';
              break;
            }
            observedNames.add(hostname);
            records.push(record);
          } catch (error) {
            if (!(error instanceof DomainError)) throw error;
            if (error.code === 'EVIDENCE_SCOPE_MISMATCH') throw error;
            rejected[error.code] = (rejected[error.code] ?? 0) + 1;
          }
        }
        status = execution.outcome;
        if (executionSignal.aborted && execution.outcome === 'succeeded') {
          status = signal.aborted ? 'cancelled' : 'failed'; complete = false; errorCode = signal.aborted ? 'CANCELLED' : 'RUN_TIMEOUT';
        }
      } catch (error) {
        status = signal.aborted ? 'cancelled' : 'failed';
        complete = false;
        errorCode = signal.aborted ? 'CANCELLED' : error instanceof DomainError ? error.code : 'PLUGIN_INTERNAL_ERROR';
      }
      const normalized = mergeHostnames(records.map(record => complete ? record : {...record, data_quality: 'partial'}));
      output = await ports.store.writeRecords(owner(step.id, runId, 'hostname_set/v1'), {
        contract_id: 'hostname_set/v1', schema_version: '1.0', scan_id: ports.scan_id,
        scope_fingerprint: plan.scope_fingerprint, records: normalized,
      }, {complete, truncated, record_count: normalized.length});
      if (status === 'succeeded') outputs.set(step.id, output);
      results.push({step_id: step.id, role: 'collection', status, records: normalized, artifacts: [...artifacts, output], output, complete, truncated, error_code: errorCode, rejected});
    }
    const collectors = results.filter(result => result.role === 'collection');
    const status = signal.aborted || cancelled ? 'cancelled' : !collectors.some(result => result.status === 'succeeded') ? 'failed'
      : results.some(result => result.status !== 'succeeded' || !result.complete) ? 'partial' : 'completed';
    return {status, steps: results, observed_assets: mergeHostnames(collectors.flatMap(result => result.records)),
      merged: results.filter(result => result.role === 'merge' && result.status === 'succeeded').at(-1)?.records ?? []};
  }
}
