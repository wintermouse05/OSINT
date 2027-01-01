import assert from 'node:assert/strict';
import test from 'node:test';
import {createFixtureRuntime} from '../worker/dist/index.js';
import {FixtureToolRunner} from '../infrastructure/dist/index.js';

test('hai format raw tạo union đúng, giữ mọi Provenance và metric 50%', async () => {
  const {result, comparison} = await createFixtureRuntime().run();
  assert.equal(result.status, 'completed');
  assert.deepEqual(result.merged.map(record => record.hostname), ['api.example.test', 'dev.example.test', 'mail.example.test', 'www.example.test']);
  assert.equal(result.merged.find(record => record.hostname === 'api.example.test').evidence_refs.length, 3);
  assert.equal(result.steps[0].rejected.WILDCARD_RECORD, 1);
  assert.equal(result.steps[0].rejected.OUT_OF_SCOPE, 1);
  assert.equal(comparison.comparable_union, 4);
  assert.deepEqual(comparison.per_collector.map(item => item.distinct.value), [3, 3]);
  assert.deepEqual(comparison.per_collector.map(item => item.unique_contribution.value), [1, 1]);
  assert.deepEqual(comparison.pairwise[0].overlap, {available: true, value: 50, numerator: 2, denominator: 4, reason: null});
});
test('collector timeout giữ kết quả nguồn tốt, nguồn lỗi là N/A', async () => {
  const {result, comparison} = await createFixtureRuntime({beta: {body: 'hostname\n', outcome: 'failed', error_code: 'RUN_TIMEOUT'}}).run();
  assert.equal(result.status, 'partial');
  assert.equal(result.merged.length, 3);
  assert.equal(result.steps[1].error_code, 'RUN_TIMEOUT');
  assert.equal(comparison.per_collector[1].distinct.value, null);
  assert.equal(comparison.per_collector[0].unique_contribution.available, false);
  assert.equal(comparison.pairwise[0].overlap.value, null);
});
test('parser lỗi sau record hợp lệ giữ asset partial nhưng không đưa nguồn lỗi vào union', async () => {
  const {result, comparison} = await createFixtureRuntime({alpha: {body: '{"name":"only-failed.example.test"}\ninvalid-json\n'}}).run();
  assert.equal(result.status, 'partial');
  assert.equal(result.steps[0].status, 'failed');
  assert.equal(result.steps[0].error_code, 'PARSE_ERROR');
  assert.equal(result.observed_assets.find(record => record.hostname === 'only-failed.example.test').data_quality, 'partial');
  assert.equal(result.merged.some(record => record.hostname === 'only-failed.example.test'), false);
  assert.equal(comparison.observed_assets_total, 4);
  assert.equal(comparison.comparable_union, 3);
});
test('cả hai nguồn lỗi khiến merge skipped và scan failed', async () => {
  const {result} = await createFixtureRuntime({alpha: {body: '', outcome: 'failed'}, beta: {body: 'hostname\n', outcome: 'failed'}}).run();
  assert.equal(result.status, 'failed');
  assert.equal(result.steps[2].error_code, 'NO_SUCCESSFUL_COLLECTOR');
  assert.equal(result.merged.length, 0);
});
test('rỗng hợp lệ là completed, overlap hợp rỗng là N/A', async () => {
  const {result, comparison} = await createFixtureRuntime({alpha: {body: ''}, beta: {body: 'hostname\n'}}).run();
  assert.equal(result.status, 'completed');
  assert.equal(comparison.comparable_union, 0);
  assert.equal(comparison.per_collector[0].distinct.value, 0);
  assert.equal(comparison.pairwise[0].overlap.reason, 'EMPTY_UNION');
});
test('giới hạn hostname tính toàn scan, đánh dấu truncated thay vì công bố complete', async () => {
  const {result, comparison} = await createFixtureRuntime({maxHosts: 2}).run();
  assert.equal(result.status, 'partial');
  assert.equal(result.observed_assets.length, 2);
  assert.equal(result.steps[0].truncated, true);
  assert.equal(result.steps[2].complete, false);
  assert.equal(comparison.per_collector[0].distinct.available, false);
});
test('đầu vào incomplete không trở thành metric hoàn chỉnh', async () => {
  const {result, comparison} = await createFixtureRuntime({beta: {body: 'hostname\nmail.example.test\n', complete: false}}).run();
  assert.equal(result.status, 'partial');
  assert.equal(result.merged.length, 4);
  assert.equal(result.steps[2].complete, false);
  assert.equal(comparison.comparable_union, 3);
  assert.equal(comparison.pairwise[0].overlap.available, false);
});
test('Scope hoặc plan bị đổi sau compile bị từ chối trước khi chạy Plugin', async () => {
  const runtime = createFixtureRuntime();
  const plan = runtime.compiler.compile(runtime.request, runtime.registry);
  await assert.rejects(runtime.executor.run(plan, {...runtime.scope, include_subdomains: false}, runtime.ports, new AbortController().signal), {code: 'PLAN_MISMATCH'});
  await assert.rejects(runtime.executor.run({...plan, plan_hash: 'a'.repeat(64)}, runtime.scope, runtime.ports, new AbortController().signal), {code: 'PLAN_MISMATCH'});
});
test('hủy trong collector thứ hai giữ nguồn đã xong và không chạy merge', async () => {
  const runtime = createFixtureRuntime();
  const controller = new AbortController();
  const createContext = runtime.ports.createContext;
  runtime.ports.createContext = (...args) => {
    const context = createContext(...args);
    const runner = context.runner;
    return {...context, runner: {async run(request, signal) {
      const result = await runner.run(request, signal);
      if (request.runtime_key === 'mock-beta-runtime') controller.abort();
      return result;
    }}};
  };
  const {result} = await runtime.run(controller.signal);
  assert.equal(result.status, 'cancelled');
  assert.equal(result.steps[0].status, 'succeeded');
  assert.equal(result.steps[1].status, 'cancelled');
  assert.equal(result.steps[2].status, 'cancelled');
  assert.equal(result.observed_assets.length, 3);
});

