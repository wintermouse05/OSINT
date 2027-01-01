import {DomainError} from '@osint/contracts';
import {isDeepStrictEqual} from 'node:util';
import {HttpContractValidator} from '@osint/contracts/http';
import type {ReportPublication} from '@osint/contracts';
import type {ReportModelView} from '@osint/contracts/http';
import type {PostgresDatabase} from './database.js';
import {lockScan, terminal} from './state.js';

const validator = new HttpContractValidator();
export class PostgresReportRepository {
  constructor(private readonly database: PostgresDatabase) {}
  findByKey(key: string): Promise<{id: string; scan_id: string; payload_hash: string} | null> {return this.database.transaction(async client =>
    (await client.query<{id: string; scan_id: string; payload_hash: string}>('SELECT id,scan_id,payload_hash FROM reports WHERE idempotency_key=$1',[key])).rows[0] ?? null);}
  publish(input: ReportPublication): Promise<{id: string; replay: boolean}> {
    return this.database.transaction(async client => {
      const old = (await client.query<{id: string; scan_id: string; payload_hash: string}>('SELECT id,scan_id,payload_hash FROM reports WHERE idempotency_key=$1',[input.idempotency_key])).rows[0];
      if (old) {
        if (old.scan_id !== input.scan_id || old.payload_hash !== input.payload_hash) throw new DomainError('IDEMPOTENCY_CONFLICT','Report key đã dùng cho payload khác.');
        return {id: old.id,replay: true};
      }
      const scan = await lockScan(client,input.scan_id);
      if (!terminal(scan.status) || scan.result_version !== input.result_version) throw new DomainError('SCAN_NOT_TERMINAL','Report phải dùng kết quả terminal.');
      const count = Number((await client.query<{count: string}>('SELECT count(*) FROM assets WHERE scan_id=$1',[scan.id])).rows[0]!.count);
      if (input.report_kind !== (count > 0 ? 'results' : 'diagnostic')) throw new DomainError('VALIDATION_ERROR','Report kind không khớp kết quả cuối.');
      validator.assert('report-model',input.metadata_snapshot);
      const model = input.metadata_snapshot as unknown as ReportModelView;
      if (model.report_id !== input.id || model.scan.id !== scan.id || model.scan.result_version !== scan.result_version ||
        model.scan.status !== scan.status || model.scan.plan_hash !== scan.plan_snapshot.plan_hash ||
        !isDeepStrictEqual({root_domain: model.scan.root_domain,...model.scan.scope_snapshot},scan.scope_snapshot) ||
        model.scan.final_event_sequence !== scan.final_event_sequence || model.report_kind !== input.report_kind || model.assets.length !== count ||
        input.html_path !== `reports/${input.id}/report.html` || input.json_path !== `reports/${input.id}/report.json`) throw new DomainError('VALIDATION_ERROR','Snapshot hoặc path report không khớp metadata.');
      // File Store đã kiểm byte trước gọi publish; Repository chỉ công bố metadata trong DB.
      const result = await client.query<{id: string}>(`INSERT INTO reports(id,scan_id,idempotency_key,payload_hash,result_version,metric_schema_version,report_kind,metadata_snapshot,snapshot_sha256,html_path,json_path,html_sha256,json_sha256,html_size,json_size,created_at)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,clock_timestamp()) ON CONFLICT(idempotency_key) DO NOTHING RETURNING id`,
      [input.id,input.scan_id,input.idempotency_key,input.payload_hash,input.result_version,input.metric_schema_version,input.report_kind,JSON.stringify(input.metadata_snapshot),input.snapshot_sha256,
        input.html_path,input.json_path,input.html_sha256,input.json_sha256,input.html_size,input.json_size]);
      if (result.rows[0]) return {id: result.rows[0].id,replay: false};
      const replay = (await client.query<{id: string; scan_id: string; payload_hash: string}>('SELECT id,scan_id,payload_hash FROM reports WHERE idempotency_key=$1',[input.idempotency_key])).rows[0]!;
      if (replay.scan_id !== input.scan_id || replay.payload_hash !== input.payload_hash) throw new DomainError('IDEMPOTENCY_CONFLICT','Report key trùng payload khác.');
      return {id: replay.id,replay: true};
    });
  }
  list(scanId: string): Promise<{id: string; snapshot_sha256: string; report_kind: string}[]> {return this.database.transaction(async client =>
    (await client.query<{id: string; snapshot_sha256: string; report_kind: string}>('SELECT id,snapshot_sha256,report_kind FROM reports WHERE scan_id=$1 ORDER BY created_at,id',[scanId])).rows);}
}
