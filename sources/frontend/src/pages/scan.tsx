import {useState} from 'react';
import {Link, NavLink, Outlet, useOutletContext, useParams} from 'react-router-dom';
import {useMutation, useQueryClient} from '@tanstack/react-query';
import {Activity, Check, Database, FileText, Globe2, Layers, LoaderCircle, Play, ShieldCheck, Square} from 'lucide-react';
import {gateway} from '../data/gateway';
import {terminal} from '../data/types';
import type {Scan} from '../data/types';
import {dateTime, duration, shortId, toolName} from '../lib/format';
import {useScan} from '../lib/queries';
import {coverageDisplay} from '../lib/scan-view';
import {ScanPipeline} from '../components/scan-pipeline';
import {ErrorState, LoadingState, Modal, Notice, PageHeader, Panel, StatCard, StatusBadge} from '../components/ui';

export function useScanContext(): Scan {return useOutletContext<Scan>();}

export function ScanLayout() {
  const {scanId = ''} = useParams(); const query = useScan(scanId); const client = useQueryClient(); const [cancel, setCancel] = useState(false);
  const mutation = useMutation({mutationFn: () => gateway.cancelScan(scanId), onSuccess: scan => {client.setQueryData(['scan', scanId], scan); void client.invalidateQueries({queryKey: ['history']}); setCancel(false);}});
  if (query.isPending) return <LoadingState/>;
  if (!query.data) return <ErrorState error={query.error} retry={() => {void query.refetch();}}/>;
  const scan = query.data;
  return <><div className="back-crumb"><Link to={`/projects/${scan.project_id}`}>{scan.project_name}</Link><span>/</span><span className="mono">SCN-{shortId(scan.id)}</span></div>
    <PageHeader eyebrow="SCAN / ATTACK SURFACE" title={`Scan ${scan.root_domain}`} description={`SCN-${shortId(scan.id)} · ${dateTime(scan.created_at)} · Scope v${scan.scope_version}`}
      actions={<>{terminal(scan.status) ? <Link className="button button-secondary" to={`/projects/${scan.project_id}/scans/new?retry_of=${scan.id}`}><Play size={16}/>Chạy lại</Link> : <button className="button button-danger-outline" onClick={() => setCancel(true)} disabled={scan.status === 'cancelling'}><Square size={14}/>{scan.status === 'cancelling' ? 'Đang hủy…' : 'Hủy scan'}</button>}<Link className="button button-primary" to={`/scans/${scan.id}/reports`}><FileText size={16}/>Báo cáo</Link></>}/>
    <div className="scan-status-strip"><div><StatusBadge status={scan.status}/><span className="strip-divider"/><span><ShieldCheck size={14}/>{scan.roe_reference}</span></div><span>{scan.provisional ? <><LoaderCircle size={14} className="spin"/>Kết quả tạm thời · cập nhật mỗi 2 giây</> : <><Check size={14}/>Snapshot kết quả v{scan.result_version}</>}</span></div>
    {query.isError && <Notice tone="warning">Không cập nhật được scan. Đang hiển thị dữ liệu gần nhất; trạng thái chưa được xác nhận lại.</Notice>}
    {scan.warnings.map(warning => <Notice key={warning} tone="warning">{warning}</Notice>)}
    <nav className="scan-tabs" aria-label="Các phần của scan"><NavLink end to={`/scans/${scan.id}`}><Activity size={16}/>Tổng quan</NavLink><NavLink to={`/scans/${scan.id}/assets`}><Globe2 size={16}/>Assets<span className="tab-count">{scan.summary.observed_assets_total}</span></NavLink><NavLink to={`/scans/${scan.id}/comparison`}><Layers size={16}/>So sánh công cụ</NavLink><NavLink to={`/scans/${scan.id}/reports`}><FileText size={16}/>Báo cáo</NavLink></nav>
    <Outlet context={scan}/>
    {cancel && <Modal title="Hủy lần scan này?" description="Dừng lần chạy hiện tại và giữ kết quả đã thu. Những bước đã thành công được giữ nguyên." onClose={() => setCancel(false)}><div className="modal-body"><strong className="mono">{scan.root_domain}</strong><p>SCN-{shortId(scan.id)}</p>{mutation.isError && <ErrorState error={mutation.error}/>}</div><div className="modal-actions"><button className="button button-secondary" onClick={() => setCancel(false)}>Tiếp tục theo dõi</button><button className="button button-danger" onClick={() => mutation.mutate()} disabled={mutation.isPending}>{mutation.isPending ? <LoaderCircle size={15} className="spin"/> : <Square size={14}/>}Xác nhận hủy scan</button></div></Modal>}
  </>;
}

