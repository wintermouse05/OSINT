import {useRef, useState} from 'react';
import {useSearchParams} from 'react-router-dom';
import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {Clock3, Code2, Download, FilePlus2, FileText, Fingerprint, LoaderCircle, ShieldCheck} from 'lucide-react';
import {gateway} from '../data/gateway';
import {terminal} from '../data/types';
import {dateTime, saveBlob, shortId, toolName} from '../lib/format';
import {coverageDisplay, pipelineSteps} from '../lib/scan-view';
import {EmptyState, ErrorState, LoadingState, Notice, Panel, StatusBadge} from '../components/ui';
import {useScanContext} from './scan';

export function ReportsPage() {
  const scan = useScanContext(); const client = useQueryClient(); const [params, setParams] = useSearchParams();
  const list = useQuery({queryKey: ['reports', scan.id], queryFn: ({signal}) => gateway.listReports(scan.id, signal)});
  const selectedId = params.get('report') ?? list.data?.[0]?.id;
  const preview = useQuery({queryKey: ['report', selectedId], queryFn: ({signal}) => gateway.getReport(selectedId!, signal), enabled: Boolean(selectedId)});
  const key = useRef<{scan: string; key: string} | null>(null); const [downloading, setDownloading] = useState<string | null>(null); const [downloadError, setDownloadError] = useState<unknown>(null);
  const mutation = useMutation({mutationFn: () => {if (!key.current || key.current.scan !== scan.id) key.current = {scan: scan.id, key: crypto.randomUUID()}; return gateway.createReport(scan.id, key.current.key);},
    onSuccess: report => {key.current = null; void client.invalidateQueries({queryKey: ['reports', scan.id]}); setParams({report: report.id});}});
  const download = async (format: 'html' | 'json'): Promise<void> => {
    if (!selectedId) return; setDownloading(format); setDownloadError(null);
    try {await saveBlob(await gateway.downloadReport(selectedId, format), `osint-${selectedId}.${format}`);} catch (error) {setDownloadError(error);} finally {setDownloading(null);}
  };
  const canCreate = terminal(scan.status) && scan.report_capability?.can_export === true;
  const unavailable = !terminal(scan.status) ? 'Chỉ tạo báo cáo sau khi scan kết thúc. Dữ liệu đang chạy chưa phải snapshot cuối.'
    : scan.report_capability?.reason_code === 'NO_REPORT_DATA' ? 'Scan chưa có dữ liệu cuối để xuất báo cáo.'
      : 'Chưa xác định điều kiện xuất báo cáo. Cần dữ liệu report_capability từ Gateway.';
  const report = preview.data?.model.scan.id === scan.id ? preview.data : undefined;
  const reportKind = report?.model.report_kind ?? report?.report_kind ?? 'results';
  const reportDns = coverageDisplay(report?.model.scan.summary.coverage?.dns, 'dns');
  const reportHttp = coverageDisplay(report?.model.scan.summary.coverage?.http, 'http');
  return <><div className="section-title"><div><h2>Snapshot báo cáo</h2><p>Một model, hai định dạng. Bản đã tạo giữ nguyên theo thời điểm xuất.</p></div><button className="button button-primary" disabled={!canCreate || mutation.isPending} onClick={() => mutation.mutate()} title={canCreate ? 'Tạo snapshot mới' : unavailable}>{mutation.isPending ? <LoaderCircle size={16} className="spin"/> : <FilePlus2 size={17}/>} {mutation.isPending ? 'Đang tạo snapshot…' : 'Tạo báo cáo'}</button></div>
    {!canCreate && <Notice tone="warning">{unavailable}</Notice>}
    {canCreate && scan.report_capability?.report_kind === 'diagnostic' && <Notice>Scan không có asset. Báo cáo chẩn đoán giữ trạng thái, lỗi và phần chưa chạy; không kết luận collection hoàn tất.</Notice>}
    {mutation.isError && <ErrorState error={mutation.error}/>}{downloadError && <ErrorState error={downloadError}/>}
    <div className="reports-grid"><Panel title="Báo cáo đã tạo" description={`${list.data?.length ?? 0} snapshot`} className="report-list-panel">{list.isPending ? <LoadingState/> : list.isError ? <ErrorState error={list.error} retry={() => {void list.refetch();}}/> : list.data.length ? <div className="report-list">{list.data.map(item => <button key={item.id} className={`report-list-item ${selectedId === item.id ? 'selected' : ''}`} onClick={() => setParams({report: item.id})}><span className="report-icon"><FileText size={21}/></span><span><strong>Report {shortId(item.id)}</strong><small><Clock3 size={12}/>{dateTime(item.created_at, true)}</small><span className="tag">Result v{item.result_version}</span></span></button>)}</div> : <EmptyState title="Chưa có snapshot" description="Tạo báo cáo để giữ một bản kết quả có thể tải lại." icon={<FileText size={25}/>}/>}</Panel>
      <Panel className="report-preview-panel" title="Xem trước báo cáo" action={report && <div className="report-downloads"><button className="button button-secondary button-small" disabled={Boolean(downloading)} onClick={() => {void download('json');}}><Code2 size={15}/>{downloading === 'json' ? 'Đang tải…' : 'JSON'}</button><button className="button button-primary button-small" disabled={Boolean(downloading)} onClick={() => {void download('html');}}><Download size={15}/>{downloading === 'html' ? 'Đang tải…' : 'HTML'}</button></div>}>
        {selectedId && preview.isPending ? <LoadingState/> : preview.isError ? <ErrorState error={preview.error} retry={() => {void preview.refetch();}}/> : preview.data && !report ? <ErrorState error={new Error('Báo cáo không thuộc scan đang xem.')}/> : report ? <div className="report-preview"><div className="report-paper"><header className="report-paper-heading"><div><span className="eyebrow">OSINT LAB / RESEARCH REPORT</span><h3>{report.model.scan.project_name}</h3><p className="mono">{report.model.scan.root_domain}</p></div><FileText size={30}/></header>
          {report.model.data_mode === 'demo' && <div className="report-demo-watermark">DỮ LIỆU GIẢ LẬP · KHÔNG PHẢI KẾT QUẢ THỰC NGHIỆM</div>}
          <p className="report-kind">{reportKind === 'diagnostic' ? 'Báo cáo chẩn đoán · diagnostic' : 'Báo cáo kết quả · results'}</p>
          {reportKind === 'diagnostic' && <Notice tone="warning">Không ghi nhận asset. {report.model.scan.started_at === null ? 'Chưa thực thi công cụ.' : 'Xem lỗi và các bước chưa hoàn tất; không suy collection thành công.'}</Notice>}
          <div className="report-meta"><span>Report <code>{shortId(report.id)}</code></span><span>{dateTime(report.created_at)}</span><StatusBadge status={report.model.scan.status}/></div>
          <div className="report-metrics"><div><strong>{report.model.assets.length}</strong><span>Assets quan sát</span></div><div><strong>{report.model.comparison.comparable_union}</strong><span>Union so sánh</span></div><div><strong>{report.model.scan.tool_runs.length}</strong><span>Collector</span></div></div>
          <h4>Scope & thực thi</h4><dl className="report-scope"><div><dt>ROE reference</dt><dd>{report.model.scan.roe_reference}</dd></div><div><dt>Scope snapshot</dt><dd>Version {report.model.scan.scope_version}</dd></div><div><dt>Nguồn collection</dt><dd>{report.model.scan.tool_runs.map(run => toolName(run.tool_id)).join(', ')}</dd></div></dl>
          <h4>Trạng thái các bước</h4><div className="table-scroll"><table className="data-table report-steps"><thead><tr><th>STEP</th><th>TRẠNG THÁI</th><th>LÝ DO</th></tr></thead><tbody>{pipelineSteps(report.model.scan).map(step => <tr key={step.step_id}><td className="mono">{step.step_id}</td><td><StatusBadge status={step.status}/></td><td className="mono">{step.reason_code ?? '—'}</td></tr>)}</tbody></table></div>
          <h4>Coverage</h4><dl className="report-scope"><div><dt>DNS checked: {reportDns.value}</dt><dd>{reportDns.detail}</dd></div><div><dt>HTTP responded: {reportHttp.value}</dt><dd>{reportHttp.detail}</dd></div></dl>
          <h4>Timeline</h4><dl className="report-scope"><div><dt>Tạo scan</dt><dd>{dateTime(report.model.scan.created_at)}</dd></div><div><dt>Bắt đầu</dt><dd>{report.model.scan.started_at ? dateTime(report.model.scan.started_at) : 'Chưa thực thi'}</dd></div><div><dt>Kết thúc</dt><dd>{dateTime(report.model.scan.finished_at)}</dd></div></dl>
          <h4>Assets ghi nhận</h4>{report.model.assets.length > 0 ? <div className="table-scroll"><table className="data-table report-assets"><thead><tr><th>HOSTNAME</th><th>NGUỒN</th><th>QUALITY</th></tr></thead><tbody>{report.model.assets.map(asset => <tr key={asset.id}><td className="mono">{asset.hostname}</td><td>{asset.sources.map(source => toolName(source.tool_id)).join(', ')}</td><td>{asset.data_quality}</td></tr>)}</tbody></table></div> : <p>Không ghi nhận asset; không tạo dữ liệu hoặc raw giả để bổ sung báo cáo.</p>}
          <h4>Giới hạn kết quả</h4><ul className="report-limitations">{report.model.limitations.map(item => <li key={item}>{item}</li>)}</ul><div className="report-hash"><Fingerprint size={17}/><span><strong>Snapshot SHA-256</strong><code>{report.snapshot_sha256}</code></span></div><div className="report-paper-footer"><ShieldCheck size={14}/>Snapshot cố định · HTML và JSON từ cùng model</div>
        </div></div> : <EmptyState title="Báo cáo sẽ xuất hiện tại đây" description="Tạo snapshot hoặc chọn một bản trong danh sách để xem trước và tải xuống." icon={<FileText size={32}/>}/>}
      </Panel></div>
    <Notice>HTML độc lập và JSON không chứa raw body, secret hoặc đường dẫn máy. Bản demo lưu snapshot trên trình duyệt; hash không chứng minh dữ liệu nguồn là đúng.</Notice>
  </>;
}
