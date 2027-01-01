import assert from 'node:assert/strict';
import test from 'node:test';
import {randomUUID} from 'node:crypto';
import {ContractValidator} from '../contracts/dist/index.js';
import {BoundInputReader, MemoryEvidenceStore} from '../infrastructure/dist/index.js';

const validator = new ContractValidator();
const signal = () => new AbortController().signal;
const owner = (scanId = randomUUID()) => ({scan_id: scanId, producer_step_id: 'collect-test', tool_run_id: randomUUID(),
  artifact_class: 'raw', contract_id: null, schema_version: null, scope_fingerprint: 'b'.repeat(64)});
async function seed(store, scanId = randomUUID()) {
  const scope = 'b'.repeat(64);
  return store.writeRecords({scan_id: scanId, producer_step_id: 'seed', tool_run_id: null,
    artifact_class: 'derived', contract_id: 'domain_seed/v1', schema_version: '1.0', scope_fingerprint: scope},
  {contract_id: 'domain_seed/v1', schema_version: '1.0', scan_id: scanId, scope_fingerprint: scope, records: [{root_domain: 'example.test'}]},
  {complete: true, truncated: false, record_count: 1});
}
async function collect(iterator) { const rows = []; for await (const row of iterator) rows.push(row); return rows; }

test('sink giữ byte/hash bất biến, finalize idempotent và không ghi sau đóng', async () => {
  const store = new MemoryEvidenceStore(validator);
  const sink = await store.createSink(owner());
  const bytes = new TextEncoder().encode('raw fixture\n');
  await sink.append(bytes); bytes.fill(0);
  const ref = await sink.finalize({complete: true, truncated: false, record_count: null});
  assert.equal(new TextDecoder().decode(store.readBytes(ref)), 'raw fixture\n');
  assert.deepEqual(await sink.finalize({complete: true, truncated: false, record_count: null}), ref);
  await assert.rejects(sink.append(new Uint8Array([1])), {code: 'SINK_CLOSED'});
});
test('byte cap chặn append nhưng vẫn finalize phần đã có với cờ truncated', async () => {
  const store = new MemoryEvidenceStore(validator, () => '2026-12-06T08:00:00Z', new Map(), 4);
  const sink = await store.createSink(owner());
  await sink.append(new Uint8Array([1, 2, 3]));
  await assert.rejects(sink.append(new Uint8Array([4, 5])), {code: 'RAW_LIMIT_REACHED'});
  const ref = await sink.finalize({complete: false, truncated: true, record_count: null});
  assert.equal(ref.truncated, true);
  assert.equal(store.readBytes(ref).byteLength, 3);
});
test('hash mismatch được phát hiện trước parser, không sửa hash để làm khớp', async () => {
  const backend = new Map();
  const store = new MemoryEvidenceStore(validator, () => '2026-12-06T08:00:00Z', backend);
  const sink = await store.createSink(owner());
  await sink.append(new Uint8Array([1, 2, 3]));
  const ref = await sink.finalize({complete: true, truncated: false, record_count: null});
  backend.get(ref.artifact_id).bytes[0] = 9;
  await assert.rejects(store.openVerified(ref), {code: 'EVIDENCE_HASH_MISMATCH'});
  assert.equal(backend.get(ref.artifact_id).ref.sha256, ref.sha256);
});
test('InputReader chỉ đọc ref được cấp cùng scan và Scope fingerprint', async () => {
  const store = new MemoryEvidenceStore(validator);
  const ref = await seed(store);
  const another = await seed(store, ref.scan_id);
  const reader = new BoundInputReader(store, ref.scan_id, ref.scope_fingerprint, [ref], validator);
  assert.deepEqual(await collect(reader.read(ref, signal())), [{root_domain: 'example.test'}]);
  await assert.rejects(collect(reader.read(another, signal())), {code: 'INPUT_REF_NOT_GRANTED'});
  await assert.rejects(collect(reader.read({...ref, contract_id: 'hostname_set/v1'}, signal())), {code: 'INPUT_REF_NOT_GRANTED'});
  for (const badReader of [new BoundInputReader(store, randomUUID(), ref.scope_fingerprint, [ref], validator),
    new BoundInputReader(store, ref.scan_id, 'a'.repeat(64), [ref], validator)]) {
    await assert.rejects(collect(badReader.read(ref, signal())), {code: 'INPUT_REF_NOT_GRANTED'});
  }
});
test('EvidenceRef không được gắn raw khác run hoặc scan', async () => {
  const store = new MemoryEvidenceStore(validator);
  const sink = await store.createSink(owner());
  const ref = await sink.finalize({complete: true, truncated: false, record_count: null});
  const evidence = {raw_result_id: ref.artifact_id, tool_run_id: ref.tool_run_id, record_index: 0};
  await store.verifyEvidence(evidence, ref.scan_id);
  await assert.rejects(store.verifyEvidence({...evidence, tool_run_id: randomUUID()}, ref.scan_id), {code: 'EVIDENCE_SCOPE_MISMATCH'});
  await assert.rejects(store.verifyEvidence(evidence, randomUUID()), {code: 'EVIDENCE_SCOPE_MISMATCH'});
});