test('thêm collector cùng contract chỉ đổi factory/registry/template, Core giữ nguyên', async () => {
  const runtime = createFixtureRuntime();
  const gamma = {...runtime.registry.plugins[0], manifest: {...runtime.registry.plugins[0].manifest,
    id: 'mock-gamma', display_name: 'Mock Gamma', runtime_key: 'mock-gamma-runtime', parameter_schema_id: 'mock-gamma-options/v1'}};
  const registry = {...runtime.registry, revision: 'fixture-registry/v2', plugins: [...runtime.registry.plugins, gamma]};
  const request = structuredClone(runtime.request);
  request.collection_tool_ids.push('mock-gamma');
  request.template.steps.push({id: 'collect-gamma', plugin_id: 'mock-gamma', input_from: 'seed'});
  request.template.steps.find(step => 'operation' in step).input_from.push('collect-gamma');
  const originalResolve = runtime.ports.resolvePlugin;
  runtime.ports.resolvePlugin = (id, version) => id !== 'mock-gamma' ? originalResolve(id, version) : {
    descriptor: gamma.manifest,
    async preflight() { return {ready: true, reason_code: null, binary_version: null, capabilities: ['fixture'], checked_at: new Date().toISOString()}; },
    async execute(context) {
      for await (const seed of context.inputReader.read(context.inputs[0], context.signal)) {
        return context.runner.run({runtime_key: gamma.manifest.runtime_key, target: seed.root_domain, inputs: context.inputs, options: {}}, context.signal);
      }
      throw new Error('Domain seed rỗng.');
    },
    async *normalize(context) {
      const raw = context.artifacts[0];
      const metadata = await context.reader.metadata(raw);
      for await (const line of context.reader.readLines(raw, context.signal)) {
        yield {hostname: line.text, observed_at: metadata.captured_at, data_quality: 'complete',
          evidence_refs: [{raw_result_id: raw.artifact_id, tool_run_id: raw.tool_run_id, record_index: 0, line_number: line.line_number}]};
      }
    },
  };
  const originalContext = runtime.ports.createContext;
  runtime.ports.createContext = (...args) => {
    const context = originalContext(...args);
    if (args[1].plugin_id !== 'mock-gamma') return context;
    return {...context, runner: new FixtureToolRunner(new Map([[gamma.manifest.runtime_key, {body: 'gamma.example.test\n'}]]),
      context.rawSink, gamma.manifest.runtime_key, runtime.scope.root_domain)};
  };
  const result = await runtime.executor.run(runtime.compiler.compile(request, registry), runtime.scope, runtime.ports, new AbortController().signal);
  assert.equal(result.status, 'completed');
  assert.equal(result.merged.length, 5);
  assert.equal(result.merged.some(record => record.hostname === 'gamma.example.test'), true);
});
