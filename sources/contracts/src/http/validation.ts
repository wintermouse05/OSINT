import {Ajv2020} from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import type {ValidateFunction} from 'ajv';
import {DomainError} from '../error.js';
import {dashboardSchema} from './schema.js';
import type {HttpSchemaName} from './schema.js';
import type {Coverage, ScanView, ScanStep, RuntimeView, ScanEvent, EventsView, EvidenceItem, QueueView, ToolView, HealthView, ComparisonView, ReportKind, ReportCapability, ReportMetadataView} from './types.js';
import {projectParameterSchema} from './parameters.js';

const fail = (): never => {throw new DomainError('VALIDATION_ERROR', 'Dữ liệu HTTP không đúng hợp đồng v1.1.');};
const terminal = (status: string): boolean => ['completed', 'partial', 'failed', 'cancelled'].includes(status);
const terminalStep = (status: string): boolean => ['succeeded', 'failed', 'cancelled', 'skipped'].includes(status);
function checkSequence(value: string | null): void {if (value !== null && BigInt(value) > 9223372036854775807n) fail();}
function checkStep(step: ScanStep): void {if ((step.kind === 'core') !== (step.tool_run_id === null)) fail();}
function checkCapability(value: ReportCapability): void {
  if (value.can_export ? value.report_kind === null || value.reason_code !== null : value.report_kind !== null || value.reason_code === null) fail();
}
function checkCoverage(value: Coverage): void {
  if (value.checked + value.blocked > value.eligible || (value.positive !== null && value.positive > value.checked) ||
      (value.checked === 0 && value.positive !== null) || (value.checked > 0 && value.positive === null)) fail();
  if (value.status === 'not_requested' && (value.checked !== 0 || value.blocked !== 0 || value.eligible !== 0)) fail();
  if (value.status === 'completed' && (value.eligible === 0 || value.checked === 0 || value.checked + value.blocked !== value.eligible)) fail();
}
function checkRuntime(value: RuntimeView): void {
  for (const run of value.runs) {
    if (run.completed && run.status !== 'succeeded') fail();
    if (run.execution_duration_ms !== null && run.duration_ms !== null && run.execution_duration_ms > run.duration_ms) fail();
  }
  const timing = value.timing;
  const known = timing.queue_wait_ms !== null && timing.scan_duration_ms !== null;
  if (known ? timing.end_to_end_ms !== timing.queue_wait_ms! + timing.scan_duration_ms! : timing.end_to_end_ms !== null) fail();
}
const eventKeys: Record<ScanEvent['code'], string[]> = {
  SCAN_QUEUED: [], SCAN_STARTED: [], PREFLIGHT_FAILED: ['reason_code'], STEP_STARTED: [], STEP_FINISHED: ['status', 'reason_code'],
  PARSE_SUMMARY: ['accepted', 'distinct', 'rejected'], CANCEL_REQUESTED: [], SCOPE_REVOKED: ['old_scope_version', 'new_scope_version'],
  WORKER_INTERRUPTED: ['reason_code'], SCAN_FINALIZED: ['status', 'reason_code'], EVIDENCE_VERIFIED: ['artifact_id', 'operation_id', 'outcome', 'reason_code'],
};
function checkEvent(value: ScanEvent): void {
  checkSequence(value.sequence);
  if (Object.keys(value.data).some(key => !eventKeys[value.code].includes(key))) fail();
  if ((value.code === 'EVIDENCE_VERIFIED') !== (value.event_class === 'verification')) fail();
  if (value.code === 'EVIDENCE_VERIFIED' && (!value.data.artifact_id || !value.data.operation_id || !value.data.outcome)) fail();
  if (value.code === 'STEP_FINISHED' && (!value.step_id || !value.data.status || !terminalStep(value.data.status))) fail();
  if (value.code === 'SCAN_FINALIZED' && (!value.data.status || !terminal(value.data.status))) fail();
  if (['PREFLIGHT_FAILED', 'WORKER_INTERRUPTED'].includes(value.code) && !value.data.reason_code) fail();
  if (value.code === 'PARSE_SUMMARY' && (value.data.accepted === undefined || value.data.distinct === undefined || value.data.rejected === undefined || value.data.distinct > value.data.accepted)) fail();
  if (value.code === 'SCOPE_REVOKED' && (value.data.old_scope_version === undefined || value.data.new_scope_version === undefined || value.data.new_scope_version <= value.data.old_scope_version)) fail();
}
function checkEvidence(value: EvidenceItem): void {
  if (value.truncated && value.complete) fail();
  if (value.class === 'raw' && value.tool_run_id === null) fail();
  if ((value.verification_status === 'not_checked') !== (value.verification_checked_at === null)) fail();
}
function checkTool(value: ToolView): void {
  const supported = value.parameter_form.status === 'supported';
  if (supported) {
    const projected = projectParameterSchema(value.parameter_schema_id, value.parameter_schema, value.parameter_defaults);
    if (projected.parameter_form.status !== 'supported' || value.parameter_form.reason_code !== null) fail();
  } else if (value.parameter_schema !== null || Object.keys(value.parameter_defaults).length || value.parameter_form.reason_code === null) fail();
}
function checkScan(value: ScanView): void {
  checkCoverage(value.summary.coverage.dns); checkCoverage(value.summary.coverage.http); checkSequence(value.final_event_sequence);
  const done = terminal(value.status);
  if (done !== !value.provisional || (done && (value.result_version === null || value.finished_at === null || value.final_event_sequence === null)) ||
      (!done && (value.result_version !== null || value.final_event_sequence !== null))) fail();
  if (new Set(value.steps.map(step => step.step_id)).size !== value.steps.length || new Set(value.tool_runs.map(run => run.id)).size !== value.tool_runs.length) fail();
  if (value.progress.total_steps !== value.steps.length || value.progress.terminal_steps !== value.steps.filter(step => terminalStep(step.status)).length) fail();
  for (const step of value.steps) {
    checkStep(step);
    if ((step.kind === 'core' && step.tool_run_id !== null) || (done && !terminalStep(step.status))) fail();
    if (step.kind === 'plugin') {
      const run = value.tool_runs.find(run => run.id === step.tool_run_id);
      if (!run || run.step_id !== step.step_id || run.status !== step.status) fail();
    }
  }
  if (done && value.tool_runs.some(run => !terminalStep(run.status))) fail();
  const capability = value.report_capability;
  checkCapability(capability);
  if (!done && capability.can_export) fail();
  if (capability.can_export && capability.report_kind !== (value.summary.observed_assets_total > 0 ? 'results' : 'diagnostic')) fail();
}
function checkReportModel(value: unknown): void {
  const model = value as {scan: ScanView; comparison: ComparisonView; report_kind: ReportKind; assets: {scan_id: string}[]};
  checkScan(model.scan); checkRuntime(model.comparison.runtime);
  if (!terminal(model.scan.status) || !model.scan.report_capability.can_export || model.scan.report_capability.report_kind !== model.report_kind ||
      model.assets.length !== model.scan.summary.observed_assets_total || model.assets.some(asset => asset.scan_id !== model.scan.id) ||
      model.comparison.observed_assets_total !== model.scan.summary.observed_assets_total || model.comparison.comparable_union !== model.scan.summary.comparable_union) fail();
}
function checkReportMetadata(value: ReportMetadataView): void {
  for (const format of ['html', 'json'] as const) if (value.files[format].url !== `/api/v1/reports/${value.id}/download?format=${format}`) fail();
}

