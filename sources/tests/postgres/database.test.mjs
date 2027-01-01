import test,{before,after,afterEach} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID,createHash} from 'node:crypto';
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {PostgresDatabase,migrate,PostgresProjectRepository,PostgresScanRepository,PostgresResultRepository,PostgresQueueQuery,PostgresReportRepository} from '../../infrastructure/dist/index.js';
import {projectScopePolicy} from '../../orchestrator/dist/index.js';
import {createFixtureRuntime} from '../../worker/dist/index.js';
import {startTestPostgres} from './environment.mjs';
import {model as httpModel} from '../fixtures/http.mjs';

let environment;
const databases = [];
const leases = [];
const acquire = async db => {const lease = await db.acquireWorker(); leases.push(lease); return lease;};
afterEach(async () => {for (const lease of leases.splice(0)) await lease.close();});
before(async () => {environment = await startTestPostgres();});
after(async () => {for (const db of databases) await db.close(); if (environment) await environment.close();});
const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
async function setup() {
  const db = new PostgresDatabase(environment.config,`test_${randomUUID().replaceAll('-','')}`); databases.push(db);
  await migrate(db);
  const projects = new PostgresProjectRepository(db,projectScopePolicy);
  const runtime = createFixtureRuntime();
  const project = await projects.create({name: 'Project DB',scope: runtime.request.scope,roe_reference: 'ROE-FIXTURE',confirmed_by: 'operator'});
  const scans = new PostgresScanRepository(db); const results = new PostgresResultRepository(db);
  const admission = (overrides = {}) => ({project_id: project.id,idempotency_key: randomUUID(),payload_hash: hash({request: 'fixture'}),expected_scope_version: 1,
    prepare: current => ({plan: runtime.compiler.compile({...runtime.request,scope: current.scope},runtime.registry),config: {}}),...overrides});
  return {db,projects,project,scans,results,admission,runtime};
}
test('migration thật có tám bảng, chạy lại giữ checksum và không nhân dữ liệu',async t => {
  const {db} = await setup(); await migrate(db);
  const info = await db.transaction(async client => ({version: (await client.query('SHOW server_version')).rows[0].server_version,
    tables: (await client.query('SELECT tablename FROM pg_tables WHERE schemaname=$1',[db.schema])).rows.map(row => row.tablename)}));
  assert.equal(info.tables.filter(name => name !== 'schema_migrations').length,8); assert.match(info.version,/^16\./);
  t.diagnostic(`PostgreSQL thực: ${info.version}`);
});
test('admission đồng thời cùng key chỉ tạo một scan và một enqueue event',async () => {
  const {db,scans,admission} = await setup(); const input = admission();
  const responses = await Promise.all(Array.from({length: 8},() => scans.admit(input)));
  assert.equal(new Set(responses.map(result => result.scan.id)).size,1); assert.equal(responses.filter(result => !result.replay).length,1);
  assert.equal(await db.transaction(async client => Number((await client.query('SELECT count(*) FROM scan_events')).rows[0].count)),1);
  await assert.rejects(() => scans.admit({...input,payload_hash: hash('other')}),{code: 'IDEMPOTENCY_CONFLICT'});
});
test('replay trước readiness/registry/Scope/queue checks',async () => {
  const {scans,projects,project,admission} = await setup(); const input = admission(); const first = await scans.admit(input);
  await projects.patch(project.id,{expected_scope_version: 1,scope: {...project.scope,permitted_actions: []},confirmed_by: 'operator'});
  const replay = await scans.admit({...input,prepare: () => {throw new Error('Không được đọc registry mới');}});
  assert.equal(replay.replay,true); assert.equal(replay.scan.id,first.scan.id);
  await assert.rejects(() => scans.admit({...input,idempotency_key: randomUUID()}),{code: 'SCOPE_VERSION_CHANGED'});
});
test('admission serialize tại ngưỡng 10 queued, không vượt capacity',async () => {
  const {scans,admission,db} = await setup();
  const outcomes = await Promise.allSettled(Array.from({length: 14},() => scans.admit(admission())));
  assert.equal(outcomes.filter(value => value.status === 'fulfilled').length,10);
  assert.ok(outcomes.filter(value => value.status === 'rejected').every(value => value.reason.code === 'QUEUE_FULL'));
  const queue = await new PostgresQueueQuery(db).get({page_size: 2}); assert.equal(queue.total,10); assert.equal(queue.items.length,2);
});
test('rollback admission không để scan/run/event dang dở',async () => {
  const {db,scans,admission,runtime} = await setup();
  await assert.rejects(() => scans.admit(admission({prepare: () => ({plan: {...runtime.compiler.compile(runtime.request,runtime.registry),registry_revision: 'x'.repeat(101)},config: {}})})));
  const counts = await db.transaction(async client => (await client.query('SELECT (SELECT count(*) FROM scans) AS scans,(SELECT count(*) FROM tool_runs) AS runs,(SELECT count(*) FROM scan_events) AS events')).rows[0]);
  assert.deepEqual(counts,{scans: '0',runs: '0',events: '0'});
});
test('claim chỉ trả owner sau commit, một lease và một active trên PostgreSQL',async () => {
  const {db,scans,admission} = await setup(); await scans.admit(admission()); await scans.admit(admission());
  const lease = await acquire(db); const claim = await scans.claimNext(lease);
  assert.equal((await scans.get(claim.owner.scan_id)).status,'running'); assert.equal(claim.owner.run_epoch,1);
  assert.equal(await scans.claimNext(lease),null);
  const other = new PostgresDatabase(environment.config,db.schema); databases.push(other);
  await assert.rejects(() => other.acquireWorker(),{code: 'WORKER_BUSY'}); await lease.close();
});
test('hủy queued chốt cursor và không còn được claim',async () => {
  const {db,scans,admission,results} = await setup(); const scan = (await scans.admit(admission())).scan;
  const cancelled = await scans.requestCancel(scan.id); assert.equal(cancelled.status,'cancelled'); assert.ok(cancelled.final_event_sequence);
  assert.ok(cancelled.steps.every(step => step.status === 'cancelled' && step.reason_code === 'CANCELLED_BEFORE_START'));
  const lease = await acquire(db); assert.equal(await scans.claimNext(lease),null); await lease.close();
  const first = await results.events(scan.id); await scans.requestCancel(scan.id);
  assert.equal((await results.events(scan.id)).items.length,first.items.length);
});

