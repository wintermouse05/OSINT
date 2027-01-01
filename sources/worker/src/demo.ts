import {createFixtureRuntime} from './index.js';

const {plan, result, comparison} = await createFixtureRuntime().run();
process.stdout.write(JSON.stringify({
  mode: 'fixture', status: result.status, plan_hash: plan.plan_hash,
  steps: result.steps.map(step => ({id: step.step_id, status: step.status, distinct: step.records.length,
    complete: step.complete, error_code: step.error_code, rejected: step.rejected})),
  assets: result.merged.map(record => ({hostname: record.hostname, evidence_count: record.evidence_refs.length})),
  comparison,
}, null, 2) + '\n');
