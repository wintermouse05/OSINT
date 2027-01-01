export const uuid = n => `11111111-1111-4111-8111-${String(n).padStart(12, '0')}`;
export const instant = '2026-12-12T08:00:00Z';
export const publicSchema = {type: 'object', additionalProperties: false, properties: {
  enabled: {type: 'boolean'}, mode: {type: 'string', enum: ['passive', 'cached']},
  limit: {type: 'integer', minimum: 1, maximum: 100}, ratio: {type: 'number', minimum: 0, maximum: 1}, label: {type: 'string', maxLength: 32},
}, required: ['enabled', 'mode', 'limit', 'ratio', 'label']};
export const defaults = {enabled: false, mode: 'passive', limit: 10, ratio: 0.5, label: 'lab'};
export const tool = {view_schema_version: '1.1', id: 'collector-alpha', display_name: 'Fixture Alpha', description: 'Collector kiểm thử',
  role: 'collection', ready: true, reason: null, plugin_version: '1.0.0', plugin_api_version: '1', format: 'JSONL',
  input_contract: 'domain_seed/v1', output_contract: 'hostname_set/v1', registry_revision: 'fixture/v1', projection_supported: true,
  parameter_schema_id: 'fixture-options/v1', parameter_schema: publicSchema, parameter_defaults: defaults,
  parameter_form: {status: 'supported', reason_code: null}};
export const step = {step_id: 'collect-alpha', kind: 'plugin', tool_run_id: uuid(3), status: 'succeeded', reason_code: null,
  started_at: instant, finished_at: instant, duration_ms: 0};
export const coverage = {status: 'completed', eligible: 5, checked: 5, blocked: 0, positive: 0, reason_code: null};
export const runtime = {runs: [{tool_run_id: uuid(3), step_id: 'collect-alpha', tool_id: tool.id, status: 'succeeded', duration_ms: 0,
  execution_duration_ms: 0, completed: true, reason_code: null}], timing: {queue_wait_ms: 0, scan_duration_ms: 0, end_to_end_ms: 0, timing_reason_code: null}};
export const scan = {view_schema_version: '1.1', id: uuid(1), project_id: uuid(2), project_name: 'Fixture HTTP', root_domain: 'example.test',
  status: 'completed', phase: 'finalization', created_at: instant, started_at: instant, finished_at: instant,
  scope_snapshot: {include_subdomains: true, excluded_hostnames: [], permitted_actions: ['passive_collection', 'dns_resolution', 'http_probe'], permitted_private_cidrs: []},
  scope_version: 1, roe_reference: 'ROE-FIXTURE', collection_tool_ids: [tool.id],
  tool_runs: [{id: uuid(3), step_id: step.step_id, tool_id: tool.id, status: 'succeeded', plugin_version: '1.0.0', duration_ms: 0,
    execution_duration_ms: 0, distinct: 1, error_code: null, complete: true, rejected: {}}],
  steps: [step, {...step, step_id: 'merge', kind: 'core', tool_run_id: null}], progress: {total_steps: 2, terminal_steps: 2},
  final_event_sequence: '9007199254740993', result_version: 1, provisional: false,
  report_capability: {can_export: true, report_kind: 'results', reason_code: null},
  summary: {observed_assets_total: 1, comparable_union: 1, dns_checked: 1, http_responded: 0, source_complete: true,
    coverage: {dns: {...coverage, eligible: 1, checked: 1, positive: 1}, http: {...coverage, eligible: 1, checked: 1}}},
  plan_hash: 'a'.repeat(64), warnings: []};
const metric = {value: 1, numerator: 1, denominator: null, available: true, reason: null};
export const comparison = {view_schema_version: '1.1', metric_schema_version: '1.0', source_complete: true, comparable_union: 1, observed_assets_total: 1,
  per_collector: [{step_id: step.step_id, distinct: metric, unique_contribution: metric}], pairwise: [], provisional: false, runtime};
