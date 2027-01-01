import fixtures from './core-fixtures.json';
import {HttpContractValidator, projectParameterSchema, resolveScanAdmission, scanSubmissionPayload} from '@osint/contracts/http';
import type {ScanEvent, ToolView, HealthView, QueueView, EventsView, EvidenceView, EventCode} from '@osint/contracts/http';
import {coverageDisplay, pipelineSteps} from '../lib/scan-view';
import {GatewayError, terminal} from './types';
import type {Asset, AssetFilter, Comparison, DashboardGateway, Page, Project, ProjectInput, ProjectPatch, Report, Scan, ScanInput, Tool} from './types';

type Profile = keyof typeof fixtures.profiles;
interface FixtureProfile {
  plan_hash: string; status: Scan['status'];
  assets: {hostname: string; data_quality: 'complete' | 'partial'; evidence_refs: Asset['sources'][number]['evidence_refs']}[];
  comparison: Omit<Comparison, 'provisional'>;
  variants: Record<string, {comparison: Omit<Comparison, 'provisional'>; distinct: Record<string, number>}>;
  runs: {source_run_id: string | null; step_id: string; tool_id: string; status: Scan['tool_runs'][number]['status']; complete: boolean; error_code: string | null; distinct: number; rejected: Record<string, number>; duration_ms: null}[];
}
const profiles = fixtures.profiles as Record<Profile, FixtureProfile>;
interface StoredScan {view: Scan; assets: Asset[]; comparison: Comparison; profile: Profile; simulation_started: number | null; cancel_requested: number | null; events?: ScanEvent[]}
interface DemoState {
  version: 1; projects: Project[]; scans: StoredScan[]; reports: Report[];
  scan_keys: Record<string, {payload: string; scan_id: string}>;
  report_keys: Record<string, {scan_id: string; report_id: string}>;
}
const STORAGE_KEY = 'osint-lab:dashboard:v1';
const clone = <T,>(value: T): T => structuredClone(value);
const now = (): string => new Date().toISOString();
const id = (): string => crypto.randomUUID();
const required = <T,>(value: T | undefined, name: string): T => {
  if (value === undefined) throw new GatewayError('NOT_FOUND', `Không tìm thấy ${name}.`);
  return value;
};
function refreshDemoView(scan: StoredScan): void {
  const view = scan.view;
  if (view.steps) view.steps = view.steps.map(step => {
    if (step.kind === 'core') return step;
    const run = view.tool_runs.find(item => item.id === step.tool_run_id);
    return run ? {...step, status: run.status, reason_code: run.error_code, duration_ms: run.duration_ms} : step;
  });
  const observedCount = assetsFor(scan).length;
  const hasData = view.tool_runs.length > 0 || observedCount > 0;
  view.report_capability = !terminal(view.status)
    ? {can_export: false, report_kind: null, reason_code: 'SCAN_NOT_TERMINAL'}
    : hasData ? {can_export: true, report_kind: observedCount > 0 ? 'results' : 'diagnostic', reason_code: null}
      : {can_export: false, report_kind: null, reason_code: 'NO_REPORT_DATA'};
  if (scan.events && view.steps && view.summary.coverage) {
    if (terminal(view.status) && !scan.events.some(event => event.code === 'SCAN_FINALIZED')) {
      scan.events.push({id: id(), sequence: String(scan.events.length + 1), occurred_at: view.finished_at!, event_class: 'execution',
        code: 'SCAN_FINALIZED', level: 'info', step_id: null, tool_run_id: null, safe_message: 'Kết thúc scan giả lập.', data: {status: view.status}});
    }
    view.view_schema_version = '1.1';
    view.final_event_sequence = scan.events.find(event => event.code === 'SCAN_FINALIZED')?.sequence ?? null;
    view.progress = {total_steps: view.steps.length, terminal_steps: view.steps.filter(step => ['succeeded', 'failed', 'cancelled', 'skipped'].includes(step.status)).length};
  }
}
const demoDescriptors = [
  {id: 'mock-alpha', display_name: 'Mock Alpha', description: 'Collector JSONL dùng để kiểm chứng thu thập và provenance.', format: 'JSONL', role: 'collection', ready: true, reason: null, plugin_version: '1.0.0', parameter_schema: {type: 'object', additionalProperties: false}},
  {id: 'mock-beta', display_name: 'Mock Beta', description: 'Collector CSV độc lập, ghép qua cùng contract hostname.', format: 'CSV', role: 'collection', ready: true, reason: null, plugin_version: '1.0.0', parameter_schema: {type: 'object', additionalProperties: false}},
  {id: 'subfinder', display_name: 'Subfinder', description: 'Thu thập subdomain từ các nguồn passive.', format: 'CLI', role: 'collection', ready: false, reason: 'Adapter thật chưa tích hợp.', plugin_version: '—', parameter_schema: {type: 'object', additionalProperties: false}},
  {id: 'crtsh', display_name: 'crt.sh', description: 'Tra cứu hostname trong Certificate Transparency.', format: 'API', role: 'collection', ready: false, reason: 'Adapter thật chưa tích hợp.', plugin_version: '—', parameter_schema: {type: 'object', additionalProperties: false}},
  {id: 'dns', display_name: 'DNS Resolver', description: 'Bổ sung DNS record và địa chỉ IP.', format: 'DNS', role: 'enrichment', ready: false, reason: 'DNS enrichment chưa được bật.', plugin_version: '—', parameter_schema: {type: 'object', additionalProperties: false}},
  {id: 'httpx', display_name: 'httpx', description: 'Kiểm tra HTTP response của asset trong Scope.', format: 'CLI', role: 'enrichment', ready: false, reason: 'HTTP guard chưa được kiểm chứng.', plugin_version: '—', parameter_schema: {type: 'object', additionalProperties: false}},
] as const;
export const demoTools: Tool[] = demoDescriptors.map<ToolView>(tool => ({...tool,
  ...projectParameterSchema(`${tool.id}-options/v1`, tool.parameter_schema, {}), view_schema_version: '1.1', plugin_api_version: '1',
  registry_revision: 'fixture-registry/v1', projection_supported: true,
  input_contract: tool.role === 'collection' ? 'domain_seed/v1' : tool.id === 'dns' ? 'hostname_set/v1' : 'dns_observation/v1',
  output_contract: tool.role === 'collection' ? 'hostname_set/v1' : tool.id === 'dns' ? 'dns_observation/v1' : 'http_observation/v1',
}));

