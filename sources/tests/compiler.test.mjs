import assert from 'node:assert/strict';
import test from 'node:test';
import {createFixtureRuntime} from '../worker/dist/index.js';
import {canonicalHostname, canonicalScope, hashCanonical, isWithinScope} from '../orchestrator/dist/index.js';

test('hash JCS không phụ thuộc thứ tự key, số dùng cùng cách biểu diễn', () => {
  assert.equal(hashCanonical({z: [1, 2], a: 1e-7}), hashCanonical({a: 0.0000001, z: [1, 2]}));
  assert.notEqual(hashCanonical([1, 2]), hashCanonical([2, 1]));
});
test('Scope chuẩn hóa hostname nhưng không nhận URL/IP/wildcard/IDN sai', () => {
  assert.equal(canonicalHostname(' API.Example.Test. '), 'api.example.test');
  for (const value of ['https://example.test', '127.0.0.1', '*.example.test', 'a..test', `${'a'.repeat(64)}.test`, 'xn--.test', 'tiếngviệt.test', 'a.test;whoami']) {
    assert.throws(() => canonicalHostname(value));
  }
});
test('Scope xét ranh giới label, loại trừ và cờ subdomain', () => {
  const {scope} = createFixtureRuntime();
  assert.equal(isWithinScope('badexample.test', scope), false);
  assert.equal(isWithinScope('example.test', scope), true);
  assert.equal(isWithinScope('api.example.test', {...scope, excluded_hostnames: ['api.example.test']}), false);
  assert.equal(isWithinScope('api.example.test', {...scope, include_subdomains: false}), false);
  assert.throws(() => canonicalScope({...scope, permitted_private_cidrs: ['10.0.0.0/33']}), {code: 'INVALID_SCOPE'});
});
test('plan có topo ổn định, hash ổn định và snapshot bất biến', () => {
  const {request, registry, compiler} = createFixtureRuntime();
  const mutable = structuredClone(request);
  const plan = compiler.compile(mutable, registry);
  assert.deepEqual(plan.steps.map(step => step.id), ['collect-alpha', 'collect-beta', 'merge-hostnames']);
  const reordered = structuredClone(request);
  reordered.collection_tool_ids.reverse(); reordered.template.steps.reverse();
  assert.equal(plan.plan_hash, compiler.compile(reordered, registry).plan_hash);
  mutable.template.version = '9.0.0';
  assert.equal(plan.pipeline_version, '1.0.0');
  assert.throws(() => plan.steps[0].parameters.inject = true, TypeError);
});
test('chọn một collector loại nhánh còn lại, kể cả khi Plugin đó đã gỡ', () => {
  const {request, registry, compiler} = createFixtureRuntime();
  const plan = compiler.compile({...request, collection_tool_ids: ['mock-alpha']}, {...registry, plugins: registry.plugins.slice(0, 1)});
  assert.deepEqual(plan.steps.map(step => step.id), ['collect-alpha', 'merge-hostnames']);
  assert.deepEqual(plan.steps[1].input_from, ['collect-alpha']);
});
for (const [label, change] of [
  ['step trùng', request => request.template.steps.push(request.template.steps[0])],
  ['step seed dành riêng', request => request.template.steps[0].id = 'seed'],
  ['reference thiếu', request => request.template.steps[0].input_from = 'missing'],
  ['self reference', request => request.template.steps[0].input_from = 'collect-alpha'],
  ['chu trình', request => { request.template.steps[0].input_from = 'collect-beta'; request.template.steps[1].input_from = 'collect-alpha'; }],
  ['collector trùng', request => request.collection_tool_ids.push('mock-alpha')],
  ['không có collector', request => request.collection_tool_ids = []],
  ['tool không có trong template', request => request.collection_tool_ids = ['missing']],
  ['HTTP thiếu DNS', request => request.enrichment.http = true],
]) {
  test(`compiler từ chối ${label}`, () => {
    const {request, registry, compiler} = createFixtureRuntime();
    const data = structuredClone(request); change(data);
    assert.throws(() => compiler.compile(data, registry), {code: 'INVALID_PIPELINE'});
  });
}
test('compiler kiểm tra action, contract và API major trước execution', () => {
  const {request, registry, compiler} = createFixtureRuntime();
  assert.throws(() => compiler.compile({...request, scope: {...request.scope, permitted_actions: []}}, registry), {code: 'ACTION_NOT_PERMITTED'});
  const incompatible = structuredClone(registry); incompatible.plugins[0].manifest.input_contract = 'hostname_set/v1';
  assert.throws(() => compiler.compile(request, incompatible), {code: 'PIPELINE_CONTRACT_MISMATCH'});
  const major = structuredClone(registry); major.plugins[0].manifest.plugin_api_version = '2';
  assert.throws(() => compiler.compile(request, major), {code: 'VALIDATION_ERROR'});
});
test('parameter được resolve default tường minh, không nhận secret/cờ tự do/tool ngoài plan', () => {
  const {request, registry, compiler} = createFixtureRuntime();
  assert.throws(() => compiler.compile({...request, tool_parameters: {'mock-alpha': {api_key: 'fixture-only'}}}, registry), {code: 'VALIDATION_ERROR'});
  assert.throws(() => compiler.compile({...request, tool_parameters: {missing: {}}}, registry), {code: 'VALIDATION_ERROR'});
  const configured = structuredClone(registry);
  configured.plugins[0].parameter_schema = {type: 'object', required: ['limit'], additionalProperties: false, properties: {limit: {type: 'integer', minimum: 1, maximum: 10}}};
  configured.plugins[0].defaults = {limit: 3};
  assert.equal(compiler.compile(request, configured).steps[0].parameters.limit, 3);
  const changed = compiler.compile({...request, tool_parameters: {'mock-alpha': {limit: 4}}}, configured);
  assert.equal(changed.steps[0].parameters.limit, 4);
  assert.notEqual(changed.plan_hash, compiler.compile(request, configured).plan_hash);
});
