import {ContractValidator, DomainError} from '@osint/contracts';
import type {
  CompileRequest, CompiledPlan, CompiledStep, ContractId, PipelineCompiler,
  PluginRegistration, RegistrySnapshot, TemplateStep,
} from '@osint/contracts';
import {hashCanonical, immutableCopy} from './hash.js';
import {canonicalScope} from './scope.js';

const inputsOf = (step: TemplateStep): readonly string[] =>
  'operation' in step ? step.input_from : [step.input_from];

export class DefaultPipelineCompiler implements PipelineCompiler {
  constructor(private readonly validator: ContractValidator) {}

  compile(request: CompileRequest, registry: RegistrySnapshot): CompiledPlan {
    this.validator.assert('pipeline-template', request.template);
    const scope = canonicalScope(request.scope);
    if (!request.collection_tool_ids.length || new Set(request.collection_tool_ids).size !== request.collection_tool_ids.length) {
      throw new DomainError('INVALID_PIPELINE', 'Chọn ít nhất một collector, không lặp tool ID.');
    }
    if (request.enrichment.http && !request.enrichment.dns) {
      throw new DomainError('INVALID_PIPELINE', 'HTTP enrichment yêu cầu bật DNS.');
    }
    const plugins = new Map<string, PluginRegistration>();
    for (const registration of registry.plugins) {
      this.validator.assert('plugin-manifest', registration.manifest);
      const id = registration.manifest.id;
      if (plugins.has(id)) throw new DomainError('INVALID_REGISTRY', 'Snapshot phải chọn một version cho mỗi tool ID.');
      if (!registration.parser_version || !Number.isSafeInteger(registration.timeout_ms) || registration.timeout_ms <= 0 ||
          !/^[0-9a-f]{64}$/.test(registration.config_fingerprint)) {
        throw new DomainError('INVALID_REGISTRY', 'Metadata parser, timeout hoặc fingerprint không hợp lệ.');
      }
      plugins.set(id, registration);
    }
    const allSteps = new Map<string, TemplateStep>();
    const toolInstances = new Set<string>();
    for (const step of request.template.steps) {
      if (step.id === 'seed' || allSteps.has(step.id)) throw new DomainError('INVALID_PIPELINE', 'Step ID trùng hoặc dùng tên seed dành riêng.');
      if ('plugin_id' in step) {
        if (toolInstances.has(step.plugin_id)) throw new DomainError('INVALID_PIPELINE', 'MVP chỉ có một instance cho mỗi tool.');
        toolInstances.add(step.plugin_id);
      }
      allSteps.set(step.id, step);
    }
    for (const step of allSteps.values()) {
      if (inputsOf(step).some(parent => parent === step.id || (parent !== 'seed' && !allSteps.has(parent)))) {
        throw new DomainError('INVALID_PIPELINE', 'Step có self-reference hoặc reference không tồn tại.');
      }
    }
    for (const id of request.collection_tool_ids) {
      if (plugins.get(id)?.manifest.role !== 'collection' || !toolInstances.has(id)) {
        throw new DomainError('INVALID_PIPELINE', 'Collector không thuộc registry/template.');
      }
    }
    const selected = new Set(request.collection_tool_ids);
    const active: TemplateStep[] = [];
    let hasDns = false;
    let hasHttp = false;
    for (const step of allSteps.values()) {
      if ('operation' in step) continue;
      const plugin = plugins.get(step.plugin_id);
      if (!plugin) {
        if (selected.has(step.plugin_id)) throw new DomainError('INVALID_REGISTRY', 'Template tham chiếu Plugin chưa đăng ký.');
        continue;
      }
      const manifest = plugin.manifest;
      if (manifest.role === 'collection') {
        if (selected.has(manifest.id)) active.push(step);
      } else if (manifest.input_contract === 'hostname_set/v1' && manifest.output_contract === 'dns_observation/v1') {
        if (request.enrichment.dns) { active.push(step); hasDns = true; }
      } else if (manifest.input_contract === 'dns_observation/v1' && manifest.output_contract === 'http_observation/v1') {
        if (request.enrichment.http) { active.push(step); hasHttp = true; }
      } else {
        throw new DomainError('PIPELINE_CONTRACT_MISMATCH', 'Enrichment chưa có projection MVP.');
      }
    }
    if ((request.enrichment.dns && !hasDns) || (request.enrichment.http && !hasHttp)) {
      throw new DomainError('INVALID_PIPELINE', 'Template không có enrichment đã chọn.');
    }
    const activeIds = new Set(active.map(step => step.id));
    for (const step of allSteps.values()) {
      if ('operation' in step) {
        const parents = step.input_from.filter(id => activeIds.has(id));
        if (!parents.length) throw new DomainError('INVALID_PIPELINE', 'Merge không còn collector đầu vào.');
        if (parents.some(id => {
          const parent = allSteps.get(id);
          return !parent || !('plugin_id' in parent) || plugins.get(parent.plugin_id)?.manifest.role !== 'collection';
        })) throw new DomainError('PIPELINE_CONTRACT_MISMATCH', 'Merge chỉ nhận output collector.');
        active.push({...step, input_from: parents.sort()});
      }
    }
    const planIds = new Set(active.map(step => step.id));
    for (const id of Object.keys(request.tool_parameters)) {
      if (!active.some(step => 'plugin_id' in step && step.plugin_id === id)) {
        throw new DomainError('VALIDATION_ERROR', 'Tham số chỉ được chứa tool ID thuộc plan.');
      }
    }
    const pending = new Map(active.map(step => [step.id, step]));
    const outputTypes = new Map<string, ContractId>([['seed', 'domain_seed/v1']]);
    const steps: CompiledStep[] = [];
    while (pending.size) {
      const ready = [...pending.values()].filter(step => inputsOf(step).every(id => outputTypes.has(id))).sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
      const step = ready[0];
      if (!step) {
        const missing = [...pending.values()].some(item => inputsOf(item).some(id => id !== 'seed' && !planIds.has(id)));
        throw new DomainError('INVALID_PIPELINE', missing ? 'Input thuộc nhánh đã bị loại khỏi plan.' : 'Pipeline có chu trình.');
      }
      const inputs = inputsOf(step);
      if ('operation' in step) {
        if (inputs.some(id => outputTypes.get(id) !== 'hostname_set/v1')) throw new DomainError('PIPELINE_CONTRACT_MISMATCH', 'Merge cần hostname_set/v1.');
        steps.push({...step, kind: 'merge', input_contract: 'hostname_set/v1', output_contract: 'hostname_set/v1'});
      } else {
        const plugin = plugins.get(step.plugin_id)!;
        const manifest = plugin.manifest;
        if (inputs.some(id => outputTypes.get(id) !== manifest.input_contract) ||
            (manifest.role === 'collection' && (manifest.input_contract !== 'domain_seed/v1' || manifest.output_contract !== 'hostname_set/v1'))) {
          throw new DomainError('PIPELINE_CONTRACT_MISMATCH', 'Input/output contract không ghép được.');
        }
        if (manifest.required_actions.some(action => !scope.permitted_actions.includes(action)) ||
            (manifest.output_contract === 'http_observation/v1' && !scope.permitted_actions.includes('dns_resolution'))) {
          throw new DomainError('ACTION_NOT_PERMITTED', 'Scope chưa cấp action cho step.');
        }
        const parameters = {...plugin.defaults, ...(request.tool_parameters[manifest.id] ?? {})};
        this.validator.assertParameters(plugin.parameter_schema, parameters);
        steps.push({
          id: step.id, kind: 'plugin', plugin_id: manifest.id, plugin_version: manifest.plugin_version,
          plugin_api_version: manifest.plugin_api_version, parser_version: plugin.parser_version,
          record_schema_version: '1.0', role: manifest.role, input_from: inputs,
          input_contract: manifest.input_contract, output_contract: manifest.output_contract,
          required_actions: manifest.required_actions, runtime_key: manifest.runtime_key,
          parameters, config_fingerprint: plugin.config_fingerprint, timeout_ms: plugin.timeout_ms,
          accepts_incomplete_input: manifest.accepts_incomplete_input,
        });
      }
      outputTypes.set(step.id, steps[steps.length - 1]!.output_contract);
      pending.delete(step.id);
    }
    if (!steps.some(step => step.kind === 'merge')) throw new DomainError('INVALID_PIPELINE', 'Pipeline thu thập cần bước merge.');
    const snapshot = {
      pipeline_id: request.template.id, pipeline_version: request.template.version,
      registry_revision: registry.revision, scope_fingerprint: hashCanonical(scope), steps,
    };
    return immutableCopy({...snapshot, plan_hash: hashCanonical(snapshot)});
  }
}
