import type {Coverage, Scan, ScanStep} from '../data/types';

export type StepDisplay = Omit<ScanStep, 'status'> & {status: ScanStep['status'] | 'unknown'};

export function pipelineSteps(scan: Scan): StepDisplay[] {
  if (scan.steps?.length) return scan.steps;
  // Dữ liệu demo cũ chỉ biết trạng thái collector; không suy trạng thái Core từ scan.
  return [...scan.tool_runs.map(run => ({step_id: run.step_id, kind: 'plugin' as const,
    tool_run_id: run.id, status: run.status, reason_code: run.error_code,
    started_at: null, finished_at: null, duration_ms: run.duration_ms})),
  {step_id: 'merge', kind: 'core', tool_run_id: null, status: 'unknown', reason_code: 'MISSING_STEP_STATE',
    started_at: null, finished_at: null, duration_ms: null}];
}

const coverageLabels: Record<Coverage['status'], string> = {
  not_requested: 'Chưa yêu cầu', pending: 'Chờ kiểm tra', running: 'Đang kiểm tra', completed: 'Đã xử lý',
  partial: 'Một phần', failed: 'Thất bại', cancelled: 'Đã hủy', skipped: 'Bỏ qua',
};

export function coverageDisplay(coverage: Coverage | undefined, kind: 'dns' | 'http'): {value: number | string; detail: string} {
  if (!coverage) return {value: '—', detail: 'Chưa xác định · Thiếu dữ liệu coverage'};
  const measured = coverage.positive !== null;
  const value = coverage.positive === null ? '—' : kind === 'dns' ? coverage.checked : coverage.positive;
  const detail = [coverageLabels[coverage.status], `Đã kiểm tra ${coverage.checked} / ${coverage.eligible}`,
    ...(kind === 'http' && measured ? [`Phản hồi ${coverage.positive}`] : []),
    `Bị chặn ${coverage.blocked}`, ...(coverage.reason_code ? [coverage.reason_code] : [])].join(' · ');
  return {value, detail};
}