function canonicalDomain(value: string): string {
  const domain = value.trim().toLowerCase().replace(/\.$/, '');
  const labels = domain.split('.');
  if (domain.length > 253 || labels.length < 2 || /^\d+\.\d+\.\d+\.\d+$/.test(domain) ||
    labels.some(label => label.length > 63 || !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(label))) {
    throw new GatewayError('VALIDATION_ERROR', 'Nhập DNS hostname ASCII hợp lệ; không dùng URL, IP hoặc wildcard.');
  }
  return domain;
}

function makeScan(project: Project, profile: Profile, created: string, active = false): StoredScan {
  const seed = profiles[profile];
  const names = ['api.example.test', 'dev.example.test', 'mail.example.test', 'www.example.test'];
  const eligible = new Set(names.filter(hostname => project.scope.include_subdomains && !project.scope.excluded_hostnames.includes(hostname.replace(/example\.test$/, project.root_domain))));
  const mask = names.reduce((value, name, index) => value | (eligible.has(name) ? 1 << index : 0), 0);
  const variant = seed.variants[String(mask)]!;
  const scanId = id();
  const rawIds = new Map<string, string>();
  const runIds = new Map(seed.runs.map(run => [run.step_id, id()]));
  const rawRunStep = new Map(seed.runs.filter(run => run.source_run_id !== null).map(run => [run.source_run_id, run.step_id]));
  const assets: Asset[] = seed.assets.filter(record => eligible.has(record.hostname)).map(record => {
    const sources = new Map<string, Asset['sources'][number]>();
    for (const ref of record.evidence_refs) {
      const step = rawRunStep.get(ref.tool_run_id);
      const run = seed.runs.find(item => item.step_id === step);
      if (!run) continue;
      if (!rawIds.has(ref.raw_result_id)) rawIds.set(ref.raw_result_id, id());
      const runId = runIds.get(run.step_id)!;
      const source = sources.get(run.tool_id) ?? {tool_id: run.tool_id, tool_run_id: runId, evidence_refs: []};
      source.evidence_refs.push({...ref, raw_result_id: rawIds.get(ref.raw_result_id)!, tool_run_id: runId});
      sources.set(run.tool_id, source);
    }
    return {id: id(), scan_id: scanId, hostname: record.hostname.replace(/example\.test$/, project.root_domain),
      ip_addresses: [], data_quality: record.data_quality as 'complete' | 'partial', last_observed_at: created,
      sources: [...sources.values()], dns_observations: [], http_observations: []};
  });
  const comparison: Comparison = {...clone(variant.comparison), provisional: active};
  const view: Scan = {
    id: scanId, project_id: project.id, project_name: project.name, root_domain: project.root_domain,
    status: active ? 'queued' : seed.status as Scan['status'], phase: active ? 'waiting' : 'finalization',
    created_at: created, started_at: active ? null : created, finished_at: active ? null : new Date(Date.parse(created) + 14_000).toISOString(),
    scope_snapshot: clone(project.scope), scope_version: project.scope_version, roe_reference: project.roe_reference,
    collection_tool_ids: seed.runs.map(run => run.tool_id),
    tool_runs: seed.runs.map(run => ({step_id: run.step_id, tool_id: run.tool_id, error_code: run.error_code,
      complete: active ? false : run.complete, rejected: clone(run.rejected),
      distinct: active ? 0 : variant.distinct[run.step_id] ?? 0, id: runIds.get(run.step_id)!, status: active ? 'queued' : run.status, plugin_version: '1.0.0', duration_ms: null, execution_duration_ms: null})),
    result_version: active ? null : 1, provisional: active, plan_hash: seed.plan_hash,
    summary: {observed_assets_total: active ? 0 : assets.length, comparable_union: active ? 0 : comparison.comparable_union,
      dns_checked: 0, http_responded: 0, source_complete: !active && comparison.source_complete},
    warnings: profile === 'partial' ? ['Mock Beta timeout; các metric thiếu nguồn được hiển thị N/A.'] : profile === 'failed' ? ['Hai nguồn giả lập đều báo lỗi.'] : [],
  };
  view.steps = [...view.tool_runs.map(run => ({step_id: run.step_id, kind: 'plugin' as const, tool_run_id: run.id,
    status: run.status, reason_code: run.error_code, started_at: null, finished_at: null, duration_ms: run.duration_ms})),
  {step_id: 'merge', kind: 'core', tool_run_id: null,
    status: active ? 'queued' : view.tool_runs.some(run => run.status === 'succeeded') ? 'succeeded' : 'skipped',
    reason_code: !active && !view.tool_runs.some(run => run.status === 'succeeded') ? 'NO_SUCCESSFUL_COLLECTOR' : null,
    started_at: null, finished_at: null, duration_ms: null}];
  view.summary.coverage = {
    dns: {status: 'not_requested', eligible: 0, checked: 0, blocked: 0, positive: null, reason_code: null},
    http: {status: 'not_requested', eligible: 0, checked: 0, blocked: 0, positive: null, reason_code: null},
  };
  const stored: StoredScan = {view, assets, comparison, profile, simulation_started: active ? Date.now() : null, cancel_requested: null,
    events: [{id: id(), sequence: '1', occurred_at: created, event_class: 'execution', code: 'SCAN_QUEUED', level: 'info',
      step_id: null, tool_run_id: null, safe_message: 'Tạo scan giả lập.', data: {}}]};
  refreshDemoView(stored);
  return stored;
}

