import {mkdirSync, writeFileSync} from 'node:fs';
import {createFixtureRuntime} from './index.js';
import {compareCollectors} from '@osint/core';

const profiles: Record<string, unknown> = {};
for (const profile of ['both', 'alpha', 'beta', 'partial', 'failed'] as const) {
  const runtime = createFixtureRuntime(profile === 'partial' ? {beta: {body: 'hostname\n', outcome: 'failed', error_code: 'RUN_TIMEOUT'}}
    : profile === 'failed' ? {alpha: {body: '', outcome: 'failed'}, beta: {body: 'hostname\n', outcome: 'failed'}} : {});
  const request = {...runtime.request, collection_tool_ids: profile === 'alpha' ? ['mock-alpha'] : profile === 'beta' ? ['mock-beta'] : ['mock-alpha', 'mock-beta']};
  const plan = runtime.compiler.compile(request, runtime.registry);
  const result = await runtime.executor.run(plan, request.scope, runtime.ports, new AbortController().signal);
  const names = ['api.example.test', 'dev.example.test', 'mail.example.test', 'www.example.test'];
  const variants: Record<string, unknown> = {};
  for (let mask = 0; mask < 16; mask++) {
    const keep = new Set(names.filter((_, index) => (mask & (1 << index)) !== 0));
    const steps = result.steps.map(step => ({...step, records: step.records.filter(record => keep.has(record.hostname))}));
    variants[String(mask)] = {comparison: compareCollectors(steps), distinct: Object.fromEntries(steps.map(step => [step.step_id, step.records.length]))};
  }
  profiles[profile] = {
    plan_hash: plan.plan_hash, status: result.status,
    assets: result.observed_assets,
    comparison: compareCollectors(result.steps), variants,
    runs: result.steps.filter(step => step.role === 'collection').map(step => {
      const compiled = plan.steps.find(item => item.id === step.step_id);
      if (!compiled || compiled.kind !== 'plugin') throw new Error('Thiếu metadata Plugin trong plan.');
      return {
      step_id: step.step_id, tool_id: compiled.plugin_id,
      source_run_id: step.artifacts.find(artifact => artifact.artifact_class === 'raw')?.tool_run_id ?? null,
      status: step.status, complete: step.complete, error_code: step.error_code,
      distinct: step.records.length, rejected: step.rejected, duration_ms: null,
    }; }),
  };
}
const target = new URL('../../frontend/src/data/', import.meta.url);
mkdirSync(target, {recursive: true});
writeFileSync(new URL('core-fixtures.json', target), JSON.stringify({source: 'Core collection executor · dữ liệu giả lập', profiles}, null, 2) + '\n');
process.stdout.write('Đã xuất fixture giao diện từ Core.\n');
