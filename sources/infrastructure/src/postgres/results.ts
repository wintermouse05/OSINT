import {randomUUID} from 'node:crypto';
import {isIP} from 'node:net';
import {isDeepStrictEqual} from 'node:util';
import {ContractValidator, DomainError} from '@osint/contracts';
import {HttpContractValidator} from '@osint/contracts/http';
import type {RegisteredArtifact, ProjectionBatch, HostnameRecord, DnsRecord, HttpRecord, EvidenceRef, AssetRecord, AssetSourceRecord, WorkerOwner} from '@osint/contracts';
import type {EvidenceView, EvidenceQuery, EventsQuery, EventsView, ScanEvent} from '@osint/contracts/http';
import type {PostgresDatabase, SqlClient} from './database.js';
import {ownedScan, lockScan, appendEvent} from './state.js';

const contract: ContractValidator = new ContractValidator(); const http = new HttpContractValidator();
const safeNumber = (value: string | number): number => {const parsed = Number(value); if (!Number.isSafeInteger(parsed) || parsed < 0) throw new DomainError('INVALID_DATA','Counter vượt giới hạn số nguyên.'); return parsed;};
const within = (hostname: string, scope: {root_domain: string; include_subdomains: boolean; excluded_hostnames: readonly string[]}): boolean =>
  (hostname === scope.root_domain || (scope.include_subdomains && hostname.endsWith(`.${scope.root_domain}`))) && !scope.excluded_hostnames.includes(hostname);
