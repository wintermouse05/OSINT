import type {ScanStep, Coverage, ReportKind, ReportCapability, ToolView, RuntimeView, HealthView, QueueView, EventsView, EvidenceView} from '@osint/contracts/http';
export type {ScanStep, Coverage, ReportKind, ReportCapability} from '@osint/contracts/http';
export type Action = 'passive_collection' | 'dns_resolution' | 'http_probe';
export type ScanStatus = 'queued' | 'running' | 'cancelling' | 'completed' | 'partial' | 'failed' | 'cancelled';
export type RunStatus = 'queued' | 'running' | 'succeeded' | 'failed' | 'cancelled' | 'skipped';
export interface Scope {
  include_subdomains: boolean;
  excluded_hostnames: string[];
  permitted_actions: Action[];
  permitted_private_cidrs: string[];
}
export interface Project {
  id: string; name: string; root_domain: string; case_type: 'attack_surface';
  scope: Scope; scope_version: number; roe_reference: string; confirmed_by: string;
  created_at: string; updated_at: string; confirmed_at: string; archived_at: string | null;
}
export type Tool = ToolView;
export interface EvidenceRef {
  raw_result_id: string; tool_run_id: string; record_index: number; line_number?: number; json_pointer?: string;
}
export interface Asset {
  id: string; scan_id: string; hostname: string; ip_addresses: string[];
  data_quality: 'complete' | 'partial'; last_observed_at: string;
  sources: {tool_id: string; tool_run_id: string; evidence_refs: EvidenceRef[]}[];
  dns_observations: {record_type: string; values: string[]; outcome: string; queried_at: string}[];
  http_observations: {url: string; connected_ip: string | null; status_code: number | null; title: string | null; outcome: string; observed_at: string}[];
}
export interface ToolRun {
  id: string; step_id: string; tool_id: string; status: RunStatus; plugin_version: string;
  duration_ms: number | null; distinct: number; error_code: string | null;
  complete: boolean; rejected: Record<string, number>;
  execution_duration_ms?: number | null;
}
export interface Scan {
  view_schema_version?: '1.1'; final_event_sequence?: string | null; progress?: {total_steps: number; terminal_steps: number};
  id: string; project_id: string; project_name: string; root_domain: string;
  status: ScanStatus; phase: string; created_at: string; started_at: string | null; finished_at: string | null;
  scope_snapshot: Scope; scope_version: number; roe_reference: string;
  collection_tool_ids: string[]; tool_runs: ToolRun[]; result_version: number | null; provisional: boolean;
  steps?: ScanStep[]; report_capability?: ReportCapability;
  summary: {observed_assets_total: number; comparable_union: number; dns_checked: number; http_responded: number; source_complete: boolean;
    coverage?: {dns: Coverage; http: Coverage}};
  plan_hash: string; warnings: string[];
}
export interface Metric {value: number | null; numerator: number | null; denominator: number | null; available: boolean; reason: string | null}
export interface Comparison {
  view_schema_version?: '1.1'; runtime?: RuntimeView;
  metric_schema_version: string; source_complete: boolean; comparable_union: number; observed_assets_total: number;
  per_collector: {step_id: string; distinct: Metric; unique_contribution: Metric}[];
  pairwise: {left: string; right: string; overlap: Metric}[];
  provisional: boolean;
}
export interface Page<T> {items: T[]; total: number; page: number; page_size: number; provisional: boolean; result_version: number | null}
export interface AssetFilter {page: number; page_size: number; hostname: string; source_tool_id: string; sort: 'hostname' | '-hostname'; ip: string; dns_outcome: string; http_status_code: string}
export interface ReportModel {
  view_schema_version?: '1.1';
  report_id: string; data_mode: 'demo' | 'api'; created_at: string;
  report_kind?: ReportKind;
  scan: Scan; assets: Asset[]; comparison: Comparison; limitations: string[];
}
export interface Report {
  id: string; scan_id: string; result_version: number; created_at: string;
  report_kind?: ReportKind;
  snapshot_sha256: string; model: ReportModel;
}
export type ReportSummary = Omit<Report, 'model'>;
export interface ProjectInput {name: string; root_domain: string; roe_reference: string; confirmed_by: string; scope: Scope}
export interface ProjectPatch {expected_scope_version: number; name?: string; scope?: Scope; confirmed_by?: string; archived?: true}
export type ScanInput = import('@osint/contracts/http').CreateScanRequest;
export interface DashboardGateway {
  readonly mode: 'demo' | 'api';
  getHealth(signal?: AbortSignal): Promise<HealthView>;
  getQueue(query?: {page?: number; page_size?: number; project_id?: string}, signal?: AbortSignal): Promise<QueueView>;
  getEvents(id: string, query?: {after_sequence?: string; limit?: number; level?: 'info' | 'warning' | 'error'; code?: import('@osint/contracts/http').EventCode}, signal?: AbortSignal): Promise<EventsView>;
  getEvidence(id: string, query?: {page?: number; page_size?: number}, signal?: AbortSignal): Promise<EvidenceView>;
  listProjects(signal?: AbortSignal): Promise<Project[]>;
  getProject(id: string, signal?: AbortSignal): Promise<Project>;
  createProject(input: ProjectInput): Promise<Project>;
  updateProject(id: string, input: ProjectPatch): Promise<Project>;
  listTools(signal?: AbortSignal): Promise<Tool[]>;
  listScans(projectId: string, signal?: AbortSignal): Promise<Scan[]>;
  getScan(id: string, signal?: AbortSignal): Promise<Scan>;
  createScan(projectId: string, input: ScanInput, key: string): Promise<Scan>;
  cancelScan(id: string): Promise<Scan>;
  listAssets(id: string, filter: AssetFilter, signal?: AbortSignal): Promise<Page<Asset>>;
  getAsset(scanId: string, assetId: string, signal?: AbortSignal): Promise<Asset>;
  getComparison(id: string, signal?: AbortSignal): Promise<Comparison>;
  listReports(scanId: string, signal?: AbortSignal): Promise<ReportSummary[]>;
  createReport(scanId: string, key: string): Promise<Report>;
  getReport(id: string, signal?: AbortSignal): Promise<Report>;
  downloadReport(id: string, format: 'html' | 'json'): Promise<Blob>;
}
export class GatewayError extends Error {
  constructor(readonly code: string, message: string) {super(message); this.name = 'GatewayError';}
}
export const terminal = (status: ScanStatus): boolean => ['completed', 'partial', 'failed', 'cancelled'].includes(status);
