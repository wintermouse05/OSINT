import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {HttpContractValidator, dashboardSchema, projectParameterSchema, resolvePublicParameters, resolveScanAdmission, scanSubmissionPayload} from '../contracts/dist/http/index.js';
import * as fixture from './fixtures/http.mjs';

const validator = new HttpContractValidator();
for (const [name, payload] of Object.entries(fixture.valid)) test(`HTTP v1.1 round-trip ${name}`, () => {
  const wire = JSON.parse(JSON.stringify(payload)); validator.assert(name, wire); assert.deepEqual(wire, payload);
});
const invalid = [
  ['coverage', value => {value.positive = 6;}, 'positive lớn hơn checked'],
  ['coverage', value => {value.checked = 0;}, '0 checked không có phép đo dương'],
  ['coverage', value => {value.blocked = 1;}, 'checked cộng blocked vượt eligible'],
  ['coverage', value => {value.positive = null;}, 'đã đo phải có positive'],
  ['coverage', value => {value.status = 'not_requested';}, 'chưa yêu cầu không có phép đo'],
  ['scan', value => {value.view_schema_version = '1.0';}, 'version view sai'],
  ['scan', value => {value.raw_body = 'FAKE_TOKEN';}, 'field raw ngoài allowlist'],
  ['scan', value => {value.progress.terminal_steps = 1;}, 'progress sai'],
  ['scan', value => {value.steps[0].status = 'failed';}, 'step khác run'],
  ['scan', value => {value.steps.push(value.steps[0]);}, 'step ID trùng'],
  ['scan', value => {value.final_event_sequence = 9007199254740992;}, 'cursor dạng number'],
  ['scan', value => {value.final_event_sequence = '9223372036854775808';}, 'cursor vượt bigint PostgreSQL'],
  ['scan', value => {value.final_event_sequence = null;}, 'terminal thiếu cursor'],
  ['scan', value => {value.created_at = '2026-12-12T08:00:00+00:00';}, 'timestamp phải UTC Z'],
  ['scan', value => {value.report_capability.report_kind = 'diagnostic';}, 'report kind sai tập asset'],
  ['runtime', value => {value.runs[0].status = 'failed';}, 'failed không completed'],
  ['runtime', value => {value.runs[0].execution_duration_ms = 1;}, 'execution vượt elapsed run'],
  ['runtime', value => {value.timing.end_to_end_ms = 1;}, 'tổng thời lượng sai'],
  ['runtime', value => {value.runs[0].duration_ms = -1;}, 'duration âm'],
  ['events', value => {value.items[0].data.raw = 'FAKE_TOKEN';}, 'event data không có raw'],
  ['events', value => {value.items[0].data.accepted = 1;}, 'data theo allowlist từng code'],
  ['events', value => {value.next_after_sequence = null;}, 'cursor không phải item cuối'],
  ['events', value => {value.items.push(value.items[0]);}, 'sequence lặp'],
  ['event', value => {value.event_class = 'verification';}, 'event class không khớp code'],
  ['evidence-item', value => {value.relative_path = '../secret';}, 'không xuất path'],
  ['evidence-item', value => {value.complete = true;}, 'truncated không complete'],
  ['evidence-item', value => {value.verification_checked_at = null;}, 'verified thiếu checked_at'],
  ['queue', value => {value.active_count = 2;}, 'chỉ một active'],
  ['queue', value => {value.queued_count = 11;}, 'tối đa 10 queued'],
  ['queue', value => {value.total = 0;}, 'total không khớp count'],
  ['health', value => {value.components.db.status = 'unavailable';}, 'health ready khi DB unavailable'],
  ['tool', value => {value.parameter_schema.properties.token = {type: 'string', maxLength: 32};}, 'secret không xuất public schema'],
  ['tool', value => {value.parameter_schema.properties.label = {type: 'array'};}, 'widget chưa hỗ trợ'],
  ['create-scan', value => {value.tool_parameters[fixture.tool.id] = {label: {shell: 'id'}};}, 'không nhận object lồng trong tham số'],
  ['report-metadata', value => {value.files.html.url = 'file:///tmp/secret';}, 'không tải bằng path'],
  ['report-wrapper', value => {value.model.assets = [];}, 'không cắt asset trong report'],
  ['report-wrapper', value => {value.model.report_kind = 'diagnostic';}, 'report model giữ kind đúng snapshot'],
  ['report-metadata', value => {value.files.html.url = value.files.json.url;}, 'download URL đúng format'],
  ['health', value => {value.components.worker.age_ms = 20_000;}, 'heartbeat stale không ready'],
];
for (const [name, edit, label] of invalid) test(`HTTP từ chối ${label}`, () => {
  const value = structuredClone(fixture.valid[name]); edit(value); assert.throws(() => validator.assert(name, value), {code: 'VALIDATION_ERROR'});
});
test('schema máy đọc được khớp module HTTP và không đổi bốn schema Core', () => {
  assert.deepEqual(JSON.parse(readFileSync(new URL('../contracts/http-schemas/dashboard.schema.json', import.meta.url), 'utf8')), dashboardSchema);
  assert.deepEqual(JSON.parse(readFileSync(new URL('../contracts/http-schemas/fixtures.json', import.meta.url), 'utf8')), fixture.valid);
});
test('tham số resolve default sau public-key validation, không mutate input', () => {
  const projection = projectParameterSchema('options/v1', fixture.publicSchema, fixture.defaults);
  const input = {enabled: true, limit: 20}; const before = structuredClone(input);
  assert.deepEqual(resolvePublicParameters(projection, input), {...fixture.defaults, ...input}); assert.deepEqual(input, before);
  for (const bad of [{api_key: 'FAKE_KEY'}, {limit: '20'}, {limit: 101}, {label: 'x'.repeat(33)}, JSON.parse('{"__proto__": {"polluted":true}}')]) {
    assert.throws(() => resolvePublicParameters(projection, bad), {code: 'VALIDATION_ERROR'});
  }
  assert.equal({}.polluted, undefined);
  const omitted = {...fixture.request}; delete omitted.tool_parameters;
  validator.assert('create-scan', omitted);
  assert.equal(scanSubmissionPayload(fixture.uuid(2), omitted), scanSubmissionPayload(fixture.uuid(2), fixture.request));
});
test('schema secret/nested/unsupported được ẩn toàn bộ và disable', () => {
  for (const field of [{type: 'string', writeOnly: true}, {type: 'object'}, {type: 'array'}, {type: 'string', format: 'password'}]) {
    const result = projectParameterSchema('private/v1', {type: 'object', additionalProperties: false, properties: {credential: field}}, {});
    assert.equal(result.parameter_form.status, 'unsupported'); assert.equal(result.parameter_schema, null); assert.deepEqual(result.parameter_defaults, {});
  }
});
test('replay đã commit không load registry/readiness; giữ payload/key của scan cũ', async () => {
  const payload = scanSubmissionPayload(fixture.uuid(2), fixture.request);
  const ports = {findReplay: async () => ({scan_id: fixture.scan.id, payload}), loadTools: async () => {throw new Error('Không được đọc registry khi replay');}};
  assert.deepEqual(await resolveScanAdmission(fixture.uuid(2), fixture.request, ports), {kind: 'replay', scan_id: fixture.scan.id});
  await assert.rejects(() => resolveScanAdmission(fixture.uuid(2), {...fixture.request, expected_scope_version: 2}, ports), {code: 'IDEMPOTENCY_CONFLICT'});
});
test('collector thứ ba cùng contract dùng schema/default và không rẽ nhánh theo tool ID', async () => {
  const third = {...structuredClone(fixture.tool), id: 'third-collector'};
  const request = {...structuredClone(fixture.request), collection_tool_ids: [third.id], tool_parameters: {[third.id]: {limit: 2}}};
  const result = await resolveScanAdmission(fixture.uuid(2), request, {findReplay: async () => null, loadTools: async () => [third]});
  assert.deepEqual(result.parameters[third.id], {...fixture.defaults, limit: 2});
  await assert.rejects(() => resolveScanAdmission(fixture.uuid(2), request, {findReplay: async () => null, loadTools: async () => [{...third, ready: false}]}), {code: 'TOOL_NOT_READY'});
});