const completion = (step_id,status = 'succeeded',reason_code = null) => ({step_id,status,reason_code,duration_ms: 0,execution_duration_ms: 0,exit_code: 0,counters: {complete: status === 'succeeded'}});
async function running(context) {
  const scan = (await context.scans.admit(context.admission())).scan; const lease = await acquire(context.db);
  const {owner} = await context.scans.claimNext(lease); return {scan,lease,owner};
}
async function raw(context,owner,stepId = 'collect-alpha') {
  const scan = await context.scans.get(owner.scan_id); const step = scan.steps.find(step => step.step_id === stepId);
  if (step.status === 'queued') await context.scans.startStep(owner,stepId);
  const ref = {artifact_id: randomUUID(),scan_id: scan.id,producer_step_id: stepId,tool_run_id: step.tool_run_id,artifact_class: 'raw',
    contract_id: null,schema_version: null,sha256: 'a'.repeat(64),scope_fingerprint: scan.plan.scope_fingerprint,record_count: null,complete: true,truncated: false};
  const metadata = {ref,kind: 'stdout',relative_path: `artifacts/${scan.id}/${owner.run_epoch}/raw/${ref.artifact_id}`,byte_size: 0,captured_at: new Date().toISOString()};
  await context.results.register(owner,metadata); return metadata;
}
function hostnameEnvelope(scan,refs,hostname = 'api.example.test') {
  return {contract_id: 'hostname_set/v1',schema_version: '1.0',scan_id: scan.id,scope_fingerprint: scan.plan.scope_fingerprint,
    records: [{hostname,observed_at: '2026-12-12T08:00:00Z',data_quality: 'complete',evidence_refs: refs.map(ref => ({raw_result_id: ref.artifact_id,tool_run_id: ref.tool_run_id,record_index: 0,line_number: 1}))}]};
}
async function finishAll(context,owner) {
  const scan = await context.scans.get(owner.scan_id);
  for (const step of scan.steps) {
    if (step.status === 'queued') await context.scans.startStep(owner,step.step_id);
    if (!['succeeded','failed','cancelled','skipped'].includes(step.status)) await context.scans.finishStep(owner,completion(step.step_id));
  }
  return context.scans.finalize(owner,{observed_assets_total: (await context.results.listAssets(scan.id)).total},0);
}
test('hai PATCH cùng Scope version chỉ một ghi; no-op và name không tăng version',async () => {
  const c = await setup();
  const outcomes = await Promise.allSettled(['dev.example.test','mail.example.test'].map(host => c.projects.patch(c.project.id,
    {expected_scope_version: 1,scope: {...c.project.scope,excluded_hostnames: [host]},confirmed_by: 'operator'})));
  assert.equal(outcomes.filter(item => item.status === 'fulfilled').length,1); assert.equal(outcomes.find(item => item.status === 'rejected').reason.code,'SCOPE_VERSION_CHANGED');
  const project = await c.projects.get(c.project.id);
  const same = await c.projects.patch(project.id,{expected_scope_version: 2,scope: project.scope,confirmed_by: 'operator'});
  assert.equal(same.scope_version,2); assert.equal(same.updated_at,project.updated_at);
  const renamed = await c.projects.patch(project.id,{expected_scope_version: 2,name: 'Tên mới'}); assert.equal(renamed.scope_version,2);
});
test('Scope đang active chỉ thu hẹp; không ghi per-scan event từ PATCH',async () => {
  const c = await setup(); const scan = (await c.scans.admit(c.admission())).scan;
  const before = (await c.results.events(scan.id)).items.length;
  const restricted = await c.projects.patch(c.project.id,{expected_scope_version: 1,scope: {...c.project.scope,excluded_hostnames: ['dev.example.test']},confirmed_by: 'operator'});
  assert.equal(restricted.scope_version,2); assert.equal((await c.scans.get(scan.id)).scope.excluded_hostnames.length,0);
  assert.equal((await c.results.events(scan.id)).items.length,before);
  await assert.rejects(() => c.projects.patch(c.project.id,{expected_scope_version: 2,scope: c.project.scope,confirmed_by: 'operator'}),{code: 'PROJECT_HAS_ACTIVE_SCAN'});
  await assert.rejects(() => c.projects.patch(c.project.id,{expected_scope_version: 2,archived: true}),{code: 'PROJECT_HAS_ACTIVE_SCAN'});
});
test('thu hẹp CIDR chấp nhận subnet, từ chối mở rộng và khác family',async () => {
  const c = await setup(); const old = await c.projects.patch(c.project.id,{expected_scope_version: 1,scope: {...c.project.scope,permitted_private_cidrs: ['10.0.0.0/8']},confirmed_by: 'operator'});
  await c.scans.admit(c.admission({expected_scope_version: old.scope_version}));
  const small = await c.projects.patch(old.id,{expected_scope_version: old.scope_version,scope: {...old.scope,permitted_private_cidrs: ['10.2.0.0/16']},confirmed_by: 'operator'});
  for (const cidr of ['10.0.0.0/8','2001:db8::/64']) await assert.rejects(() => c.projects.patch(old.id,
    {expected_scope_version: small.scope_version,scope: {...small.scope,permitted_private_cidrs: [cidr]},confirmed_by: 'operator'}),{code: 'PROJECT_HAS_ACTIVE_SCAN'});
});
test('projection gộp hostname, giữ hai nguồn và replay batch không nhân ref',async () => {
  const c = await setup(); const {scan,owner} = await running(c);
  const a = await raw(c,owner); const b = await raw(c,owner,'collect-beta'); const envelope = hostnameEnvelope(scan,[a.ref,b.ref]);
  await c.results.project({owner,envelope}); await c.results.project({owner,envelope});
  assert.equal((await c.results.listAssets(scan.id)).total,1);
  const sources = await c.results.sources(scan.id); assert.equal(sources.length,2); assert.ok(sources.every(source => source.evidence_refs.length === 1));
  const filtered = await c.results.listAssets(scan.id,{source_tool_id: 'mock-beta',hostname: 'API.',page_size: 1}); assert.equal(filtered.total,1);
  assert.equal((await c.results.listAssets(scan.id,{page: 2,page_size: 1})).items.length,0);
});
test('batch có ref sai rollback toàn bộ; chặn ngoài Scope/cross-scan',async () => {
  const c = await setup(); const {scan,owner} = await running(c); const a = await raw(c,owner);
  const envelope = hostnameEnvelope(scan,[a.ref]); envelope.records.push({...envelope.records[0],hostname: 'mail.example.test',evidence_refs: [{...envelope.records[0].evidence_refs[0],raw_result_id: randomUUID()}]});
  await assert.rejects(() => c.results.project({owner,envelope}),{code: 'EVIDENCE_REF_MISMATCH'}); assert.equal((await c.results.listAssets(scan.id)).total,0);
  await assert.rejects(() => c.results.project({owner,envelope: hostnameEnvelope(scan,[a.ref],'outside.test')}),{code: 'OUT_OF_SCOPE'});
  await assert.rejects(() => c.results.project({owner,envelope: {...hostnameEnvelope(scan,[a.ref]),scan_id: randomUUID()}}),{code: 'EVIDENCE_SCOPE_MISMATCH'});
});
test('owner sai epoch/session và artifact path sai không ghi được',async () => {
  const c = await setup(); const {owner} = await running(c);
  await assert.rejects(() => c.scans.startStep({...owner,run_epoch: owner.run_epoch + 1},'collect-alpha'),{code: 'OWNER_MISMATCH'});
  await assert.rejects(() => c.scans.startStep({...owner,session_id: randomUUID()},'collect-alpha'),{code: 'OWNER_MISMATCH'});
  const artifact = await raw(c,owner);
  await assert.rejects(() => c.results.register(owner,{...artifact,relative_path: '../secret'}),{code: 'EVIDENCE_REF_MISMATCH'});
  await assert.rejects(() => c.results.register(owner,{...artifact,ref: {...artifact.ref,sha256: 'b'.repeat(64)}}),{code: 'EVIDENCE_REF_MISMATCH'});
});
test('step state/event cùng commit; replay completion không lặp event',async () => {
  const c = await setup(); const {scan,owner} = await running(c); await c.scans.startStep(owner,'collect-alpha');
  await c.scans.finishStep(owner,completion('collect-alpha')); const first = (await c.results.events(scan.id)).items;
  const run = (await c.scans.runs(scan.id)).find(run => run.step_id === 'collect-alpha');
  assert.equal(run.duration_ms,0); assert.equal(run.execution_duration_ms,0); assert.equal(run.status,'succeeded');
  await c.scans.finishStep(owner,completion('collect-alpha')); assert.equal((await c.results.events(scan.id)).items.length,first.length);
  await assert.rejects(() => c.scans.finishStep(owner,{...completion('collect-alpha'),counters: {distinct: 9}}),{code: 'STATE_CONFLICT'});
  assert.equal((await c.scans.get(scan.id)).steps.find(step => step.step_id === 'collect-alpha').status,'succeeded');
});
test('cancel/finalize race không báo completed nếu cancel đã commit; terminal bất biến',async () => {
  const c = await setup(); const {scan,owner} = await running(c); await c.scans.startStep(owner,'collect-alpha'); await c.scans.finishStep(owner,completion('collect-alpha'));
  await c.scans.requestCancel(scan.id); const final = await c.scans.finalize(owner,{},null);
  assert.equal(final.status,'cancelled'); assert.equal(final.steps.find(step => step.step_id === 'collect-alpha').status,'succeeded');
  assert.equal(final.steps.find(step => step.kind === 'core').status,'cancelled');
  assert.equal((await c.scans.finalize(owner,{},null)).final_event_sequence,final.final_event_sequence);
  await assert.rejects(() => c.scans.startStep(owner,'collect-beta'),{code: 'SCAN_TERMINAL'});
  await assert.rejects(() => c.db.transaction(client => client.query('UPDATE scans SET phase=$2 WHERE id=$1',[scan.id,'changed'])),{code: '23514'});
});
test('kiểm chứng sau terminal chỉ đổi cache/event, không đổi hash/metric/cursor',async () => {
  const c = await setup(); const {scan,owner} = await running(c); const artifact = await raw(c,owner); const final = await finishAll(c,owner);
  const op = randomUUID();
  assert.equal(await c.results.recordVerification(scan.id,artifact.ref.artifact_id,artifact.ref.sha256,'hash_mismatch','2026-12-12T09:00:00Z',op),true);
  assert.equal(await c.results.recordVerification(scan.id,artifact.ref.artifact_id,artifact.ref.sha256,'hash_mismatch','2026-12-12T09:00:00Z',op),false);
  assert.equal(await c.results.recordVerification(scan.id,artifact.ref.artifact_id,artifact.ref.sha256,'verified','2026-12-12T08:00:00Z',randomUUID()),false);
  const evidence = await c.results.evidence(scan.id); assert.equal(evidence.items[0].verification_status,'hash_mismatch'); assert.equal(evidence.items[0].expected_sha256,artifact.ref.sha256);
  assert.deepEqual(await c.scans.get(scan.id),final);
  const history = await c.results.events(scan.id); assert.ok(BigInt(history.items.at(-1).sequence) > BigInt(final.final_event_sequence));
  await assert.rejects(() => c.db.transaction(client => client.query('UPDATE raw_results SET sha256=$2 WHERE id=$1',[artifact.ref.artifact_id,'b'.repeat(64)])),{code: '23514'});
});
test('event cursor bigint không mất chính xác, phân trang đúng thứ tự',async () => {
  const c = await setup(); const {scan,owner} = await running(c);
  await c.db.transaction(client => client.query("SELECT setval('scan_events_sequence_seq',9007199254740992)"));
  await c.scans.startStep(owner,'collect-alpha'); await c.scans.finishStep(owner,completion('collect-alpha'));
  const first = await c.results.events(scan.id,{after_sequence: '9007199254740992',limit: 1}); assert.equal(first.items[0].sequence,'9007199254740993');
  const second = await c.results.events(scan.id,{after_sequence: first.next_after_sequence,limit: 1}); assert.ok(BigInt(second.items[0].sequence) > BigInt(first.items[0].sequence));
});
test('checksum migration thay đổi phải dừng, không tự sửa schema',async () => {
  const c = await setup(); const directory = await mkdtemp(join(tmpdir(),'osint-migration-'));
  try {
    const original = await readFile(new URL('../../infrastructure/migrations/001-initial.sql',import.meta.url),'utf8');
    await writeFile(join(directory,'001-initial.sql'),original+'\n-- Nội dung kiểm thử checksum.\n');
    await assert.rejects(() => migrate(c.db,pathToFileURL(directory+'/')),{code: 'MIGRATION_MISMATCH'});
    assert.equal((await c.projects.get(c.project.id)).id,c.project.id);
  } finally {await rm(directory,{recursive: true,force: true});}
});
test('claim rollback không cấp owner hoặc phát SCAN_STARTED',async () => {
  const c = await setup(); const scan = (await c.scans.admit(c.admission())).scan; const lease = await acquire(c.db);
  await c.db.transaction(client => client.query(`CREATE FUNCTION reject_running() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN IF NEW.status='running' THEN RAISE EXCEPTION 'Lỗi fixture'; END IF; RETURN NEW; END $$;
    CREATE TRIGGER reject_claim BEFORE UPDATE ON scans FOR EACH ROW EXECUTE FUNCTION reject_running()`));
  await assert.rejects(() => c.scans.claimNext(lease));
  assert.equal((await c.scans.get(scan.id)).status,'queued'); assert.equal((await c.results.events(scan.id)).items.length,1);
});
test('claim/cancel đồng thời kết thúc queued hoặc cancelling, không tạo hai active',async () => {
  const c = await setup(); const scan = (await c.scans.admit(c.admission())).scan; const lease = await acquire(c.db);
  const [claim] = await Promise.all([c.scans.claimNext(lease),c.scans.requestCancel(scan.id)]);
  const state = await c.scans.get(scan.id);
  assert.ok(['cancelled','cancelling'].includes(state.status));
  if (claim) assert.equal((await c.scans.finalize(claim.owner,{},null)).status,'cancelled');
  else assert.equal(state.status,'cancelled');
});
test('mất connection giữ lease thì rollback và recovery giữ nguồn đã succeeded',async () => {
  const c = await setup(); const {scan,owner,lease} = await running(c);
  await c.scans.startStep(owner,'collect-alpha'); await c.scans.finishStep(owner,completion('collect-alpha'));
  await c.scans.startStep(owner,'collect-beta');
  const pid = await lease.run(async client => (await client.query('SELECT pg_backend_pid() AS pid')).rows[0].pid);
  let markUpdated; const updated = new Promise(resolve => {markUpdated = resolve;});
  const pending = c.db.workerTransaction(lease,async client => {
    await client.query("UPDATE scans SET phase='uncommitted' WHERE id=$1",[scan.id]); markUpdated(); await client.query('SELECT pg_sleep(10)');
  });
  const rejected = assert.rejects(pending); await updated;
  await c.db.transaction(client => client.query('SELECT pg_terminate_backend($1)',[pid]));
  await rejected; assert.equal((await c.scans.get(scan.id)).phase,'collect-beta');
  await assert.rejects(() => c.scans.heartbeat(owner)); await lease.close();
  const fresh = await acquire(c.db); const recovered = await c.scans.recover(fresh);
  assert.equal(recovered.length,1); assert.equal(recovered[0].status,'partial');
  assert.equal(recovered[0].steps.find(step => step.step_id === 'collect-alpha').status,'succeeded');
  assert.equal(recovered[0].steps.find(step => step.step_id === 'collect-beta').reason_code,'WORKER_INTERRUPTED');
  assert.equal((await c.scans.get(scan.id)).id,scan.id);
  await assert.rejects(() => c.scans.startStep({...owner,session_id: fresh.session_id},'collect-beta'),{code: 'OWNER_MISMATCH'});
  const history = await c.results.events(scan.id,{code: 'WORKER_INTERRUPTED'}); assert.equal(history.items.length,1);
});
test('composite FK chặn artifact/source trỏ sang scan khác',async () => {
  const c = await setup(); const {scan,owner} = await running(c); const a = await raw(c,owner);
  await c.results.project({owner,envelope: hostnameEnvelope(scan,[a.ref])});
  const other = (await c.scans.admit(c.admission())).scan; const asset = (await c.results.listAssets(scan.id)).items[0];
  const otherRun = other.steps.find(step => step.tool_run_id !== null).tool_run_id;
  await assert.rejects(() => c.db.transaction(client => client.query(`INSERT INTO asset_sources(id,scan_id,asset_id,tool_run_id,evidence_refs,observed_at)
    VALUES ($1,$2,$3,$4,$5,now())`,[randomUUID(),other.id,asset.id,otherRun,JSON.stringify([{raw_result_id: a.ref.artifact_id}])])),{code: '23503'});
  await assert.rejects(() => c.db.transaction(client => client.query(`INSERT INTO raw_results(id,scan_id,tool_run_id,producer_step_id,artifact_class,kind,relative_path,byte_size,sha256,scope_fingerprint,captured_at,complete,truncated)
    VALUES ($1,$2,$3,'collect-alpha','raw','stdout',$4,0,$5,$6,now(),true,false)`,[randomUUID(),other.id,a.ref.tool_run_id,`artifacts/${randomUUID()}`,'a'.repeat(64),other.plan.scope_fingerprint])),{code: '23503'});
});
async function reportInput(c,scan) {
  const id = randomUUID(); const model = structuredClone(httpModel); const {root_domain,...scope} = scan.scope;
  const runs = await c.db.transaction(async client => (await client.query('SELECT * FROM tool_runs WHERE scan_id=$1 ORDER BY step_id',[scan.id])).rows);
  model.report_id = id; model.report_kind = 'diagnostic'; model.assets = [];
  model.scan = {...model.scan,id: scan.id,project_id: scan.project_id,project_name: scan.config.project_name,root_domain,status: scan.status,scope_snapshot: scope,
    scope_version: scan.config.scope_version,roe_reference: scan.config.roe_reference,plan_hash: scan.plan.plan_hash,created_at: scan.created_at,started_at: scan.started_at,finished_at: scan.finished_at,
    collection_tool_ids: runs.filter(run => run.role === 'collection').map(run => run.tool_id),
    tool_runs: runs.map(run => ({id: run.id,step_id: run.step_id,tool_id: run.tool_id,status: run.status,plugin_version: run.plugin_version,
      duration_ms: null,execution_duration_ms: null,distinct: 0,error_code: run.error_code,complete: false,rejected: {}})),
    steps: scan.steps.map(step => ({...step,started_at: null,finished_at: null,duration_ms: null})),progress: {total_steps: scan.steps.length,terminal_steps: scan.steps.length},
    final_event_sequence: scan.final_event_sequence,result_version: scan.result_version,provisional: false,report_capability: {can_export: true,report_kind: 'diagnostic',reason_code: null},
    summary: {observed_assets_total: 0,comparable_union: 0,dns_checked: 0,http_responded: 0,source_complete: false,coverage: {
      dns: {status: 'not_requested',eligible: 0,checked: 0,blocked: 0,positive: null,reason_code: null},http: {status: 'not_requested',eligible: 0,checked: 0,blocked: 0,positive: null,reason_code: null}}}};
  model.comparison = {...model.comparison,source_complete: false,observed_assets_total: 0,comparable_union: 0,per_collector: [],pairwise: [],
    runtime: {runs: [],timing: {queue_wait_ms: null,scan_duration_ms: null,end_to_end_ms: null,timing_reason_code: 'NOT_MEASURED'}}};
  return {id,scan_id: scan.id,idempotency_key: randomUUID(),payload_hash: hash({scan_id: scan.id}),result_version: scan.result_version,metric_schema_version: '1.0',
    report_kind: 'diagnostic',metadata_snapshot: model,snapshot_sha256: hash(model),html_path: `reports/${id}/report.html`,json_path: `reports/${id}/report.json`,
    html_sha256: 'b'.repeat(64),json_sha256: 'c'.repeat(64),html_size: 1,json_size: 1};
}
test('report publication/replay bất biến, không sửa report sau project đổi',async () => {
  const c = await setup(); const scan = await c.scans.requestCancel((await c.scans.admit(c.admission())).scan.id);
  const reports = new PostgresReportRepository(c.db); const input = await reportInput(c,scan);
  const [a,b] = await Promise.all([reports.publish(input),reports.publish(input)]); assert.equal(a.id,b.id); assert.equal((await reports.list(scan.id)).length,1);
  await c.projects.patch(c.project.id,{expected_scope_version: 1,name: 'Tên sau khi xuất'});
  assert.equal((await reports.list(scan.id))[0].snapshot_sha256,input.snapshot_sha256);
  await assert.rejects(() => reports.publish({...input,payload_hash: hash('different')}),{code: 'IDEMPOTENCY_CONFLICT'});
  await assert.rejects(() => c.db.transaction(client => client.query('UPDATE reports SET snapshot_sha256=$2 WHERE id=$1',[input.id,'d'.repeat(64)])),{code: '23514'});
});
test('DB restart giữ UUID/hash/source/event/report; DB down không giả queue rỗng',async () => {
  const c = await setup(); const {scan,owner} = await running(c); const a = await raw(c,owner);
  await c.results.project({owner,envelope: hostnameEnvelope(scan,[a.ref])}); const final = await finishAll(c,owner);
  const schema = c.db.schema; const snapshot = await c.results.evidence(scan.id); const events = await c.results.events(scan.id);
  const diagnostic = await c.scans.requestCancel((await c.scans.admit(c.admission())).scan.id);
  const publication = await reportInput(c,diagnostic); await new PostgresReportRepository(c.db).publish(publication);
  const reports = await new PostgresReportRepository(c.db).list(diagnostic.id);
  for (const db of databases) await db.close();
  const fresh = new PostgresDatabase(environment.config,schema); databases.push(fresh);
  await environment.restart(async () => {await assert.rejects(() => new PostgresQueueQuery(fresh).get(),{code: 'DB_UNAVAILABLE'});});
  await migrate(fresh); assert.deepEqual(await new PostgresScanRepository(fresh).get(scan.id),final);
  const results = new PostgresResultRepository(fresh);
  assert.deepEqual(await results.evidence(scan.id),snapshot); assert.equal((await results.sources(scan.id)).length,1);
  assert.deepEqual((await results.events(scan.id)).items,events.items);
  assert.deepEqual(await new PostgresReportRepository(fresh).list(diagnostic.id),reports);
});
test('cancel/finalize chạy đồng thời chỉ công bố một trạng thái cuối và một cursor',async () => {
  const c = await setup(); const {scan,owner} = await running(c);
  for (const step of scan.steps) {await c.scans.startStep(owner,step.step_id); await c.scans.finishStep(owner,completion(step.step_id));}
  await Promise.all([c.scans.finalize(owner,{},0),c.scans.requestCancel(scan.id)]);
  const final = await c.scans.get(scan.id); assert.ok(['completed','cancelled'].includes(final.status));
  const events = await c.results.events(scan.id,{code: 'SCAN_FINALIZED'}); assert.equal(events.items.length,1); assert.equal(events.items[0].sequence,final.final_event_sequence);
});
test('Worker ghi Scope revoke sau PATCH, cùng transaction với cancelling',async () => {
  const c = await setup(); const {scan,owner} = await running(c);
  await c.projects.patch(c.project.id,{expected_scope_version: 1,scope: {...c.project.scope,excluded_hostnames: ['dev.example.test']},confirmed_by: 'operator'});
  await c.scans.recordScopeRevocation(owner); await c.scans.recordScopeRevocation(owner);
  assert.equal((await c.scans.get(scan.id)).status,'cancelling');
  const events = await c.results.events(scan.id,{code: 'SCOPE_REVOKED'}); assert.equal(events.items.length,1); assert.deepEqual(events.items[0].data,{old_scope_version: 1,new_scope_version: 2});
});
test('preflight/parser event và counter rollback nếu không hợp lệ',async () => {
  const c = await setup(); const {scan,owner} = await running(c);
  await c.scans.finishStep(owner,completion('collect-alpha','failed','TOOL_NOT_READY'));
  assert.equal((await c.results.events(scan.id,{code: 'PREFLIGHT_FAILED'})).items.length,1);
  await c.scans.startStep(owner,'collect-beta');
  await assert.rejects(() => c.scans.finishStep(owner,{...completion('collect-beta'),counters: {distinct: -1}}),{code: 'VALIDATION_ERROR'});
  assert.equal((await c.scans.get(scan.id)).steps.find(step => step.step_id === 'collect-beta').status,'running');
  await c.scans.finishStep(owner,{...completion('collect-beta'),counters: {accepted: 2,distinct: 1,rejected: {OUT_OF_SCOPE: 1},complete: true}});
  assert.deepEqual((await c.results.events(scan.id,{code: 'PARSE_SUMMARY'})).items[0].data,{accepted: 2,distinct: 1,rejected: 1});
});
test('DNS/HTTP observation lưu IP/status và không tăng collection source',async () => {
  const c = await setup();
  const project = await c.projects.patch(c.project.id,{expected_scope_version: 1,scope: {...c.project.scope,permitted_actions: ['passive_collection','dns_resolution','http_probe']},confirmed_by: 'operator'});
  const base = c.runtime.registry.plugins[0];
  const registry = {...c.runtime.registry,plugins: [...c.runtime.registry.plugins,
    {...base,manifest: {...base.manifest,id: 'dns-fixture',role: 'enrichment',input_contract: 'hostname_set/v1',output_contract: 'dns_observation/v1',required_actions: ['dns_resolution']}},
    {...base,manifest: {...base.manifest,id: 'http-fixture',role: 'enrichment',input_contract: 'dns_observation/v1',output_contract: 'http_observation/v1',required_actions: ['http_probe']}}]};
  const input = c.admission({expected_scope_version: project.scope_version,prepare: current => ({config: {},plan: c.runtime.compiler.compile({...c.runtime.request,scope: current.scope,
    enrichment: {dns: true,http: true},template: {...c.runtime.request.template,steps: [...c.runtime.request.template.steps,
      {id: 'dns-step',plugin_id: 'dns-fixture',input_from: 'merge-hostnames'},{id: 'http-step',plugin_id: 'http-fixture',input_from: 'dns-step'}]}},registry)})});
  const scan = (await c.scans.admit(input)).scan; const lease = await acquire(c.db); const {owner} = await c.scans.claimNext(lease);
  const collected = await raw(c,owner); await c.results.project({owner,envelope: hostnameEnvelope(scan,[collected.ref])});
  const dns = await raw(c,owner,'dns-step'); const web = await raw(c,owner,'http-step');
  const envelope = (contract,record) => ({contract_id: contract,schema_version: '1.0',scan_id: scan.id,scope_fingerprint: scan.plan.scope_fingerprint,records: [record]});
  const refs = ref => [{raw_result_id: ref.artifact_id,tool_run_id: ref.tool_run_id,record_index: 0}];
  const dnsData = envelope('dns_observation/v1',{query_name: 'api.example.test',record_type: 'A',outcome: 'resolved',values: ['192.0.2.10'],queried_at: '2026-12-12T08:00:00Z',resolver_id: 'fixture',data_quality: 'complete',evidence_refs: refs(dns.ref)});
  const httpData = envelope('http_observation/v1',{url: 'https://api.example.test',connected_ip: '192.0.2.10',outcome: 'responded',status_code: 403,title: null,technologies: [],redirect_location: null,observed_at: '2026-12-12T08:00:00Z',data_quality: 'complete',evidence_refs: refs(web.ref)});
  await c.results.project({owner,envelope: dnsData}); await c.results.project({owner,envelope: dnsData});
  await c.results.project({owner,envelope: httpData}); await c.results.project({owner,envelope: httpData});
  await assert.rejects(() => c.results.project({owner,envelope: {...dnsData,records: [{...dnsData.records[0],evidence_refs: refs(web.ref)}]}}),{code: 'INVALID_SOURCE'});
  const result = await c.results.listAssets(scan.id,{ip: '192.0.2.10',http_status_code: 403});
  assert.equal(result.total,1); assert.equal(result.items[0].dns_observations.length,1); assert.equal(result.items[0].http_observations.length,1);
  assert.equal((await c.results.sources(scan.id)).length,1);
});
