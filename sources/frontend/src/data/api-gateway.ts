import {GatewayError} from './types';
import {HttpContractValidator} from '@osint/contracts/http';
import type {HttpSchemaName, HealthView, QueueView, EventsView, EvidenceView, EventCode, ErrorEnvelope} from '@osint/contracts/http';
import type {Asset, AssetFilter, Comparison, DashboardGateway, Page, Project, ProjectInput, ProjectPatch, Report, ReportSummary, Scan, ScanInput, Tool} from './types';

export class HttpDashboardGateway implements DashboardGateway {
  readonly mode = 'api';
  private readonly validator = new HttpContractValidator();
  private check(name: HttpSchemaName, value: unknown): void {
    try {this.validator.assert(name, value);} catch {throw new GatewayError('INVALID_RESPONSE', 'API trả dữ liệu không đúng hợp đồng v1.1.');}
  }
  private async request<T>(path: string, init: RequestInit = {}, schema?: HttpSchemaName): Promise<T> {
    let response: Response;
    try {response = await fetch(`/api/v1${path}`, {...init, headers: {'Content-Type': 'application/json', ...init.headers}});}
    catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') throw error;
      throw new GatewayError('API_UNAVAILABLE', 'Không kết nối được API cục bộ. Kiểm tra backend và thử lại.');
    }
    const body: unknown = await response.json().catch(() => null);
    if (schema === 'health' && (response.ok || response.status === 503)) {
      this.check('health', body);
      if ((response.status === 200) !== ((body as HealthView).status === 'ready')) throw new GatewayError('INVALID_RESPONSE', 'Health status không khớp HTTP status.');
      return body as T;
    }
    if (!response.ok) {
      this.check('error', body);
      const envelope = body as ErrorEnvelope;
      throw new GatewayError(envelope.error.code, envelope.error.message);
    }
    if (body === null) throw new GatewayError('INVALID_RESPONSE', 'API không trả JSON hợp lệ.');
    if (schema) this.check(schema, body);
    return body as T;
  }
  private init(signal?: AbortSignal): RequestInit {return signal ? {signal} : {};}
  private async list<T>(path: string, signal?: AbortSignal, schema?: HttpSchemaName): Promise<T[]> {
    const rows: T[] = [];
    for (let page = 1; page <= 100; page++) {
      const response = await this.request<Page<T>>(`${path}?page=${page}&page_size=100`, this.init(signal), schema);
      rows.push(...response.items);
      if (rows.length >= response.total || response.items.length === 0) return rows;
    }
    throw new GatewayError('TOO_MANY_RESULTS', 'Danh sách vượt giới hạn giao diện. Hãy thu hẹp phạm vi.');
  }
  listProjects(signal?: AbortSignal): Promise<Project[]> {return this.list('/projects', signal);}
  getHealth(signal?: AbortSignal): Promise<HealthView> {return this.request('/health', this.init(signal), 'health');}
  getQueue(query: {page?: number; page_size?: number; project_id?: string} = {}, signal?: AbortSignal): Promise<QueueView> {
    this.validator.assert('queue-query', query); return this.request(`/queue?${this.query(query)}`, this.init(signal), 'queue');
  }
  getEvents(id: string, query: {after_sequence?: string; limit?: number; level?: 'info' | 'warning' | 'error'; code?: EventCode} = {}, signal?: AbortSignal): Promise<EventsView> {
    this.validator.assert('events-query', query); return this.request(`/scans/${encodeURIComponent(id)}/events?${this.query(query)}`, this.init(signal), 'events');
  }
  getEvidence(id: string, query: {page?: number; page_size?: number} = {}, signal?: AbortSignal): Promise<EvidenceView> {
    this.validator.assert('evidence-query', query); return this.request(`/scans/${encodeURIComponent(id)}/evidence?${this.query(query)}`, this.init(signal), 'evidence');
  }
  private query(value: object): string {return new URLSearchParams(Object.entries(value).map(([key, entry]) => [key, String(entry)])).toString();}
  getProject(id: string, signal?: AbortSignal): Promise<Project> {return this.request(`/projects/${encodeURIComponent(id)}`, this.init(signal));}
  createProject(input: ProjectInput): Promise<Project> {return this.request('/projects', {method: 'POST', body: JSON.stringify({...input, case_type: 'attack_surface'})});}
  updateProject(id: string, input: ProjectPatch): Promise<Project> {return this.request(`/projects/${encodeURIComponent(id)}`, {method: 'PATCH', body: JSON.stringify(input)});}
  listTools(signal?: AbortSignal): Promise<Tool[]> {return this.request('/tools', this.init(signal), 'tools');}
  listScans(id: string, signal?: AbortSignal): Promise<Scan[]> {return this.list(`/projects/${encodeURIComponent(id)}/scans`, signal, 'scan-page');}
  getScan(id: string, signal?: AbortSignal): Promise<Scan> {return this.request(`/scans/${encodeURIComponent(id)}`, this.init(signal), 'scan');}
  async createScan(projectId: string, input: ScanInput, key: string): Promise<Scan> {
    this.validator.assert('create-scan', input);
    const accepted = await this.request<{id: string}>(`/projects/${encodeURIComponent(projectId)}/scans`, {method: 'POST', headers: {'Idempotency-Key': key}, body: JSON.stringify(input)}, 'scan-accepted');
    return this.getScan(accepted.id);
  }
  cancelScan(id: string): Promise<Scan> {return this.request(`/scans/${encodeURIComponent(id)}/cancel`, {method: 'POST', body: '{}'}, 'scan');}
  listAssets(id: string, filter: AssetFilter, signal?: AbortSignal): Promise<Page<Asset>> {
    const query = new URLSearchParams(Object.entries(filter).filter(([, value]) => value !== '').map(([key, value]) => [key, String(value)]));
    return this.request(`/scans/${encodeURIComponent(id)}/assets?${query}`, this.init(signal));
  }
  getAsset(scanId: string, assetId: string, signal?: AbortSignal): Promise<Asset> {return this.request(`/scans/${encodeURIComponent(scanId)}/assets/${encodeURIComponent(assetId)}`, this.init(signal));}
  getComparison(id: string, signal?: AbortSignal): Promise<Comparison> {return this.request(`/scans/${encodeURIComponent(id)}/comparison`, this.init(signal), 'comparison');}
  listReports(id: string, signal?: AbortSignal): Promise<ReportSummary[]> {return this.request(`/scans/${encodeURIComponent(id)}/reports`, this.init(signal), 'report-list');}
  async createReport(id: string, key: string): Promise<Report> {
    const accepted = await this.request<{report_id: string}>(`/scans/${encodeURIComponent(id)}/reports`, {method: 'POST', headers: {'Idempotency-Key': key}, body: '{}'}, 'report-accepted');
    return this.getReport(accepted.report_id);
  }
  async getReport(id: string, signal?: AbortSignal): Promise<Report> {
    const metadata = await this.request<Omit<Report, 'model'>>(`/reports/${encodeURIComponent(id)}`, this.init(signal), 'report-metadata');
    const blob = await this.downloadReport(id, 'json', signal);
    let value: unknown;
    try {value = JSON.parse(await blob.text());} catch {throw new GatewayError('INVALID_RESPONSE', 'Báo cáo JSON không hợp lệ.');}
    this.check('report-wrapper', value);
    const wrapper = value as Pick<Report, 'model' | 'snapshot_sha256'>;
    if (metadata.id !== id || wrapper.model.report_id !== id || wrapper.model.scan.id !== metadata.scan_id || wrapper.model.data_mode !== 'api' ||
        wrapper.model.report_kind !== metadata.report_kind || wrapper.snapshot_sha256 !== metadata.snapshot_sha256) throw new GatewayError('INVALID_RESPONSE', 'Metadata và snapshot báo cáo không khớp.');
    return {...metadata, ...wrapper};
  }
  async downloadReport(id: string, format: 'html' | 'json', signal?: AbortSignal): Promise<Blob> {
    const response = await fetch(`/api/v1/reports/${encodeURIComponent(id)}/download?format=${format}`, this.init(signal));
    if (!response.ok) {
      const value: unknown = await response.json().catch(() => null); this.check('error', value);
      const envelope = value as ErrorEnvelope; throw new GatewayError(envelope.error.code, envelope.error.message);
    }
    return response.blob();
  }
}
