import {randomUUID} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {DomainError} from '@osint/contracts';
import type {AdmitScan, ScanRecord, WorkerSession, WorkerOwner, ClaimedScan, RunCompletion, ScanRepository, StepCommit, JsonValue, PersistedStep, ToolRunRecord} from '@osint/contracts';
import type {PostgresDatabase, SqlClient} from './database.js';
import {lockedProject} from './projects.js';
import {appendEvent, lockScan, ownedScan, scanRecord, terminal, stepTerminal} from './state.js';
import type {ScanRow} from './state.js';

export class PostgresScanRepository implements ScanRepository {
  constructor(private readonly database: PostgresDatabase) {}
  async admit(input: AdmitScan): Promise<{scan: ScanRecord; replay: boolean}> {
    if (!/^[0-9a-f]{64}$/.test(input.payload_hash)) throw new DomainError('VALIDATION_ERROR','Request hash không hợp lệ.');
    return this.database.transaction(async client => {
      await client.query('SELECT pg_advisory_xact_lock(61002)');
      const previous = await client.query<ScanRow & {payload_hash: string}>('SELECT * FROM scans WHERE idempotency_key=$1',[input.idempotency_key]);
      if (previous.rows[0]) {
        if (previous.rows[0].payload_hash !== input.payload_hash) throw new DomainError('IDEMPOTENCY_CONFLICT','Key đã dùng với payload khác.');
        return {scan: scanRecord(previous.rows[0]),replay: true};
      }
      const project = await lockedProject(client,input.project_id);
      if (project.archived_at) throw new DomainError('PROJECT_ARCHIVED','Project đã lưu trữ.');
      if (project.scope_version !== input.expected_scope_version) throw new DomainError('SCOPE_VERSION_CHANGED','Scope đã đổi.');
      if (!project.scope.permitted_actions.includes('passive_collection')) throw new DomainError('ACTION_NOT_PERMITTED','Scope chưa cho phép collection.');
      // prepare chỉ đọc cache/compile trong RAM; replay không gọi readiness hoặc registry mới.
      const prepared = input.prepare(project);
      if (prepared.plan.steps.length === 0 || !/^[0-9a-f]{64}$/.test(prepared.plan.plan_hash) || !/^[0-9a-f]{64}$/.test(prepared.plan.scope_fingerprint)) throw new DomainError('INVALID_PIPELINE','Plan snapshot không hợp lệ.');
      const queue = await client.query<{count: string}>("SELECT count(*) FROM scans WHERE status='queued'");
      if (Number(queue.rows[0]!.count) >= 10) throw new DomainError('QUEUE_FULL','Hàng đợi đã đủ 10 scan.');
      const id = randomUUID();
      const steps: PersistedStep[] = prepared.plan.steps.map(step => ({step_id: step.id,kind: step.kind === 'plugin' ? 'plugin' : 'core',
        tool_run_id: step.kind === 'plugin' ? randomUUID() : null,status: 'queued',reason_code: null}));
      await client.query(`INSERT INTO scans(id,project_id,retry_of_scan_id,idempotency_key,payload_hash,plan_hash,scope_snapshot,config_snapshot,pipeline_id,pipeline_version,plan_snapshot,step_state_json,registry_revision,created_at)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,clock_timestamp())`,
      [id,project.id,input.retry_of_scan_id ?? null,input.idempotency_key,input.payload_hash,prepared.plan.plan_hash,JSON.stringify(project.scope),
        JSON.stringify({...prepared.config,project_name: project.name,scope_version: project.scope_version,roe_reference: project.roe_reference}),
        prepared.plan.pipeline_id,prepared.plan.pipeline_version,JSON.stringify(prepared.plan),JSON.stringify(steps),prepared.plan.registry_revision]);
      for (const step of prepared.plan.steps) {
        if (step.kind !== 'plugin') continue;
        await client.query(`INSERT INTO tool_runs(id,scan_id,step_id,tool_id,role,plugin_version,plugin_api_version,parser_version,input_contract,output_contract,config_fingerprint)
          VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,[steps.find(item => item.step_id === step.id)!.tool_run_id,id,step.id,step.plugin_id,step.role,step.plugin_version,step.plugin_api_version,step.parser_version,step.input_contract,step.output_contract,step.config_fingerprint]);
      }
      await appendEvent(client,id,{event_key: 'enqueue',code: 'SCAN_QUEUED',safe_message: 'Scan đã vào hàng đợi.'});
      return {scan: scanRecord(await lockScan(client,id)),replay: false};
    });
  }
  get(id: string): Promise<ScanRecord> {return this.database.transaction(async client => {
    const result = await client.query<ScanRow>('SELECT * FROM scans WHERE id=$1',[id]);
    if (!result.rows[0]) throw new DomainError('NOT_FOUND','Không tìm thấy scan.'); return scanRecord(result.rows[0]);
  });}
  runs(scanId: string): Promise<ToolRunRecord[]> {return this.database.transaction(async client => {
    if (!(await client.query('SELECT 1 FROM scans WHERE id=$1',[scanId])).rowCount) throw new DomainError('NOT_FOUND','Không tìm thấy scan.');
    const rows = (await client.query('SELECT * FROM tool_runs WHERE scan_id=$1 ORDER BY step_id',[scanId])).rows;
    const duration = (value: string | null): number | null => {
      if (value === null) return null; const parsed = Number(value);
      if (!Number.isSafeInteger(parsed) || parsed < 0) throw new DomainError('INVALID_DATA','Duration vượt số nguyên an toàn.'); return parsed;
    };
    return rows.map(row => ({id: row.id,scan_id: row.scan_id,step_id: row.step_id,tool_id: row.tool_id,role: row.role,status: row.status,
      plugin_version: row.plugin_version,plugin_api_version: row.plugin_api_version,parser_version: row.parser_version,binary_version: row.binary_version,
      error_code: row.error_code,safe_message: row.safe_message,counters: row.counters_json,started_at: row.started_at?.toISOString() ?? null,
      finished_at: row.finished_at?.toISOString() ?? null,duration_ms: duration(row.duration_ms),execution_duration_ms: duration(row.execution_duration_ms)}));
  });}
  claimNext(session: WorkerSession): Promise<ClaimedScan | null> {
    return this.database.workerTransaction(session,async client => {
      if ((await client.query("SELECT 1 FROM scans WHERE status IN ('running','cancelling') LIMIT 1")).rowCount) return null;
      const next = await client.query<{id: string}>("SELECT id FROM scans WHERE status='queued' ORDER BY created_at,id FOR UPDATE SKIP LOCKED LIMIT 1");
      if (!next.rows[0]) return null;
      const result = await client.query<ScanRow>(`UPDATE scans SET status='running',phase='preflight',worker_session_id=$2,run_epoch=run_epoch+1,started_at=clock_timestamp(),heartbeat_at=clock_timestamp(),
        queue_wait_ms=CASE WHEN clock_timestamp() >= created_at THEN floor(extract(epoch FROM (clock_timestamp()-created_at))*1000)::bigint ELSE NULL END
        WHERE id=$1 RETURNING *`,[next.rows[0].id,session.session_id]);
      const row = result.rows[0]!;
      await appendEvent(client,row.id,{event_key: `claim:${row.run_epoch}`,code: 'SCAN_STARTED',safe_message: 'Worker đã nhận scan.'});
      return {scan: {scan_id: row.id,project_id: row.project_id,scope: row.scope_snapshot,plan: row.plan_snapshot},owner: {scan_id: row.id,session_id: session.session_id,run_epoch: row.run_epoch}};
    });
  }
  startStep(owner: WorkerOwner, stepId: string): Promise<void> {
    return this.database.workerTransaction(owner,async client => {
      const row = await ownedScan(client,owner); const step = row.step_state_json.find(item => item.step_id === stepId);
      if (!step) throw new DomainError('INVALID_PIPELINE','Step không thuộc plan.');
      if (row.status === 'cancelling') throw new DomainError('CANCEL_REQUESTED','Scan đang hủy.');
      if (step.status === 'running') return;
      if (step.status !== 'queued') throw new DomainError('STATE_CONFLICT','Không bắt đầu lại step terminal.');
      step.status = 'running';
      await client.query('UPDATE scans SET phase=$2,step_state_json=$3 WHERE id=$1',[row.id,stepId,JSON.stringify(row.step_state_json)]);
      if (step.tool_run_id) await client.query("UPDATE tool_runs SET status='running',run_epoch=$2,started_at=clock_timestamp() WHERE id=$1",[step.tool_run_id,owner.run_epoch]);
      await appendEvent(client,row.id,{event_key: `start:${stepId}:${owner.run_epoch}`,code: 'STEP_STARTED',step_id: stepId,tool_run_id: step.tool_run_id,safe_message: 'Bắt đầu step.'});
    });
  }
  private async finish(client: SqlClient,row: ScanRow,completion: RunCompletion): Promise<void> {
    const step = row.step_state_json.find(item => item.step_id === completion.step_id);
    if (!step) throw new DomainError('INVALID_PIPELINE','Step không thuộc plan.');
    for (const [key,value] of Object.entries(completion.counters)) {
      if (['complete','truncated'].includes(key)) {if (typeof value !== 'boolean') throw new DomainError('VALIDATION_ERROR','Quality flag không hợp lệ.');}
      else if (key === 'rejected' && value !== null && typeof value === 'object' && !Array.isArray(value)) {
        if (Object.values(value).some(count => typeof count !== 'number' || !Number.isSafeInteger(count) || count < 0)) throw new DomainError('VALIDATION_ERROR','Rejected counter không hợp lệ.');
      } else if (!['raw','raw_records','accepted','accepted_occurrences','distinct','rejected'].includes(key) || typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) throw new DomainError('VALIDATION_ERROR','Counter không hợp lệ.');
    }
    if (completion.counters.complete === true && completion.counters.truncated === true) throw new DomainError('VALIDATION_ERROR','Output bị cắt không được complete.');
    if (stepTerminal(step.status)) {
      if (step.status !== completion.status || step.reason_code !== completion.reason_code) throw new DomainError('STATE_CONFLICT','Step đã chốt trạng thái khác.');
      if (step.tool_run_id) {
        const run = (await client.query('SELECT * FROM tool_runs WHERE id=$1',[step.tool_run_id])).rows[0];
        if (!isDeepStrictEqual(run.counters_json,completion.counters) || run.duration_ms !== (completion.duration_ms === null ? null : String(completion.duration_ms)) ||
          run.execution_duration_ms !== (completion.execution_duration_ms === null ? null : String(completion.execution_duration_ms)) || run.exit_code !== completion.exit_code) throw new DomainError('STATE_CONFLICT','Replay step có metadata khác.');
      }
      return;
    }
    if (completion.status === 'succeeded' && step.status !== 'running') throw new DomainError('STATE_CONFLICT','Step chưa chạy không thể succeeded.');
    for (const value of [completion.duration_ms,completion.execution_duration_ms]) if (value !== null && (!Number.isSafeInteger(value) || value < 0)) throw new DomainError('VALIDATION_ERROR','Duration không hợp lệ.');
    const preflightFailure = step.status === 'queued' && completion.status === 'failed' && completion.reason_code !== null;
    step.status = completion.status; step.reason_code = completion.reason_code;
    if (step.tool_run_id) await client.query(`UPDATE tool_runs SET status=$2,error_code=$3,duration_ms=$4,execution_duration_ms=$5,exit_code=$6,counters_json=$7,finished_at=clock_timestamp()
      WHERE id=$1`,[step.tool_run_id,completion.status,completion.reason_code,completion.duration_ms,completion.execution_duration_ms,completion.exit_code,JSON.stringify(completion.counters)]);
    await client.query('UPDATE scans SET step_state_json=$2 WHERE id=$1',[row.id,JSON.stringify(row.step_state_json)]);
    await appendEvent(client,row.id,{event_key: `finish:${step.step_id}:${row.run_epoch}`,code: 'STEP_FINISHED',step_id: step.step_id,tool_run_id: step.tool_run_id,
      safe_message: 'Step đã kết thúc.',data: {status: completion.status,...(completion.reason_code ? {reason_code: completion.reason_code} : {})}});
    if (preflightFailure) await appendEvent(client,row.id,{event_key: `preflight:${step.step_id}:${row.run_epoch}`,code: 'PREFLIGHT_FAILED',level: 'error',step_id: step.step_id,
      tool_run_id: step.tool_run_id,safe_message: 'Preflight của step không đạt.',data: {reason_code: completion.reason_code!}});
    if (typeof completion.counters.accepted === 'number' && typeof completion.counters.distinct === 'number') {
      const rejected = completion.counters.rejected;
      const rejectedCount = typeof rejected === 'number' ? rejected : rejected && typeof rejected === 'object' && !Array.isArray(rejected) ? Object.values(rejected).reduce<number>((sum,value) => sum + Number(value),0) : 0;
      await appendEvent(client,row.id,{event_key: `parse:${step.step_id}:${row.run_epoch}`,code: 'PARSE_SUMMARY',step_id: step.step_id,tool_run_id: step.tool_run_id,
        safe_message: 'Đã chốt số record của parser.',data: {accepted: completion.counters.accepted,distinct: completion.counters.distinct,rejected: rejectedCount}});
    }
  }
  finishStep(owner: WorkerOwner,completion: RunCompletion): Promise<void> {return this.database.workerTransaction(owner,async client => this.finish(client,await ownedScan(client,owner),completion));}
  commitStep(result: StepCommit,owner: WorkerOwner): Promise<void> {
    return this.database.workerTransaction(owner,async client => {
      const row = await ownedScan(client,owner);
      for (const ref of result.artifacts) {
        const artifact = (await client.query('SELECT sha256,producer_step_id FROM raw_results WHERE id=$1 AND scan_id=$2',[ref.artifact_id,row.id])).rows[0];
        if (!artifact || artifact.sha256 !== ref.sha256 || artifact.producer_step_id !== result.step_id) throw new DomainError('EVIDENCE_REF_MISMATCH','Artifact chưa đăng ký cho step.');
      }
      await this.finish(client,row,{step_id: result.step_id,status: result.status,reason_code: null,duration_ms: null,execution_duration_ms: null,exit_code: null,counters: {}});
    });
  }
  private async finalizeRow(client: SqlClient,row: ScanRow,summary: Record<string, JsonValue>,duration: number | null,fatal: string | null): Promise<ScanRecord> {
    const cancelled = row.cancel_requested_at !== null;
    if (!cancelled && !fatal && row.step_state_json.some(step => !stepTerminal(step.status))) throw new DomainError('STATE_CONFLICT','Còn step chưa kết thúc.');
    for (const step of row.step_state_json) if (!stepTerminal(step.status)) {
      await this.finish(client,row,{step_id: step.step_id,status: cancelled ? 'cancelled' : 'skipped',reason_code: cancelled ? step.status === 'queued' ? 'CANCELLED_BEFORE_START' : 'CANCELLED' : fatal,
        duration_ms: null,execution_duration_ms: null,exit_code: null,counters: {}});
    }
    const runs = await client.query<{role: string; status: string; counters_json: Record<string, JsonValue>}>('SELECT role,status,counters_json FROM tool_runs WHERE scan_id=$1',[row.id]);
    const collected = runs.rows.some(run => run.role === 'collection' && run.status === 'succeeded');
    const partial = row.step_state_json.some(step => step.status === 'failed' || (step.status === 'skipped' && step.reason_code !== 'NO_ELIGIBLE_TARGETS')) ||
      runs.rows.some(run => run.counters_json.complete === false || run.counters_json.truncated === true);
    const status = cancelled ? 'cancelled' : fatal ? 'failed' : !collected ? 'failed' : partial ? 'partial' : 'completed';
    const event = await appendEvent(client,row.id,{event_key: 'finalize',code: 'SCAN_FINALIZED',safe_message: 'Scan đã chốt kết quả.',data: {status,...(fatal ? {reason_code: fatal} : {})}});
    const result = await client.query<ScanRow>(`UPDATE scans SET status=$2,phase='finalization',step_state_json=$3,summary_json=$4,duration_ms=$5,
      finished_at=clock_timestamp(),result_version=1,final_event_sequence=$6 WHERE id=$1 RETURNING *`,[row.id,status,JSON.stringify(row.step_state_json),JSON.stringify(summary),duration,event.sequence]);
    return scanRecord(result.rows[0]!);
  }
  finalize(owner: WorkerOwner,summary: Record<string, JsonValue>,duration: number | null,fatal: string | null = null): Promise<ScanRecord> {
    if (duration !== null && (!Number.isSafeInteger(duration) || duration < 0)) return Promise.reject(new DomainError('VALIDATION_ERROR','Duration scan không hợp lệ.'));
    return this.database.workerTransaction(owner,async client => {
      const row = await ownedScan(client,owner,true); if (terminal(row.status)) return scanRecord(row);
      return this.finalizeRow(client,row,summary,duration,fatal);
    });
  }
  requestCancel(id: string): Promise<ScanRecord> {return this.database.transaction(async client => {
    const row = await lockScan(client,id); if (terminal(row.status) || row.status === 'cancelling') return scanRecord(row);
    await appendEvent(client,id,{event_key: 'cancel',code: 'CANCEL_REQUESTED',safe_message: 'Đã nhận yêu cầu hủy.'});
    if (row.status === 'queued') {row.cancel_requested_at = new Date(); await client.query('UPDATE scans SET cancel_requested_at=clock_timestamp() WHERE id=$1',[id]); return this.finalizeRow(client,row,row.summary_json,null,null);}
    const result = await client.query<ScanRow>("UPDATE scans SET status='cancelling',cancel_requested_at=clock_timestamp() WHERE id=$1 RETURNING *",[id]); return scanRecord(result.rows[0]!);
  });}
  heartbeat(owner: WorkerOwner): Promise<void> {return this.database.workerTransaction(owner,async client => {
    await ownedScan(client,owner); await client.query('UPDATE scans SET heartbeat_at=clock_timestamp() WHERE id=$1',[owner.scan_id]);
  });}
  recordScopeRevocation(owner: WorkerOwner): Promise<boolean> {return this.database.workerTransaction(owner,async client => {
    const row = await ownedScan(client,owner);
    // Chỉ đọc project theo MVCC, không lấy khóa project sau khi đã khóa scan.
    const current = (await client.query<{scope_version: number}>('SELECT scope_version FROM projects WHERE id=$1',[row.project_id])).rows[0]!;
    const previous = Number(row.config_snapshot.scope_version);
    if (current.scope_version <= previous) return false;
    await appendEvent(client,row.id,{event_key: `scope:${current.scope_version}`,code: 'SCOPE_REVOKED',level: 'warning',safe_message: 'Scope hiện tại đã thu hẹp; Worker cần dừng run.',
      data: {old_scope_version: previous,new_scope_version: current.scope_version}});
    await client.query("UPDATE scans SET status='cancelling',cancel_requested_at=COALESCE(cancel_requested_at,clock_timestamp()) WHERE id=$1",[row.id]); return true;
  });}
  recover(session: WorkerSession): Promise<ScanRecord[]> {return this.database.workerTransaction(session,async client => {
    const rows = (await client.query<ScanRow>("SELECT * FROM scans WHERE status IN ('running','cancelling') AND worker_session_id<>$1 ORDER BY id FOR UPDATE",[session.session_id])).rows;
    const result: ScanRecord[] = [];
    for (const row of rows) {
      await appendEvent(client,row.id,{event_key: `recover:${row.run_epoch}`,code: 'WORKER_INTERRUPTED',level: 'error',safe_message: 'Worker cũ đã dừng; không chạy lại công cụ.',data: {reason_code: 'WORKER_INTERRUPTED'}});
      for (const step of row.step_state_json) if (!stepTerminal(step.status)) await this.finish(client,row,{step_id: step.step_id,
        status: step.status === 'running' ? 'failed' : 'skipped',reason_code: 'WORKER_INTERRUPTED',duration_ms: null,execution_duration_ms: null,exit_code: null,counters: {}});
      result.push(await this.finalizeRow(client,row,row.summary_json,null,null));
    }
    return result;
  });}
}