function mergeRefs(previous: EvidenceRef[], incoming: readonly EvidenceRef[]): EvidenceRef[] {
  const refs = new Map(previous.map(ref => [JSON.stringify([ref.raw_result_id,ref.tool_run_id,ref.record_index,ref.json_pointer ?? null]),ref]));
  for (const ref of incoming) {const key = JSON.stringify([ref.raw_result_id,ref.tool_run_id,ref.record_index,ref.json_pointer ?? null]); if (!refs.has(key)) refs.set(key,ref);}
  return [...refs.entries()].sort(([a],[b]) => a < b ? -1 : a > b ? 1 : 0).map(([,ref]) => ref);
}
async function requireScan(client: SqlClient,scanId: string): Promise<void> {
  if (!(await client.query('SELECT 1 FROM scans WHERE id=$1',[scanId])).rowCount) throw new DomainError('NOT_FOUND','Không tìm thấy scan.');
}
export interface AssetFilter {page?: number; page_size?: number; hostname?: string; source_tool_id?: string; ip?: string; dns_outcome?: string; http_status_code?: number; sort?: 'hostname' | '-hostname'}
export class PostgresResultRepository {
  constructor(private readonly database: PostgresDatabase) {}
  register(owner: WorkerOwner,artifact: RegisteredArtifact): Promise<void> {
    contract.assert('artifact-ref',artifact.ref);
    if (!Number.isSafeInteger(artifact.byte_size) || artifact.byte_size < 0 || !artifact.captured_at.endsWith('Z') || !Number.isFinite(Date.parse(artifact.captured_at))) return Promise.reject(new DomainError('VALIDATION_ERROR','Metadata artifact không hợp lệ.'));
    return this.database.workerTransaction(owner,async client => {
      const scan = await ownedScan(client,owner); const ref = artifact.ref;
      const step = scan.step_state_json.find(step => step.step_id === ref.producer_step_id);
      if (ref.scan_id !== scan.id || ref.scope_fingerprint !== scan.plan_snapshot.scope_fingerprint || !step || step.status !== 'running' || step.tool_run_id !== ref.tool_run_id ||
        artifact.relative_path !== `artifacts/${scan.id}/${owner.run_epoch}/${ref.artifact_class}/${ref.artifact_id}`) throw new DomainError('EVIDENCE_REF_MISMATCH','Artifact không thuộc step/epoch đang chạy.');
      const previous = (await client.query('SELECT * FROM raw_results WHERE id=$1',[ref.artifact_id])).rows[0];
      const values = [ref.artifact_id,scan.id,ref.tool_run_id,ref.producer_step_id,ref.artifact_class,artifact.kind,ref.contract_id,ref.schema_version,artifact.relative_path,
        artifact.byte_size,ref.record_count,ref.sha256,ref.scope_fingerprint,artifact.captured_at,ref.complete,ref.truncated];
      if (previous) {
        const original = [previous.id,previous.scan_id,previous.tool_run_id,previous.producer_step_id,previous.artifact_class,previous.kind,previous.contract_id,previous.schema_version,previous.relative_path,
          safeNumber(previous.byte_size),previous.record_count === null ? null : safeNumber(previous.record_count),previous.sha256,previous.scope_fingerprint,previous.captured_at.toISOString(),previous.complete,previous.truncated];
        values[13] = new Date(artifact.captured_at).toISOString();
        if (!isDeepStrictEqual(values,original)) throw new DomainError('EVIDENCE_REF_MISMATCH','Artifact ID đã có metadata khác.'); return;
      }
      await client.query(`INSERT INTO raw_results(id,scan_id,tool_run_id,producer_step_id,artifact_class,kind,contract_id,schema_version,relative_path,byte_size,record_count,sha256,scope_fingerprint,captured_at,complete,truncated)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)`,values);
    });
  }
  private async validateRefs(client: SqlClient,scanId: string,refs: readonly EvidenceRef[]): Promise<Map<string,{role: string; output_contract: string}>> {
    const roles = new Map<string,{role: string; output_contract: string}>();
    for (const ref of refs) {
      const row = (await client.query<{role: string; output_contract: string}>(`SELECT t.role,t.output_contract FROM raw_results r JOIN tool_runs t ON t.id=r.tool_run_id AND t.scan_id=r.scan_id
        WHERE r.id=$1 AND r.scan_id=$2 AND r.tool_run_id=$3 AND r.artifact_class='raw'`,[ref.raw_result_id,scanId,ref.tool_run_id])).rows[0];
      if (!row) throw new DomainError('EVIDENCE_REF_MISMATCH','EvidenceRef không trỏ raw cùng scan/run.'); roles.set(ref.tool_run_id,row);
    }
    return roles;
  }
  project(batch: ProjectionBatch): Promise<void> {
    contract.assert('records',batch.envelope);
    if (batch.envelope.records.length > 500) return Promise.reject(new DomainError('VALIDATION_ERROR','Projection batch tối đa 500 record.'));
    return this.database.workerTransaction(batch.owner,async client => {
      const scan = await ownedScan(client,batch.owner); const envelope = batch.envelope;
      if (envelope.scan_id !== scan.id || envelope.scope_fingerprint !== scan.plan_snapshot.scope_fingerprint || envelope.contract_id === 'domain_seed/v1') throw new DomainError('EVIDENCE_SCOPE_MISMATCH','Envelope không thuộc scan/Scope đang chạy.');
      for (const record of envelope.records as readonly (HostnameRecord | DnsRecord | HttpRecord)[]) {
        const hostname = 'hostname' in record ? record.hostname : 'query_name' in record ? record.query_name : new URL(record.url).hostname;
        if (!within(hostname,scan.scope_snapshot)) throw new DomainError('OUT_OF_SCOPE','Record ngoài Scope snapshot.');
        const roles = await this.validateRefs(client,scan.id,record.evidence_refs);
        if ('hostname' in record) {
          if ([...roles.values()].some(source => source.role !== 'collection' || source.output_contract !== 'hostname_set/v1')) throw new DomainError('INVALID_SOURCE','Enrichment không phải nguồn collection.');
          const asset = (await client.query<{id: string}>(`INSERT INTO assets(id,scan_id,hostname,first_observed_at,last_observed_at) VALUES ($1,$2,$3,$4,$4)
            ON CONFLICT(scan_id,hostname) DO UPDATE SET first_observed_at=LEAST(assets.first_observed_at,EXCLUDED.first_observed_at),last_observed_at=GREATEST(assets.last_observed_at,EXCLUDED.last_observed_at) RETURNING id`,[randomUUID(),scan.id,hostname,record.observed_at])).rows[0]!;
          for (const runId of [...roles.keys()].sort()) {
            const previous = (await client.query<{evidence_refs: EvidenceRef[]}>('SELECT evidence_refs FROM asset_sources WHERE asset_id=$1 AND tool_run_id=$2',[asset.id,runId])).rows[0];
            const refs = mergeRefs(previous?.evidence_refs ?? [],record.evidence_refs.filter(ref => ref.tool_run_id === runId));
            await client.query(`INSERT INTO asset_sources(id,scan_id,asset_id,tool_run_id,evidence_refs,observed_at) VALUES ($1,$2,$3,$4,$5,$6)
              ON CONFLICT(asset_id,tool_run_id) DO UPDATE SET evidence_refs=EXCLUDED.evidence_refs,observed_at=LEAST(asset_sources.observed_at,EXCLUDED.observed_at)`,[randomUUID(),scan.id,asset.id,runId,JSON.stringify(refs),record.observed_at]);
          }
        } else {
          if (![...roles.values()].some(source => source.role === 'enrichment' && source.output_contract === envelope.contract_id)) throw new DomainError('INVALID_SOURCE','Observation thiếu nguồn enrichment đúng contract.');
          const asset = (await client.query('SELECT * FROM assets WHERE scan_id=$1 AND hostname=$2 FOR UPDATE',[scan.id,hostname])).rows[0];
          if (!asset) throw new DomainError('INVALID_SOURCE','Enrichment không được tạo asset mới.');
          const dns = 'query_name' in record;
          const observations = dns ? asset.dns_observations : asset.http_observations;
          if (!observations.some((previous: unknown) => isDeepStrictEqual(previous,record))) observations.push(record);
          const ips = dns && record.outcome === 'resolved' && ['A','AAAA'].includes(record.record_type) ? [...new Set([...asset.ip_addresses,...record.values])] : asset.ip_addresses;
          // Tên cột chỉ lấy từ loại contract đã validate, không lấy từ request web.
          const column = dns ? 'dns_observations' : 'http_observations';
          await client.query(`UPDATE assets SET ${column}=$2,ip_addresses=$3::inet[],last_observed_at=GREATEST(last_observed_at,$4::timestamptz) WHERE id=$1`,
            [asset.id,JSON.stringify(observations),ips,dns ? record.queried_at : record.observed_at]);
        }
      }
    });
  }
  listAssets(scanId: string,filter: AssetFilter = {}): Promise<{items: AssetRecord[]; total: number; page: number; page_size: number}> {
    const page = filter.page ?? 1; const size = filter.page_size ?? 50;
    if (!Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(size) || size < 1 || size > 100 ||
      (filter.ip !== undefined && !isIP(filter.ip)) || (filter.sort !== undefined && !['hostname','-hostname'].includes(filter.sort)) ||
      (filter.http_status_code !== undefined && (!Number.isInteger(filter.http_status_code) || filter.http_status_code < 100 || filter.http_status_code > 599))) return Promise.reject(new DomainError('INVALID_FILTER','Bộ lọc asset không hợp lệ.'));
    return this.database.transaction(async client => {
      await client.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY');
      await requireScan(client,scanId);
      const params: unknown[] = [scanId]; const clauses = ['a.scan_id=$1'];
      const add = (condition: string,value: unknown): void => {params.push(value); clauses.push(condition.replace('?',`$${params.length}`));};
      if (filter.hostname) add('strpos(a.hostname,?)>0',filter.hostname.toLowerCase());
      if (filter.ip) add('?::inet=ANY(a.ip_addresses)',filter.ip);
      if (filter.source_tool_id) add('EXISTS(SELECT 1 FROM asset_sources s JOIN tool_runs t ON t.id=s.tool_run_id WHERE s.asset_id=a.id AND t.tool_id=?)',filter.source_tool_id);
      if (filter.dns_outcome) add("EXISTS(SELECT 1 FROM jsonb_array_elements(a.dns_observations) o WHERE o->>'outcome'=?)",filter.dns_outcome);
      if (filter.http_status_code !== undefined) add("EXISTS(SELECT 1 FROM jsonb_array_elements(a.http_observations) o WHERE (o->>'status_code')::integer=?)",filter.http_status_code);
      const where = clauses.join(' AND ');
      const total = safeNumber((await client.query<{count: string}>(`SELECT count(*) FROM assets a WHERE ${where}`,params)).rows[0]!.count);
      const result = await client.query(`SELECT a.* FROM assets a WHERE ${where} ORDER BY a.hostname ${filter.sort === '-hostname' ? 'DESC' : 'ASC'},a.id LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,[...params,size,(page - 1) * size]);
      return {items: result.rows.map(row => ({...row,first_observed_at: row.first_observed_at.toISOString(),last_observed_at: row.last_observed_at.toISOString()})) as AssetRecord[],total,page,page_size: size};
    });
  }
  sources(scanId: string): Promise<AssetSourceRecord[]> {return this.database.transaction(async client => {await requireScan(client,scanId); return (await client.query<AssetSourceRecord>('SELECT asset_id,tool_run_id,evidence_refs FROM asset_sources WHERE scan_id=$1 ORDER BY asset_id,tool_run_id',[scanId])).rows;});}
  events(scanId: string,query: EventsQuery = {}): Promise<EventsView> {
    http.assert('events-query',query);
    return this.database.transaction(async client => {
      await requireScan(client,scanId);
      const params: unknown[] = [scanId,query.after_sequence ?? '0']; const clauses = ['scan_id=$1','sequence>$2::bigint'];
      if (query.level) {params.push(query.level); clauses.push(`level=$${params.length}`);}
      if (query.code) {params.push(query.code); clauses.push(`code=$${params.length}`);}
      const result = await client.query(`SELECT * FROM scan_events WHERE ${clauses.join(' AND ')} ORDER BY sequence LIMIT $${params.length + 1}`,[...params,query.limit ?? 50]);
      const items: ScanEvent[] = result.rows.map(row => ({id: row.id,sequence: row.sequence,occurred_at: row.occurred_at.toISOString(),event_class: row.event_class,
        code: row.code,level: row.level,step_id: row.step_id,tool_run_id: row.tool_run_id,safe_message: row.safe_message,data: row.data_json}));
      const view: EventsView = {view_schema_version: '1.1',items,next_after_sequence: items.at(-1)?.sequence ?? null,observed_at: new Date().toISOString()}; http.assert('events',view); return view;
    });
  }
  evidence(scanId: string,query: EvidenceQuery = {}): Promise<EvidenceView> {
    http.assert('evidence-query',query); const page = query.page ?? 1; const size = query.page_size ?? 50;
    return this.database.transaction(async client => {
      await client.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY');
      await requireScan(client,scanId);
      const count = (await client.query<{count: string}>('SELECT count(*) FROM raw_results WHERE scan_id=$1',[scanId])).rows[0]!;
      const rows = (await client.query('SELECT * FROM raw_results WHERE scan_id=$1 ORDER BY captured_at,id LIMIT $2 OFFSET $3',[scanId,size,(page - 1) * size])).rows;
      const view: EvidenceView = {view_schema_version: '1.1',total: safeNumber(count.count),page,page_size: size,items: rows.map(row => ({artifact_id: row.id,producer_step_id: row.producer_step_id,
        tool_run_id: row.tool_run_id,class: row.artifact_class,kind: row.kind,byte_size: safeNumber(row.byte_size),expected_sha256: row.sha256,complete: row.complete,truncated: row.truncated,
        verification_status: row.verification_status,verification_checked_at: row.verification_checked_at?.toISOString() ?? null}))}; http.assert('evidence',view); return view;
    });
  }
  recordVerification(scanId: string,artifactId: string,expectedHash: string,status: 'verified' | 'missing' | 'hash_mismatch' | 'io_error',checkedAt: string,operationId: string): Promise<boolean> {
    if (!checkedAt.endsWith('Z') || !Number.isFinite(Date.parse(checkedAt))) return Promise.reject(new DomainError('VALIDATION_ERROR','Thời điểm kiểm chứng không hợp lệ.'));
    return this.database.transaction(async client => {
      await lockScan(client,scanId);
      const row = (await client.query('SELECT * FROM raw_results WHERE id=$1 AND scan_id=$2 FOR UPDATE',[artifactId,scanId])).rows[0];
      if (!row || row.sha256 !== expectedHash) throw new DomainError('EVIDENCE_REF_MISMATCH','Hash metadata gốc không khớp.');
      const event = {event_key: `verify:${artifactId}:${operationId}`,code: 'EVIDENCE_VERIFIED' as const,event_class: 'verification' as const,
        safe_message: 'Đã ghi nhận lần kiểm chứng artifact.',data: {artifact_id: artifactId,operation_id: operationId,outcome: status}};
      if ((await client.query('SELECT 1 FROM scan_events WHERE scan_id=$1 AND event_key=$2',[scanId,event.event_key])).rowCount) {await appendEvent(client,scanId,event); return false;}
      if (row.verification_checked_at && row.verification_checked_at.getTime() > Date.parse(checkedAt)) return false;
      await client.query('UPDATE raw_results SET verification_status=$2,verification_checked_at=$3 WHERE id=$1',[artifactId,status,checkedAt]);
      await appendEvent(client,scanId,event); return true;
    });
  }
}
