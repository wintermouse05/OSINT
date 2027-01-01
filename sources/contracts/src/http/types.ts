export type ViewVersion = '1.1';
export type RunStatus = 'queued' | 'running' | 'succeeded' | 'failed' | 'cancelled' | 'skipped';
export interface ScanStep {
  step_id: string; kind: 'plugin' | 'core'; tool_run_id: string | null; status: RunStatus;
  reason_code: string | null; started_at: string | null; finished_at: string | null; duration_ms: number | null;
}
export interface Coverage {
  status: 'not_requested' | 'pending' | 'running' | 'completed' | 'partial' | 'failed' | 'cancelled' | 'skipped';
  eligible: number; checked: number; blocked: number; positive: number | null; reason_code: string | null;
}
export type ReportKind = 'results' | 'diagnostic';
export interface ReportCapability {can_export: boolean; report_kind: ReportKind | null; reason_code: string | null}
export type Scalar = boolean | number | string;
export type ParameterValues = Record<string, Scalar>;
export interface PublicParameterSchema {
  type: 'object'; additionalProperties: false; properties: Record<string, Record<string, unknown>>; required?: string[];
}
export interface ParameterProjection {
  parameter_schema_id: string; parameter_schema: PublicParameterSchema | null; parameter_defaults: ParameterValues;
  parameter_form: {status: 'supported' | 'unsupported'; reason_code: string | null};
}
export interface ToolView extends ParameterProjection {
  view_schema_version: ViewVersion; id: string; display_name: string; description: string;
  role: 'collection' | 'enrichment'; ready: boolean; reason: string | null; plugin_version: string; format: string;
  plugin_api_version: '1'; input_contract: string; output_contract: string; registry_revision: string; projection_supported: boolean;
}
export interface RuntimeView {
  runs: {tool_run_id: string; step_id: string; tool_id: string; status: RunStatus; duration_ms: number | null;
    execution_duration_ms: number | null; completed: boolean; reason_code: string | null}[];
  timing: {queue_wait_ms: number | null; scan_duration_ms: number | null; end_to_end_ms: number | null; timing_reason_code: string | null};
}
export interface HealthComponent {status: 'ready' | 'degraded' | 'unavailable'; reason_code: string | null; checked_at: string}
export interface HealthView {
  view_schema_version: ViewVersion; status: HealthComponent['status']; checked_at: string;
  components: {api: HealthComponent; db: HealthComponent;
    worker: HealthComponent & {heartbeat_at: string | null; age_ms: number | null; registry_match: boolean};
    storage: HealthComponent & {free_bytes: number | null; minimum_free_bytes: number}};
}
export interface QueueView {
  view_schema_version: ViewVersion; items: {scan_id: string; project_id: string; project_name: string; root_domain: string;
    scope_version: number; status: 'queued' | 'running' | 'cancelling'; created_at: string; started_at: string | null}[];
  total: number; page: number; page_size: number; queued_count: number; active_count: number; queue_capacity: 10; observed_at: string;
}
export const executionEventCodes = ['SCAN_QUEUED', 'SCAN_STARTED', 'PREFLIGHT_FAILED', 'STEP_STARTED', 'STEP_FINISHED',
  'PARSE_SUMMARY', 'CANCEL_REQUESTED', 'SCOPE_REVOKED', 'WORKER_INTERRUPTED', 'SCAN_FINALIZED'] as const;