function initialState(): DemoState {
  const ago = (hours: number): string => new Date(Date.now() - hours * 3_600_000).toISOString();
  const base = {case_type: 'attack_surface' as const, scope: {include_subdomains: true, excluded_hostnames: [], permitted_actions: ['passive_collection' as const], permitted_private_cidrs: []},
    scope_version: 1, confirmed_by: 'operator', created_at: ago(72), updated_at: ago(2), confirmed_at: ago(72), archived_at: null};
  const primary: Project = {...base, id: id(), name: 'Khảo sát bề mặt tấn công', root_domain: 'example.test', roe_reference: 'ROE-LAB-CS2-001'};
  return {version: 1, projects: [primary,
    {...clone(base), id: id(), name: 'Kiểm chứng pipeline', root_domain: 'pipeline.test', roe_reference: 'ROE-LAB-002', created_at: ago(24)},
    {...clone(base), id: id(), name: 'Thực nghiệm lưu trữ', root_domain: 'archive.test', roe_reference: 'ROE-LAB-003', archived_at: ago(24)}],
    scans: [makeScan(primary, 'both', ago(2)), makeScan(primary, 'partial', ago(25)), makeScan(primary, 'failed', ago(49))],
    reports: [], scan_keys: {}, report_keys: {}};
}

function advance(state: DemoState): void {
  for (const scan of state.scans) {
    if (terminal(scan.view.status) || scan.simulation_started === null) continue;
    const elapsed = Date.now() - scan.simulation_started;
    if (scan.cancel_requested !== null) {
      scan.view.status = Date.now() - scan.cancel_requested >= 900 ? 'cancelled' : 'cancelling';
      if (scan.view.status === 'cancelled') {
        scan.view.tool_runs = scan.view.tool_runs.map(run => ['queued', 'running'].includes(run.status)
          ? {...run, status: 'cancelled', complete: false, error_code: run.status === 'queued' ? 'CANCELLED_BEFORE_START' : 'CANCELLED'} : run);
        scan.view.finished_at = now(); scan.view.result_version = 1; scan.view.provisional = false;
        if (scan.view.steps) scan.view.steps = scan.view.steps.map(step => ['queued', 'running'].includes(step.status)
          ? {...step, status: 'cancelled', reason_code: 'CANCELLED_BEFORE_COMPLETION'} : step);
        scan.comparison.provisional = false; scan.comparison.source_complete = false;
        scan.comparison.per_collector = scan.comparison.per_collector.map(item => ({...item,
          unique_contribution: {value: null, numerator: null, denominator: null, available: false, reason: 'CANCELLED'}}));
      }
      continue;
    }
    if (elapsed < 1200) continue;
    scan.view.status = 'running'; scan.view.started_at ??= new Date(scan.simulation_started + 1200).toISOString();
    scan.view.phase = elapsed < 10_000 ? 'collection' : 'normalization';
    scan.view.tool_runs = scan.view.tool_runs.map((run, index) => ({...run,
      status: elapsed >= (index + 1) * 4500 ? 'succeeded' : elapsed >= index * 4500 + 1200 ? 'running' : 'queued',
      distinct: elapsed >= (index + 1) * 4500 ? scan.assets.filter(asset => asset.sources.some(source => source.tool_id === run.tool_id)).length : 0,
      complete: elapsed >= (index + 1) * 4500,
    }));
    if (scan.view.steps) scan.view.steps = scan.view.steps.map(step => step.kind === 'core'
      ? {...step, status: elapsed >= 12_000 ? 'succeeded' : elapsed >= 10_000 ? 'running' : 'queued'} : step);
    const finished = new Set(scan.view.tool_runs.filter(run => run.status === 'succeeded').map(run => run.tool_id));
    const observed = scan.assets.filter(asset => asset.sources.some(source => finished.has(source.tool_id)));
    scan.view.summary.observed_assets_total = observed.length;
    scan.view.summary.comparable_union = observed.length;
    if (elapsed >= 12_000) {
      scan.view.status = 'completed'; scan.view.phase = 'finalization'; scan.view.finished_at = now();
      scan.view.provisional = false; scan.view.result_version = 1; scan.comparison.provisional = false;
      scan.view.summary = {...scan.view.summary, observed_assets_total: scan.assets.length,
        comparable_union: scan.comparison.comparable_union, source_complete: true};
    }
  }
}

