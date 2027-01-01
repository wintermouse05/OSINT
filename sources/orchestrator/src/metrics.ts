import type {StepResult} from './executor.js';

export interface Metric {
  readonly value: number | null;
  readonly numerator: number | null;
  readonly denominator: number | null;
  readonly available: boolean;
  readonly reason: string | null;
}
const missing = (reason: string): Metric => ({value: null, numerator: null, denominator: null, available: false, reason});
const count = (value: number): Metric => ({value, numerator: value, denominator: null, available: true, reason: null});

export function compareCollectors(steps: readonly StepResult[]) {
  const collectors = steps.filter(step => step.role === 'collection');
  const valid = (step: StepResult): boolean => step.status === 'succeeded' && step.complete && !step.truncated;
  const sets = new Map(collectors.map(step => [step.step_id, new Set(step.records.map(record => record.hostname))]));
  const union = new Set(collectors.filter(valid).flatMap(step => [...sets.get(step.step_id)!]));
  const full = collectors.length > 0 && collectors.every(valid);
  const perCollector = collectors.map(step => {
    const own = sets.get(step.step_id)!;
    const other = new Set(collectors.filter(item => item.step_id !== step.step_id).flatMap(item => [...sets.get(item.step_id)!]));
    return {step_id: step.step_id, distinct: valid(step) ? count(own.size) : missing('SOURCE_INCOMPLETE'),
      unique_contribution: full ? count([...own].filter(host => !other.has(host)).length) : missing('MISSING_COLLECTOR')};
  });
  const pairwise = collectors.flatMap((left, i) => collectors.slice(i + 1).map(right => {
    const a = sets.get(left.step_id)!;
    const b = sets.get(right.step_id)!;
    const denominator = new Set([...a, ...b]).size;
    const numerator = [...a].filter(host => b.has(host)).length;
    const overlap: Metric = !valid(left) || !valid(right) ? missing('SOURCE_INCOMPLETE') : denominator === 0 ? missing('EMPTY_UNION')
      : {value: numerator / denominator * 100, numerator, denominator, available: true, reason: null};
    return {left: left.step_id, right: right.step_id, overlap};
  }));
  return {metric_schema_version: '1.0' as const, source_complete: full, comparable_union: union.size,
    observed_assets_total: new Set(collectors.flatMap(step => step.records.map(record => record.hostname))).size,
    per_collector: perCollector, pairwise};
}
