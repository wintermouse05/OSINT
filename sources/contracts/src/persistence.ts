import type {ArtifactRef, EvidenceRef, JsonValue, RecordEnvelope, Scope} from './records.js';
import type {CompiledPlan} from './pipeline.js';
import type {ScanStatus, WorkerOwner} from './ports.js';

export interface ProjectScopePolicy {canonicalize(scope: Scope): Scope; isNarrower(next: Scope, previous: Scope): boolean}
export interface ProjectRecord {
  id: string; name: string; root_domain: string; scope: Scope; scope_version: number; roe_reference: string;
  confirmed_by: string; confirmed_at: string; created_at: string; updated_at: string; archived_at: string | null;
}
export interface CreateProject {name: string; scope: Scope; roe_reference: string; confirmed_by: string}
export interface PatchProject {
  expected_scope_version: number; name?: string; scope?: Scope; roe_reference?: string; confirmed_by?: string; archived?: true;
}
export interface PersistedStep {
  step_id: string; kind: 'plugin' | 'core'; tool_run_id: string | null;
  status: 'queued' | 'running' | 'succeeded' | 'failed' | 'cancelled' | 'skipped'; reason_code: string | null;
}
export interface ScanRecord {
  id: string; project_id: string; status: ScanStatus; phase: string; scope: Scope; plan: CompiledPlan;
  config: Record<string, JsonValue>; steps: PersistedStep[]; run_epoch: number; worker_session_id: string | null;
  created_at: string; started_at: string | null; finished_at: string | null; cancel_requested_at: string | null;
  result_version: number | null; final_event_sequence: string | null; summary: Record<string, JsonValue>;
}
export interface AdmitScan {
  project_id: string; idempotency_key: string; payload_hash: string; expected_scope_version: number; retry_of_scan_id?: string | null;
  prepare(project: ProjectRecord): {plan: CompiledPlan; config: Record<string, JsonValue>};
}
export interface RegisteredArtifact {ref: ArtifactRef; kind: string; relative_path: string; byte_size: number; captured_at: string}
export interface RunCompletion {
  step_id: string; status: 'succeeded' | 'failed' | 'cancelled' | 'skipped'; reason_code: string | null;
  duration_ms: number | null; execution_duration_ms: number | null; exit_code: number | null;
  counters: Record<string, JsonValue>;
}
export interface ToolRunRecord {
  id: string; scan_id: string; step_id: string; tool_id: string; role: 'collection' | 'enrichment'; status: PersistedStep['status'];
  plugin_version: string; plugin_api_version: string; parser_version: string; binary_version: string | null;
  error_code: string | null; safe_message: string | null; counters: Record<string, JsonValue>;
  started_at: string | null; finished_at: string | null; duration_ms: number | null; execution_duration_ms: number | null;
}
export interface ProjectionBatch {owner: WorkerOwner; envelope: RecordEnvelope}
export interface AssetRecord {
  id: string; scan_id: string; hostname: string; ip_addresses: string[]; dns_observations: JsonValue[]; http_observations: JsonValue[];
  first_observed_at: string; last_observed_at: string;
}
export interface AssetSourceRecord {asset_id: string; tool_run_id: string; evidence_refs: EvidenceRef[]}
export interface ReportPublication {
  id: string; scan_id: string; idempotency_key: string; payload_hash: string; result_version: number; metric_schema_version: string;
  report_kind: 'results' | 'diagnostic'; metadata_snapshot: Record<string, JsonValue>; snapshot_sha256: string;
  html_path: string; json_path: string; html_sha256: string; json_sha256: string; html_size: number; json_size: number;
}