function assetsFor(scan: StoredScan): Asset[] {
  if (scan.simulation_started === null || scan.view.status === 'completed') return scan.assets;
  const done = new Set(scan.view.tool_runs.filter(run => run.status === 'succeeded').map(run => run.tool_id));
  return scan.assets.filter(asset => asset.sources.some(source => done.has(source.tool_id)))
    .map(asset => ({...asset, sources: asset.sources.filter(source => done.has(source.tool_id))}));
}

const unavailable = {value: null, numerator: null, denominator: null, available: false, reason: 'SCAN_IN_PROGRESS'};
function sourceComparisonFor(scan: StoredScan): Comparison {
  if (terminal(scan.view.status) && scan.view.status !== 'cancelled') return scan.comparison;
  return {...scan.comparison, source_complete: false, provisional: scan.view.provisional,
    comparable_union: scan.view.summary.comparable_union, observed_assets_total: scan.view.summary.observed_assets_total,
    per_collector: scan.comparison.per_collector.map(metric => ({...metric,
      distinct: scan.view.tool_runs.find(run => run.step_id === metric.step_id)?.status === 'succeeded' ? metric.distinct : unavailable,
      unique_contribution: {...unavailable, reason: scan.view.status === 'cancelled' ? 'CANCELLED' : 'SCAN_IN_PROGRESS'}})),
    pairwise: scan.comparison.pairwise.map(pair => ({...pair, overlap: unavailable}))};
}

