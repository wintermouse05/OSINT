import {DomainError} from '@osint/contracts';
import type {EvidenceRef, HostnameRecord} from '@osint/contracts';

const evidenceKey = (ref: EvidenceRef): string =>
  JSON.stringify([ref.raw_result_id, ref.tool_run_id, ref.record_index, ref.json_pointer ?? null]);

export function mergeHostnames(records: readonly HostnameRecord[]): HostnameRecord[] {
  const assets = new Map<string, HostnameRecord>();
  for (const record of records) {
    const previous = assets.get(record.hostname);
    const refs = new Map((previous?.evidence_refs ?? []).map(ref => [evidenceKey(ref), ref]));
    for (const ref of record.evidence_refs) refs.set(evidenceKey(ref), ref);
    assets.set(record.hostname, {
      ...record,
      observed_at: previous && Date.parse(previous.observed_at) > Date.parse(record.observed_at) ? previous.observed_at : record.observed_at,
      evidence_refs: [...refs.entries()].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([, ref]) => ref),
      data_quality: previous?.data_quality === 'partial' || record.data_quality === 'partial' ? 'partial' : 'complete',
    });
  }
  return [...assets.values()].sort((a, b) => a.hostname < b.hostname ? -1 : a.hostname > b.hostname ? 1 : 0);
}

export function asHostname(value: unknown): HostnameRecord {
  if (value === null || typeof value !== 'object' || !('hostname' in value)) {
    throw new DomainError('VALIDATION_ERROR', 'Collector không trả record hostname.');
  }
  return value as HostnameRecord;
}