const component = {status: 'ready', reason_code: null, checked_at: instant};
export const health = {view_schema_version: '1.1', status: 'ready', checked_at: instant, components: {
  api: component, db: component, worker: {...component, heartbeat_at: instant, age_ms: 0, registry_match: true},
  storage: {...component, free_bytes: 3 * 1024 ** 3, minimum_free_bytes: 2 * 1024 ** 3}}};
export const queue = {view_schema_version: '1.1', items: [{scan_id: uuid(1), project_id: uuid(2), project_name: 'Fixture HTTP', root_domain: 'example.test',
  scope_version: 1, status: 'queued', created_at: instant, started_at: null}], total: 1, page: 1, page_size: 50,
  queued_count: 1, active_count: 0, queue_capacity: 10, observed_at: instant};
export const event = {id: uuid(5), sequence: '9007199254740993', occurred_at: instant, event_class: 'execution', code: 'SCAN_FINALIZED',
  level: 'info', step_id: null, tool_run_id: null, safe_message: 'Kết thúc fixture.', data: {status: 'completed'}};
export const events = {view_schema_version: '1.1', items: [event], next_after_sequence: event.sequence, observed_at: instant};
export const evidenceItem = {artifact_id: uuid(4), producer_step_id: step.step_id, tool_run_id: uuid(3), class: 'raw', kind: 'stdout',
  byte_size: 0, expected_sha256: 'b'.repeat(64), complete: false, truncated: true, verification_status: 'verified', verification_checked_at: instant};
export const evidence = {view_schema_version: '1.1', items: [evidenceItem], total: 1, page: 1, page_size: 50};
export const request = {collection_tool_ids: [tool.id], tool_parameters: {}, enrichment: {dns: false, http: false}, expected_scope_version: 1, retry_of_scan_id: null};
export const asset = {id: uuid(6), scan_id: scan.id, hostname: 'api.example.test', ip_addresses: ['192.0.2.10'], data_quality: 'complete', last_observed_at: instant,
  sources: [{tool_id: tool.id, tool_run_id: uuid(3), evidence_refs: [{raw_result_id: uuid(4), tool_run_id: uuid(3), record_index: 0}]}],
  dns_observations: [{record_type: 'A', values: ['192.0.2.10'], outcome: 'resolved', queried_at: instant}],
  http_observations: [{url: 'https://api.example.test', connected_ip: '192.0.2.10', status_code: null, title: null, outcome: 'timeout', observed_at: instant}]};
export const model = {view_schema_version: '1.1', report_id: uuid(7), report_kind: 'results', data_mode: 'api', created_at: instant,
  scan, assets: [asset], comparison, limitations: ['Fixture không thực hiện truy vấn mạng.']};
export const metadata = {view_schema_version: '1.1', id: uuid(7), scan_id: scan.id, report_kind: 'results', result_version: 1, created_at: instant,
  snapshot_sha256: 'c'.repeat(64), files: {html: {sha256: 'd'.repeat(64), byte_size: 1, url: `/api/v1/reports/${uuid(7)}/download?format=html`},
    json: {sha256: 'e'.repeat(64), byte_size: 1, url: `/api/v1/reports/${uuid(7)}/download?format=json`}}};
export const valid = {'step': step, 'coverage': coverage, 'tool': tool, 'tools': [tool], 'scan': scan, 'runtime': runtime, 'comparison': comparison,
  'scan-accepted': {id: scan.id, project_id: scan.project_id, status: 'queued', phase: 'waiting', created_at: instant, status_url: `/api/v1/scans/${scan.id}`},
  'health': health, 'queue': queue, 'event': event, 'events': events, 'evidence-item': evidenceItem, 'evidence': evidence, 'create-scan': request,
  'report-metadata': metadata, 'report-list': [metadata], 'report-model': model, 'report-wrapper': {model, snapshot_sha256: metadata.snapshot_sha256},
  'scan-page': {items: [scan], total: 1, page: 1, page_size: 50, provisional: false, result_version: 1},
  'error': {error: {code: 'DB_UNAVAILABLE', message: 'DB chưa sẵn sàng.', details: [], request_id: 'fixture-request'}}};