export function ScanOverviewPage() {
  const scan = useScanContext();
  const dns = coverageDisplay(scan.summary.coverage?.dns, 'dns');
  const http = coverageDisplay(scan.summary.coverage?.http, 'http');
  return <><div className="stats-grid"><StatCard label="Assets quan sát" value={scan.summary.observed_assets_total} detail={scan.provisional ? 'Dữ liệu tạm thời đã xuất hiện' : 'Gồm record hợp lệ từ nguồn partial'} icon={<Globe2 size={20}/>}/><StatCard label="Union so sánh" value={scan.summary.comparable_union} detail={scan.summary.source_complete ? 'Đủ dữ liệu từ các collector' : 'Xem coverage trước khi kết luận'} icon={<Layers size={20}/>} tone="purple"/><StatCard label="DNS checked" value={dns.value} detail={dns.detail} icon={<Database size={20}/>} tone="blue"/><StatCard label="HTTP responded" value={http.value} detail={http.detail} icon={<Activity size={20}/>} tone="amber"/></div>
    <ScanPipeline scan={scan}/>
    <Panel title="Kết quả theo công cụ" description="Lỗi nguồn được giữ cạnh từng run; không quy đổi thành 0 kết quả."><div className="table-scroll"><table className="data-table"><caption className="sr-only">Trạng thái từng tool run</caption><thead><tr><th>COLLECTOR</th><th>TRẠNG THÁI</th><th>DISTINCT</th><th>THỜI GIAN TOOL</th><th>VERSION / LỖI</th></tr></thead><tbody>{scan.tool_runs.map((run, index) => <tr key={run.id}><td><span className="collector-cell"><span className={`source-letter source-${index}`}>{toolName(run.tool_id).replace('Mock ', '').slice(0, 1)}</span><strong>{toolName(run.tool_id)}</strong></span><small className="cell-subtext mono">{run.step_id}</small></td><td><StatusBadge status={run.status}/></td><td><strong>{run.status === 'succeeded' && run.complete ? run.distinct : 'N/A'}</strong>{run.status === 'failed' && run.distinct > 0 && <small className="cell-subtext">{run.distinct} record partial</small>}</td><td className="mono">{duration(run.duration_ms)}</td><td><span className="tag mono">v{run.plugin_version}</span>{run.error_code && <small className="cell-subtext error-text mono">{run.error_code}</small>}</td></tr>)}</tbody></table></div></Panel>
    <div className="project-detail-grid"><Panel title="Scope snapshot" action={<ShieldCheck size={17}/>}><dl className="detail-list"><div><dt>Root domain</dt><dd className="mono">{scan.root_domain}</dd></div><div><dt>Scope version</dt><dd>v{scan.scope_version}</dd></div><div><dt>Subdomain</dt><dd>{scan.scope_snapshot.include_subdomains ? 'Bao gồm' : 'Không bao gồm'}</dd></div><div><dt>ROE reference</dt><dd className="mono">{scan.roe_reference}</dd></div><div><dt>Hostname loại trừ</dt><dd>{scan.scope_snapshot.excluded_hostnames.join(', ') || 'Không có'}</dd></div></dl></Panel>
      <Panel title="Timeline & dữ liệu"><dl className="detail-list"><div><dt>Tạo scan</dt><dd>{dateTime(scan.created_at)}</dd></div><div><dt>Bắt đầu</dt><dd>{dateTime(scan.started_at)}</dd></div><div><dt>Kết thúc</dt><dd>{scan.finished_at ? dateTime(scan.finished_at) : 'Đang chờ'}</dd></div><div><dt>Result version</dt><dd>{scan.result_version ?? 'Provisional'}</dd></div></dl><div className="hash-box"><strong>{gateway.mode === 'demo' ? 'Hash plan fixture' : 'Plan SHA-256'}</strong><code>{scan.plan_hash}</code></div></Panel></div>
    {scan.tool_runs.some(run => Object.keys(run.rejected).length > 0) && <Notice>Record bị loại: {scan.tool_runs.flatMap(run => Object.entries(run.rejected).map(([reason, count]) => `${toolName(run.tool_id)} · ${reason}: ${count}`)).join(' · ')}. Raw fixture gốc được giữ ở Core; giao diện không mở raw tùy ý.</Notice>}
  </>;
}
