import {randomUUID} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {DomainError} from '@osint/contracts';
import {HttpContractValidator} from '@osint/contracts/http';
import type {ScanRecord, Scope, CompiledPlan, PersistedStep, JsonValue, WorkerOwner} from '@osint/contracts';
import type {ScanEvent} from '@osint/contracts/http';
import type {SqlClient} from './database.js';

export const terminal = (status: string): boolean => ['completed','partial','failed','cancelled'].includes(status);
export const stepTerminal = (status: string): boolean => ['succeeded','failed','cancelled','skipped'].includes(status);
export interface ScanRow {
  id: string; project_id: string; status: ScanRecord['status']; phase: string; scope_snapshot: Scope; plan_snapshot: CompiledPlan;
  config_snapshot: Record<string, JsonValue>; step_state_json: PersistedStep[]; run_epoch: number; worker_session_id: string | null;
  created_at: Date; started_at: Date | null; finished_at: Date | null; cancel_requested_at: Date | null;
  result_version: number | null; final_event_sequence: string | null; summary_json: Record<string, JsonValue>;
}
export function scanRecord(row: ScanRow): ScanRecord {
  return {id: row.id,project_id: row.project_id,status: row.status,phase: row.phase,scope: row.scope_snapshot,plan: row.plan_snapshot,
    config: row.config_snapshot,steps: row.step_state_json,run_epoch: row.run_epoch,worker_session_id: row.worker_session_id,
    created_at: row.created_at.toISOString(),started_at: row.started_at?.toISOString() ?? null,finished_at: row.finished_at?.toISOString() ?? null,
    cancel_requested_at: row.cancel_requested_at?.toISOString() ?? null,result_version: row.result_version,final_event_sequence: row.final_event_sequence,summary: row.summary_json};
}
export async function lockScan(client: SqlClient, id: string): Promise<ScanRow> {
  const result = await client.query<ScanRow>('SELECT * FROM scans WHERE id=$1 FOR UPDATE', [id]);
  if (!result.rows[0]) throw new DomainError('NOT_FOUND', 'Không tìm thấy scan.'); return result.rows[0];
}
export async function ownedScan(client: SqlClient, owner: WorkerOwner, allowTerminal = false): Promise<ScanRow> {
  const row = await lockScan(client,owner.scan_id);
  if (row.worker_session_id !== owner.session_id || row.run_epoch !== owner.run_epoch) throw new DomainError('OWNER_MISMATCH', 'Session hoặc epoch không còn quyền ghi scan.');
  if (!allowTerminal && terminal(row.status)) throw new DomainError('SCAN_TERMINAL', 'Scan đã kết thúc.'); return row;
}
export interface EventInput {
  event_key: string; code: ScanEvent['code']; event_class?: ScanEvent['event_class']; step_id?: string | null;
  tool_run_id?: string | null; level?: ScanEvent['level']; safe_message: string; data?: ScanEvent['data'];
}
const validator = new HttpContractValidator();
export async function appendEvent(client: SqlClient, scanId: string, input: EventInput): Promise<ScanEvent> {
  const event: ScanEvent = {id: randomUUID(),sequence: '1',occurred_at: new Date().toISOString(),event_class: input.event_class ?? 'execution',
    code: input.code,level: input.level ?? 'info',step_id: input.step_id ?? null,tool_run_id: input.tool_run_id ?? null,safe_message: input.safe_message,data: input.data ?? {}};
  validator.assert('event',event);
  if (!input.event_key || input.event_key.length > 160) throw new DomainError('VALIDATION_ERROR','Event key không hợp lệ.');
  const existing = await client.query('SELECT * FROM scan_events WHERE scan_id=$1 AND event_key=$2',[scanId,input.event_key]);
  const previous = existing.rows[0];
  if (previous) {
    if (previous.code !== event.code || previous.event_class !== event.event_class || previous.level !== event.level || previous.step_id !== event.step_id ||
      previous.tool_run_id !== event.tool_run_id || previous.safe_message !== event.safe_message || !isDeepStrictEqual(previous.data_json,event.data)) throw new DomainError('EVENT_CONFLICT','Event key đã dùng với dữ liệu khác.');
    return {id: previous.id,sequence: previous.sequence,occurred_at: previous.occurred_at.toISOString(),event_class: previous.event_class,
      code: previous.code,level: previous.level,step_id: previous.step_id,tool_run_id: previous.tool_run_id,safe_message: previous.safe_message,data: previous.data_json};
  }
  const result = await client.query<{sequence: string}>(`INSERT INTO scan_events(id,scan_id,event_key,event_class,tool_run_id,step_id,occurred_at,code,level,safe_message,data_json)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING sequence`,[event.id,scanId,input.event_key,event.event_class,event.tool_run_id,event.step_id,event.occurred_at,event.code,event.level,event.safe_message,JSON.stringify(event.data)]);
  return {...event,sequence: result.rows[0]!.sequence};
}