export class HttpContractValidator {
  private readonly validators = new Map<HttpSchemaName, ValidateFunction>();
  constructor() {
    const ajv = new Ajv2020({strict: true, strictRequired: false, allErrors: false, ownProperties: true});
    addFormats.default(ajv); ajv.addSchema(dashboardSchema);
    for (const name of Object.keys(dashboardSchema.$defs) as HttpSchemaName[]) this.validators.set(name, ajv.compile({$ref: `${dashboardSchema.$id}#/$defs/${name}`}));
  }
  assert(name: HttpSchemaName, value: unknown): void {
    if (!this.validators.get(name)?.(value)) fail();
    switch (name) {
      case 'step': checkStep(value as ScanStep); break;
      case 'report-capability': checkCapability(value as ReportCapability); break;
      case 'coverage': checkCoverage(value as Coverage); break;
      case 'scan': checkScan(value as ScanView); break;
      case 'scan-page': for (const scan of (value as {items: ScanView[]}).items) checkScan(scan); break;
      case 'runtime': checkRuntime(value as RuntimeView); break;
      case 'comparison': checkRuntime((value as {runtime: RuntimeView}).runtime); break;
      case 'event': checkEvent(value as ScanEvent); break;
      case 'events': {
        const events = value as EventsView;
        for (let i = 0; i < events.items.length; i++) {checkEvent(events.items[i]!); if (i > 0 && BigInt(events.items[i]!.sequence) <= BigInt(events.items[i - 1]!.sequence)) fail();}
        if (events.next_after_sequence !== (events.items.at(-1)?.sequence ?? null)) fail();
        break;
      }
      case 'evidence-item': checkEvidence(value as EvidenceItem); break;
      case 'evidence': for (const item of (value as {items: EvidenceItem[]}).items) checkEvidence(item); break;
      case 'tool': checkTool(value as ToolView); break;
      case 'tools': for (const tool of value as ToolView[]) checkTool(tool); break;
      case 'queue': {const queue = value as QueueView; if (queue.total !== queue.queued_count + queue.active_count || queue.items.length > Math.min(queue.total, queue.page_size)) fail(); break;}
      case 'health': {
        const health = value as HealthView;
        if (health.status === 'ready' && (Object.values(health.components).some(item => item.status !== 'ready') ||
          !health.components.worker.registry_match || health.components.worker.heartbeat_at === null || health.components.worker.age_ms === null || health.components.worker.age_ms > 15_000 ||
          health.components.storage.free_bytes === null || health.components.storage.free_bytes < health.components.storage.minimum_free_bytes)) fail();
        break;
      }
      case 'events-query': checkSequence((value as {after_sequence?: string}).after_sequence ?? null); break;
      case 'report-model': checkReportModel(value); break;
      case 'report-wrapper': checkReportModel((value as {model: unknown}).model); break;
      case 'report-metadata': checkReportMetadata(value as ReportMetadataView); break;
      case 'report-list': for (const metadata of value as ReportMetadataView[]) checkReportMetadata(metadata); break;
      case 'create-scan': {const input = value as {enrichment: {dns: boolean; http: boolean}}; if (input.enrichment.http && !input.enrichment.dns) fail(); break;}
      case 'scan-accepted': {const accepted = value as {id: string; status_url: string}; if (accepted.status_url !== `/api/v1/scans/${accepted.id}`) fail(); break;}
    }
  }
}