function comparisonFor(scan: StoredScan): Comparison {
  const comparison = sourceComparisonFor(scan);
  if (scan.view.view_schema_version !== '1.1') return comparison;
  return {...comparison, view_schema_version: '1.1', runtime: {
    runs: scan.view.tool_runs.map(run => ({tool_run_id: run.id, step_id: run.step_id, tool_id: run.tool_id, status: run.status,
      duration_ms: run.duration_ms, execution_duration_ms: run.execution_duration_ms ?? null,
      completed: run.status === 'succeeded' && run.complete, reason_code: run.error_code ?? 'NOT_MEASURED'})),
    timing: {queue_wait_ms: null, scan_duration_ms: null, end_to_end_ms: null, timing_reason_code: 'NOT_MEASURED'},
  }};
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, character => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[character]!));
}
function reportHtml(report: Report): string {
  const {scan, assets, comparison} = report.model;
  const diagnostic = (report.model.report_kind ?? report.report_kind) === 'diagnostic';
  const dns = coverageDisplay(scan.summary.coverage?.dns, 'dns');
  const http = coverageDisplay(scan.summary.coverage?.http, 'http');
  return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>OSINT Lab · Báo cáo demo</title><style>body{font:16px/1.6 system-ui;max-width:1000px;margin:48px auto;padding:24px;color:#172133}h1{font-size:30px}table{width:100%;border-collapse:collapse}td,th{text-align:left;padding:12px;border-bottom:1px solid #ddd}code{overflow-wrap:anywhere}.note{padding:16px;background:#fff5db}</style></head>
<body><h1>${escapeHtml(scan.project_name)}</h1><p class="note">Dữ liệu giả lập. Không phải kết quả thực nghiệm hoặc bằng chứng thu thập thật.</p>
<h2>${diagnostic ? 'Báo cáo chẩn đoán · diagnostic' : 'Báo cáo kết quả · results'}</h2>
${diagnostic ? '<p>Không ghi nhận asset. Giữ trạng thái và lỗi, không kết luận collection hoàn tất.</p>' : ''}
<p>Domain: ${escapeHtml(scan.root_domain)} · Trạng thái: ${escapeHtml(scan.status)}</p>
<p>ROE: ${escapeHtml(scan.roe_reference)} · Scope version: ${scan.scope_version}</p>
<p>Tạo: ${escapeHtml(scan.created_at)} · Bắt đầu: ${escapeHtml(scan.started_at ?? 'Chưa thực thi công cụ')} · Kết thúc: ${escapeHtml(scan.finished_at ?? 'Chưa kết thúc')}</p>
<h2>Trạng thái các bước</h2><table><thead><tr><th>Step</th><th>Trạng thái</th><th>Lý do</th></tr></thead><tbody>
${pipelineSteps(scan).map(step => `<tr><td>${escapeHtml(step.step_id)}</td><td>${escapeHtml(step.status)}</td><td>${escapeHtml(step.reason_code ?? '—')}</td></tr>`).join('')}</tbody></table>
<h2>Coverage</h2><p>DNS checked: ${escapeHtml(String(dns.value))} · ${escapeHtml(dns.detail)}</p><p>HTTP responded: ${escapeHtml(String(http.value))} · ${escapeHtml(http.detail)}</p>
<p>Assets quan sát: ${assets.length} · Union so sánh: ${comparison.comparable_union}</p>
${assets.length > 0 ? `<table><thead><tr><th>Hostname</th><th>Nguồn</th><th>Quality</th></tr></thead><tbody>${assets.map(asset => `<tr><td>${escapeHtml(asset.hostname)}</td><td>${escapeHtml(asset.sources.map(source => source.tool_id).join(', '))}</td><td>${escapeHtml(asset.data_quality)}</td></tr>`).join('')}</tbody></table>` : '<p>Không ghi nhận asset; không tạo raw giả.</p>'}
<h2>Giới hạn kết quả</h2><ul>${report.model.limitations.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
<p>Snapshot SHA-256: <code>${report.snapshot_sha256}</code></p><p>Report: ${escapeHtml(report.id)}</p></body></html>`;
}

export class DemoDashboardGateway implements DashboardGateway {
  readonly mode = 'demo';
  private readonly validator = new HttpContractValidator();
  private checkedScan(view: Scan): Scan {if (view.view_schema_version === '1.1') this.validator.assert('scan', view); return view;}
  async getHealth(signal?: AbortSignal): Promise<HealthView> {
    signal?.throwIfAborted(); const checked_at = now();
    const unavailable = {status: 'unavailable' as const, reason_code: 'DEMO_MODE', checked_at};
    const view: HealthView = {view_schema_version: '1.1', status: 'unavailable', checked_at, components: {
      api: unavailable, db: unavailable, worker: {...unavailable, heartbeat_at: null, age_ms: null, registry_match: false},
      storage: {...unavailable, free_bytes: null, minimum_free_bytes: 2 * 1024 ** 3},
    }};
    this.validator.assert('health', view); return view;
  }
  getQueue(query: {page?: number; page_size?: number; project_id?: string} = {}, signal?: AbortSignal): Promise<QueueView> {
    this.validator.assert('queue-query', query);
    return this.transaction(state => {
      const scans = state.scans.map(scan => scan.view).filter(scan => !terminal(scan.status) && (!query.project_id || query.project_id === scan.project_id))
        .sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id));
      const page = query.page ?? 1; const page_size = query.page_size ?? 50;
      const view: QueueView = {view_schema_version: '1.1', total: scans.length, page, page_size, queue_capacity: 10,
        queued_count: scans.filter(scan => scan.status === 'queued').length, active_count: scans.filter(scan => scan.status !== 'queued').length, observed_at: now(),
        items: scans.slice((page - 1) * page_size, page * page_size).map(scan => ({scan_id: scan.id, project_id: scan.project_id, project_name: scan.project_name,
          root_domain: scan.root_domain, scope_version: scan.scope_version, status: scan.status as 'queued' | 'running' | 'cancelling', created_at: scan.created_at, started_at: scan.started_at}))};
      this.validator.assert('queue', view); return view;
    }, signal);
  }
  getEvents(scanId: string, query: {after_sequence?: string; limit?: number; level?: 'info' | 'warning' | 'error'; code?: EventCode} = {}, signal?: AbortSignal): Promise<EventsView> {
    this.validator.assert('events-query', query);
    return this.transaction(state => {
      const scan = required(state.scans.find(scan => scan.view.id === scanId), 'scan');
      const items = (scan.events ?? []).filter(event => BigInt(event.sequence) > BigInt(query.after_sequence ?? '0') &&
        (!query.level || event.level === query.level) && (!query.code || event.code === query.code)).slice(0, query.limit ?? 50);
      const view: EventsView = {view_schema_version: '1.1', items, next_after_sequence: items.at(-1)?.sequence ?? null, observed_at: now()};
      this.validator.assert('events', view); return view;
    }, signal);
  }
  getEvidence(scanId: string, query: {page?: number; page_size?: number} = {}, signal?: AbortSignal): Promise<EvidenceView> {
    this.validator.assert('evidence-query', query);
    return this.transaction(state => {
      required(state.scans.find(scan => scan.view.id === scanId), 'scan');
      // Browser không có kho raw; không dựng metadata evidence từ ID Provenance giả lập.
      const view: EvidenceView = {view_schema_version: '1.1', items: [], total: 0, page: query.page ?? 1, page_size: query.page_size ?? 50};
      this.validator.assert('evidence', view); return view;
    }, signal);
  }
  private async transaction<T>(operation: (state: DemoState) => T | Promise<T>, signal?: AbortSignal): Promise<T> {
    const execute = async (): Promise<T> => {
      signal?.throwIfAborted();
      let state: DemoState;
      try {const stored = localStorage.getItem(STORAGE_KEY); state = stored ? JSON.parse(stored) as DemoState : initialState();}
      catch {throw new GatewayError('STORAGE_UNAVAILABLE', 'Không đọc được dữ liệu demo trên trình duyệt.');}
      if (state.version !== 1 || !Array.isArray(state.projects) || !Array.isArray(state.scans)) throw new GatewayError('STORAGE_INVALID', 'Dữ liệu demo không đúng version. Hãy xóa dữ liệu của site để khởi tạo lại.');
      advance(state);
      for (const scan of state.scans) refreshDemoView(scan);
      const result = await operation(state);
      signal?.throwIfAborted();
      try {localStorage.setItem(STORAGE_KEY, JSON.stringify(state));}
      catch {throw new GatewayError('STORAGE_UNAVAILABLE', 'Không lưu được dữ liệu demo. Kiểm tra dung lượng và quyền lưu trữ của trình duyệt.');}
      return clone(result);
    };
    return navigator.locks ? navigator.locks.request(STORAGE_KEY, execute) : execute();
  }
  listProjects(signal?: AbortSignal): Promise<Project[]> {return this.transaction(state => state.projects, signal);}
  getProject(projectId: string, signal?: AbortSignal): Promise<Project> {return this.transaction(state => required(state.projects.find(project => project.id === projectId), 'project'), signal);}
  async createProject(input: ProjectInput): Promise<Project> {
    return this.transaction(state => {
      if (!input.name.trim() || input.name.trim().length > 200 || !input.roe_reference.trim() || !input.confirmed_by.trim()) throw new GatewayError('VALIDATION_ERROR', 'Điền tên project, tham chiếu ROE và người xác nhận.');
      const project: Project = {...clone(input), root_domain: canonicalDomain(input.root_domain), name: input.name.trim(), id: id(),
        case_type: 'attack_surface', scope_version: 1, created_at: now(), updated_at: now(), confirmed_at: now(), archived_at: null};
      state.projects.unshift(project); return project;
    });
  }
  updateProject(projectId: string, input: ProjectPatch): Promise<Project> {
    return this.transaction(state => {
      const project = required(state.projects.find(item => item.id === projectId), 'project');
      if (input.expected_scope_version !== project.scope_version) throw new GatewayError('SCOPE_VERSION_CHANGED', `Scope đã chuyển sang version ${project.scope_version}. Đọc lại Scope và xác nhận thay đổi trước khi lưu.`);
      const scope = input.scope ? {...clone(input.scope), excluded_hostnames: [...new Set(input.scope.excluded_hostnames.map(canonicalDomain))].sort(), permitted_actions: [...new Set(input.scope.permitted_actions)].sort()} : project.scope;
      if (scope.permitted_private_cidrs.length !== project.scope.permitted_private_cidrs.length || scope.permitted_private_cidrs.some(cidr => !project.scope.permitted_private_cidrs.includes(cidr))) throw new GatewayError('CAPABILITY_UNAVAILABLE', 'Cấu hình private CIDR chờ tích hợp API và network guard.');
      const active = state.scans.some(scan => scan.view.project_id === projectId && !terminal(scan.view.status));
      const broadens = (!project.scope.include_subdomains && scope.include_subdomains) || project.scope.excluded_hostnames.some(host => !scope.excluded_hostnames.includes(host)) || scope.permitted_actions.some(action => !project.scope.permitted_actions.includes(action));
      if (active && (broadens || input.archived || (input.name !== undefined && input.name.trim() !== project.name))) throw new GatewayError('PROJECT_HAS_ACTIVE_SCAN', 'Có scan đang hoạt động. Chỉ được thu hẹp Scope; các thay đổi khác cần đợi scan kết thúc.');
      const scopeChanged = JSON.stringify(scope) !== JSON.stringify(project.scope);
      const personChanged = input.confirmed_by !== undefined && input.confirmed_by.trim() !== project.confirmed_by;
      if (active && personChanged && !scopeChanged) throw new GatewayError('PROJECT_HAS_ACTIVE_SCAN', 'Đổi người xác nhận cần đợi scan kết thúc khi không thu hẹp Scope.');
      if (scopeChanged && !input.confirmed_by?.trim()) throw new GatewayError('VALIDATION_ERROR', 'Xác nhận người cập nhật Scope.');
      const name = input.name?.trim() ?? project.name;
      if (!name || name.length > 200) throw new GatewayError('VALIDATION_ERROR', 'Tên project phải từ 1 đến 200 ký tự.');
      if (scopeChanged || personChanged) {
        if (!input.confirmed_by?.trim()) throw new GatewayError('VALIDATION_ERROR', 'Người xác nhận không được rỗng.');
        project.scope = scope; project.scope_version++; project.confirmed_by = input.confirmed_by!.trim(); project.confirmed_at = now();
        for (const scan of state.scans.filter(item => item.view.project_id === projectId && !terminal(item.view.status))) {
          if (!scope.permitted_actions.includes('passive_collection') || scope.excluded_hostnames.length !== scan.view.scope_snapshot.excluded_hostnames.length || scope.include_subdomains !== scan.view.scope_snapshot.include_subdomains) {
            scan.cancel_requested = Date.now(); scan.view.status = 'cancelling'; scan.view.warnings.push('Scope đã thu hẹp; tiến trình giả lập đang dừng.');
          }
        }
      }
      if (scopeChanged || personChanged || project.name !== name || (input.archived && !project.archived_at)) project.updated_at = now();
      project.name = name; if (input.archived) project.archived_at ??= now();
      return project;
    });
  }
  async listTools(signal?: AbortSignal): Promise<Tool[]> {signal?.throwIfAborted(); this.validator.assert('tools', demoTools); return clone(demoTools);}
  listScans(projectId: string, signal?: AbortSignal): Promise<Scan[]> {return this.transaction(state => state.scans.filter(scan => scan.view.project_id === projectId).map(scan => this.checkedScan(scan.view)).sort((a, b) => b.created_at.localeCompare(a.created_at)), signal);}
  getScan(scanId: string, signal?: AbortSignal): Promise<Scan> {return this.transaction(state => this.checkedScan(required(state.scans.find(scan => scan.view.id === scanId), 'scan').view), signal);}
  createScan(projectId: string, input: ScanInput, key: string): Promise<Scan> {
    return this.transaction(async state => {
      this.validator.assert('create-scan', input);
      const admission = await resolveScanAdmission(projectId, input, {
        findReplay: async () => {
          const replay = state.scan_keys[key];
          if (!replay) return null;
          const previous = JSON.parse(replay.payload) as {projectId: string; input: ScanInput};
          return {...replay, payload: scanSubmissionPayload(previous.projectId, previous.input)};
        }, loadTools: async () => demoTools,
      });
      if (admission.kind === 'replay') return this.checkedScan(required(state.scans.find(scan => scan.view.id === admission.scan_id), 'scan').view);
      const project = required(state.projects.find(item => item.id === projectId), 'project');
      if (project.archived_at) throw new GatewayError('PROJECT_ARCHIVED', 'Project đã lưu trữ.');
      if (input.expected_scope_version !== project.scope_version) throw new GatewayError('SCOPE_VERSION_CHANGED', 'Scope đã đổi. Đọc và xác nhận Scope mới trước khi tạo scan.');
      if (!project.scope.permitted_actions.includes('passive_collection')) throw new GatewayError('ACTION_NOT_PERMITTED', 'Scope chưa cấp quyền passive collection.');
      if (input.enrichment.dns || input.enrichment.http) throw new GatewayError('TOOL_NOT_READY', 'DNS/HTTP chưa được tích hợp trong bản demo.');
      if (!input.collection_tool_ids.length || new Set(input.collection_tool_ids).size !== input.collection_tool_ids.length || input.collection_tool_ids.some(tool => !demoTools.some(item => item.id === tool && item.ready && item.role === 'collection'))) throw new GatewayError('TOOL_NOT_READY', 'Chọn ít nhất một collector sẵn sàng, không trùng ID.');
      if (input.retry_of_scan_id && !state.scans.some(scan => scan.view.id === input.retry_of_scan_id && scan.view.project_id === projectId)) throw new GatewayError('VALIDATION_ERROR', 'Scan tham chiếu chạy lại không thuộc project này.');
      if (state.scans.some(scan => !terminal(scan.view.status))) throw new GatewayError('WORKER_BUSY', 'Bản demo chạy một scan tại một thời điểm. Đợi hoặc hủy scan hiện tại.');
      const profile = input.collection_tool_ids.length === 2 ? 'both' : input.collection_tool_ids[0] === 'mock-alpha' ? 'alpha' : 'beta';
      const scan = makeScan(project, profile, now(), true);
      state.scans.unshift(scan); state.scan_keys[key] = {payload: admission.payload, scan_id: scan.view.id}; return this.checkedScan(scan.view);
    });
  }
  cancelScan(scanId: string): Promise<Scan> {return this.transaction(state => {
    const scan = required(state.scans.find(item => item.view.id === scanId), 'scan');
    if (terminal(scan.view.status)) return scan.view;
    scan.cancel_requested ??= Date.now(); scan.view.status = 'cancelling'; refreshDemoView(scan); return scan.view;
  });}
  listAssets(scanId: string, filter: AssetFilter, signal?: AbortSignal): Promise<Page<Asset>> {
    return this.transaction(state => {
      const scan = required(state.scans.find(item => item.view.id === scanId), 'scan');
      const all = assetsFor(scan).filter(asset => asset.hostname.includes(filter.hostname.toLowerCase()) &&
        (!filter.source_tool_id || asset.sources.some(source => source.tool_id === filter.source_tool_id)) &&
        (!filter.ip || asset.ip_addresses.includes(filter.ip)) && (!filter.dns_outcome || (filter.dns_outcome === 'not_checked' ? !asset.dns_observations.length : asset.dns_observations.some(row => row.outcome === filter.dns_outcome))) &&
        (!filter.http_status_code || (filter.http_status_code === 'not_checked' ? !asset.http_observations.length : asset.http_observations.some(row => String(row.status_code) === filter.http_status_code))));
      all.sort((a, b) => (a.hostname < b.hostname ? -1 : a.hostname > b.hostname ? 1 : 0) * (filter.sort === '-hostname' ? -1 : 1));
      return {items: all.slice((filter.page - 1) * filter.page_size, filter.page * filter.page_size), total: all.length,
        page: filter.page, page_size: filter.page_size, provisional: scan.view.provisional, result_version: scan.view.result_version};
    }, signal);
  }
  getAsset(scanId: string, assetId: string, signal?: AbortSignal): Promise<Asset> {return this.transaction(state => required(assetsFor(required(state.scans.find(scan => scan.view.id === scanId), 'scan')).find(asset => asset.id === assetId), 'asset'), signal);}
  getComparison(scanId: string, signal?: AbortSignal): Promise<Comparison> {return this.transaction(state => {
    const view = comparisonFor(required(state.scans.find(scan => scan.view.id === scanId), 'scan'));
    if (view.view_schema_version === '1.1') this.validator.assert('comparison', view); return view;
  }, signal);}
  listReports(scanId: string, signal?: AbortSignal): Promise<Report[]> {return this.transaction(state => state.reports.filter(report => report.scan_id === scanId), signal);}
  createReport(scanId: string, key: string): Promise<Report> {return this.transaction(async state => {
    const replay = state.report_keys[key];
    if (replay) {
      if (replay.scan_id !== scanId) throw new GatewayError('IDEMPOTENCY_CONFLICT', 'Key đã dùng cho scan khác.');
      return required(state.reports.find(report => report.id === replay.report_id), 'báo cáo');
    }
    const scan = required(state.scans.find(item => item.view.id === scanId), 'scan');
    if (!terminal(scan.view.status)) throw new GatewayError('SCAN_NOT_TERMINAL', 'Đợi scan kết thúc trước khi xuất báo cáo.');
    const assets = assetsFor(scan);
    if (!scan.view.report_capability?.can_export) throw new GatewayError('NO_REPORT_DATA', 'Scan chưa có dữ liệu cuối để xuất báo cáo.');
    const reportId = id();
    const reportKind = assets.length > 0 ? 'results' as const : 'diagnostic' as const;
    const model = {...(scan.view.view_schema_version === '1.1' ? {view_schema_version: '1.1' as const} : {}), report_id: reportId, report_kind: reportKind, data_mode: 'demo' as const, created_at: now(), scan: clone(scan.view), assets: clone(assets), comparison: clone(comparisonFor(scan)), limitations: ['Dữ liệu giả lập từ fixture Core, không phải thực nghiệm OSINT.', 'DNS/HTTP chưa được kiểm tra. Raw thật và network guard chưa tích hợp.',
      ...(reportKind === 'diagnostic' ? ['Không ghi nhận asset. Báo cáo chẩn đoán giữ trạng thái và lỗi, không chứng minh collection hoàn tất.'] : [])]};
    const bytes = new TextEncoder().encode(JSON.stringify(model));
    const hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].map(byte => byte.toString(16).padStart(2, '0')).join('');
    if (model.view_schema_version === '1.1') this.validator.assert('report-wrapper', {model, snapshot_sha256: hash});
    const report: Report = {id: reportId, scan_id: scanId, report_kind: reportKind, result_version: scan.view.result_version!, created_at: model.created_at, snapshot_sha256: hash, model};
    state.reports.unshift(report); state.report_keys[key] = {scan_id: scanId, report_id: reportId}; return report;
  });}
  getReport(reportId: string, signal?: AbortSignal): Promise<Report> {return this.transaction(state => required(state.reports.find(report => report.id === reportId), 'báo cáo'), signal);}
  async downloadReport(reportId: string, format: 'html' | 'json'): Promise<Blob> {
    const report = await this.getReport(reportId);
    return format === 'html' ? new Blob([reportHtml(report)], {type: 'text/html;charset=utf-8'})
      : new Blob([JSON.stringify({model: report.model, snapshot_sha256: report.snapshot_sha256}, null, 2)], {type: 'application/json'});
  }
}