export type EventCode = typeof executionEventCodes[number] | 'EVIDENCE_VERIFIED';
export interface ScanEvent {
  id: string; sequence: string; occurred_at: string; event_class: 'execution' | 'verification'; code: EventCode;
  level: 'info' | 'warning' | 'error'; step_id: string | null; tool_run_id: string | null; safe_message: string;
  data: {reason_code?: string; status?: string; accepted?: number; distinct?: number; rejected?: number;
    old_scope_version?: number; new_scope_version?: number; artifact_id?: string; operation_id?: string; outcome?: string};
}
export interface EventsView {view_schema_version: ViewVersion; items: ScanEvent[]; next_after_sequence: string | null; observed_at: string}
export interface EvidenceItem {
  artifact_id: string; producer_step_id: string; tool_run_id: string | null; class: 'raw' | 'derived'; kind: string;
  byte_size: number; expected_sha256: string; complete: boolean; truncated: boolean;
  verification_status: 'not_checked' | 'verified' | 'missing' | 'hash_mismatch' | 'io_error'; verification_checked_at: string | null;
}
export interface EvidenceView {view_schema_version: ViewVersion; items: EvidenceItem[]; total: number; page: number; page_size: number}
export interface CreateScanRequest {
  collection_tool_ids: string[]; tool_parameters?: Record<string, ParameterValues>;
  enrichment: {dns: boolean; http: boolean}; expected_scope_version: number; retry_of_scan_id: string | null;
}
export interface ErrorEnvelope {error: {code: string; message: string; details: {field?: string; tool_id?: string; expected_scope_version?: number; current_scope_version?: number}[]; request_id: string}}
export interface ScanAcceptedView {id: string; project_id: string; status: ScanView['status']; phase: string; created_at: string; status_url: string}
export interface ToolRunView {
  id: string; step_id: string; tool_id: string; status: RunStatus; plugin_version: string; duration_ms: number | null;
  execution_duration_ms: number | null; distinct: number; error_code: string | null; complete: boolean; rejected: Record<string, number>;
}
export interface ScopeView {include_subdomains: boolean; excluded_hostnames: string[];
  permitted_actions: ('passive_collection' | 'dns_resolution' | 'http_probe')[]; permitted_private_cidrs: string[]}
export interface ScanView {
  view_schema_version: ViewVersion; id: string; project_id: string; project_name: string; root_domain: string;
  status: 'queued' | 'running' | 'cancelling' | 'completed' | 'partial' | 'failed' | 'cancelled'; phase: string;
  created_at: string; started_at: string | null; finished_at: string | null; scope_snapshot: ScopeView; scope_version: number; roe_reference: string;
  collection_tool_ids: string[]; tool_runs: ToolRunView[]; steps: ScanStep[]; progress: {total_steps: number; terminal_steps: number};
  final_event_sequence: string | null; result_version: number | null; provisional: boolean; report_capability: ReportCapability;
  summary: {observed_assets_total: number; comparable_union: number; dns_checked: number; http_responded: number; source_complete: boolean;
    coverage: {dns: Coverage; http: Coverage}}; plan_hash: string; warnings: string[];
}
export interface MetricView {value: number | null; numerator: number | null; denominator: number | null; available: boolean; reason: string | null}
export interface ComparisonView {
  view_schema_version: ViewVersion; metric_schema_version: string; source_complete: boolean; comparable_union: number; observed_assets_total: number;
  per_collector: {step_id: string; distinct: MetricView; unique_contribution: MetricView}[];
  pairwise: {left: string; right: string; overlap: MetricView}[]; provisional: boolean; runtime: RuntimeView;
}
export interface ReportMetadataView {
  view_schema_version: ViewVersion; id: string; scan_id: string; report_kind: ReportKind; result_version: number;
  created_at: string; snapshot_sha256: string;
  files: {html: {sha256: string; byte_size: number; url: string}; json: {sha256: string; byte_size: number; url: string}};
}
export interface AssetView {
  id: string; scan_id: string; hostname: string; ip_addresses: string[]; data_quality: 'complete' | 'partial'; last_observed_at: string;
  sources: {tool_id: string; tool_run_id: string; evidence_refs: {raw_result_id: string; tool_run_id: string; record_index: number; line_number?: number; json_pointer?: string}[]}[];
  dns_observations: {record_type: 'A' | 'AAAA' | 'CNAME'; values: string[]; outcome: 'resolved' | 'nxdomain' | 'no_data' | 'timeout' | 'error' | 'blocked'; queried_at: string}[];
  http_observations: {url: string; connected_ip: string | null; status_code: number | null; title: string | null;
    outcome: 'responded' | 'timeout' | 'tls_error' | 'connection_error' | 'blocked'; observed_at: string}[];
}
export interface ReportModelView {
  view_schema_version: ViewVersion; report_id: string; report_kind: ReportKind; data_mode: 'demo' | 'api'; created_at: string;
  scan: ScanView; assets: AssetView[]; comparison: ComparisonView; limitations: string[];
}
export interface ReportWrapperView {model: ReportModelView; snapshot_sha256: string}
export interface EventsQuery {after_sequence?: string; limit?: number; level?: 'info' | 'warning' | 'error'; code?: EventCode}
export interface QueueQuery {page?: number; page_size?: number; project_id?: string}
export interface EvidenceQuery {page?: number; page_size?: number}
