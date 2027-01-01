import {HttpContractValidator} from '@osint/contracts/http';
import type {QueueQuery, QueueView} from '@osint/contracts/http';
import type {PostgresDatabase} from './database.js';

const validator = new HttpContractValidator();
export class PostgresQueueQuery {
  constructor(private readonly database: PostgresDatabase) {}
  get(query: QueueQuery = {}): Promise<QueueView> {
    validator.assert('queue-query',query); const page = query.page ?? 1; const size = query.page_size ?? 50;
    return this.database.transaction(async client => {
      await client.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY');
      const params: unknown[] = []; const filter = query.project_id ? (params.push(query.project_id),' AND project_id=$1') : '';
      const counts = (await client.query<{total: string; queued: string; active: string}>(`SELECT count(*) AS total,count(*) FILTER(WHERE status='queued') AS queued,
        count(*) FILTER(WHERE status IN ('running','cancelling')) AS active FROM scans WHERE status IN ('queued','running','cancelling')${filter}`,params)).rows[0]!;
      const rows = (await client.query(`SELECT * FROM scans WHERE status IN ('queued','running','cancelling')${filter} ORDER BY created_at,id LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,[...params,size,(page - 1) * size])).rows;
      const view: QueueView = {view_schema_version: '1.1',items: rows.map(row => ({scan_id: row.id,project_id: row.project_id,project_name: row.config_snapshot.project_name,
        root_domain: row.scope_snapshot.root_domain,scope_version: row.config_snapshot.scope_version,status: row.status,created_at: row.created_at.toISOString(),started_at: row.started_at?.toISOString() ?? null})),
        total: Number(counts.total),queued_count: Number(counts.queued),active_count: Number(counts.active),queue_capacity: 10,page,page_size: size,observed_at: new Date().toISOString()};
      validator.assert('queue',view); return view;
    });
  }
}
