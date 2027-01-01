import {useMemo, useState} from 'react';
import {Link, useNavigate, useParams, useSearchParams} from 'react-router-dom';
import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {Activity, Archive, Box, CircleCheck, Clock3, Database, FolderKanban, Globe2, Layers, Plus, Search, Settings2, ShieldCheck} from 'lucide-react';
import {gateway} from '../data/gateway';
import {terminal, GatewayError} from '../data/types';
import type {Project, ProjectPatch, Scope} from '../data/types';
import {dateTime, percent} from '../lib/format';
import {useHistory, useProject, useProjects, useTools} from '../lib/queries';
import {CreateProjectDialog} from '../components/project-form';
import {ScanTable} from '../components/scan-table';
import {EmptyState, ErrorState, LoadingState, Modal, Notice, PageHeader, Panel, StatCard} from '../components/ui';

export function ProjectsPage() {
  const projects = useProjects(); const tools = useTools();
  const history = useHistory(projects.data?.map(project => project.id) ?? []);
  const [params, setParams] = useSearchParams();
  const [create, setCreate] = useState(false);
  const navigate = useNavigate();
  const search = params.get('q') ?? ''; const archived = params.get('archived') === 'true';
  const filtered = useMemo(() => projects.data?.filter(project => Boolean(project.archived_at) === archived && `${project.name} ${project.root_domain}`.toLowerCase().includes(search.toLowerCase())) ?? [], [projects.data, archived, search]);
  const latest = history.data?.[0];
  const comparison = useQuery({queryKey: ['comparison', latest?.id, latest?.result_version], queryFn: ({signal}) => gateway.getComparison(latest!.id, signal), enabled: Boolean(latest && terminal(latest.status))});
  if (projects.isPending) return <LoadingState/>;
  if (projects.isError) return <ErrorState error={projects.error} retry={() => {void projects.refetch();}}/>;
  return <>
    <PageHeader eyebrow="WORKSPACE / OVERVIEW" title="Không gian điều tra" description="Từ phạm vi được xác nhận đến kết quả có thể đối chiếu."
      actions={<button className="button button-primary" onClick={() => setCreate(true)}><Plus size={17}/>Tạo project</button>}/>
    <div className="stats-grid">
      <StatCard label="Project đang quản lý" value={projects.data.filter(project => !project.archived_at).length} detail="Các phạm vi nghiên cứu độc lập" icon={<FolderKanban size={20}/>}/>
      <StatCard label="Scan đang hoạt động" value={history.data?.filter(scan => !terminal(scan.status)).length ?? 0} detail={history.data?.some(scan => !terminal(scan.status)) ? 'Đang cập nhật theo tiến độ' : 'Sẵn sàng cho lần thu thập tiếp theo'} icon={<Activity size={20}/>} tone="blue"/>
      <StatCard label="Assets · scan gần nhất" value={latest?.summary.observed_assets_total ?? '—'} detail={latest ? <span className="mono">{latest.root_domain}</span> : 'Chưa có dữ liệu thu thập'} icon={<Globe2 size={20}/>} tone="purple"/>
      <StatCard label="Collector sẵn sàng" value={tools.data?.filter(tool => tool.ready && tool.role === 'collection').length ?? '—'} detail={gateway.mode === 'demo' ? 'Nguồn giả lập đã qua kiểm thử' : 'Theo readiness từ registry'} icon={<Box size={20}/>} tone="amber"/>
    </div>
    <div className="section-title"><div><h2>Projects của bạn <span className="count-chip">{filtered.length}</span></h2><p>Mỗi project giữ riêng Scope, lịch sử và báo cáo.</p></div><div className="section-filters"><div className="segmented"><button className={!archived ? 'selected' : ''} onClick={() => {const next = new URLSearchParams(params); next.delete('archived'); setParams(next);}}>Đang quản lý</button><button className={archived ? 'selected' : ''} onClick={() => {const next = new URLSearchParams(params); next.set('archived', 'true'); setParams(next);}}>Đã lưu trữ</button></div><label className="input-with-icon compact-search"><Search size={16}/><input aria-label="Lọc project" placeholder="Lọc theo tên hoặc domain" value={search} onChange={event => {const next = new URLSearchParams(params); if (event.target.value) next.set('q', event.target.value); else next.delete('q'); setParams(next, {replace: true});}}/></label></div></div>
    {filtered.length ? <div className="project-grid">{filtered.map((project, index) => {
      const scans = history.data?.filter(scan => scan.project_id === project.id) ?? [];
      const last = scans[0];
      return <Link to={`/projects/${project.id}`} className="project-card" key={project.id}><div className="project-card-top"><span className={`project-icon project-icon-${index % 3}`}><FolderKanban size={24}/></span><span className={`project-state ${project.archived_at ? 'archived' : ''}`}>{project.archived_at ? 'Đã lưu trữ' : 'Attack Surface'}</span></div><h3>{project.name}</h3><span className="project-domain"><Globe2 size={14}/><span className="mono">{project.root_domain}</span></span><div className="project-card-meta"><span><Activity size={14}/>{scans.length} scan</span><span><Database size={14}/>{last?.summary.observed_assets_total ?? 0} assets gần nhất</span></div><div className="project-card-bottom"><span><ShieldCheck size={13}/>Scope v{project.scope_version}</span><span>{last ? `Scan ${dateTime(last.created_at, true)}` : 'Chưa có scan'}</span></div></Link>;
    })}<button className="new-project-card" onClick={() => setCreate(true)}><span><Plus size={23}/></span><strong>Thêm phạm vi mới</strong><small>Tạo project với domain và ROE riêng</small></button></div>
      : <Panel><EmptyState title={search ? 'Không tìm thấy project' : archived ? 'Chưa có project lưu trữ' : 'Chưa có project nào'} description={search ? 'Thử đổi tên hoặc domain cần tìm.' : 'Tạo project đầu tiên để bắt đầu quản lý các lần thu thập.'} action={!archived && <button className="button button-primary" onClick={() => setCreate(true)}><Plus size={16}/>Tạo project</button>}/></Panel>}
    <div className="overview-lower"><Panel title="Lịch sử gần đây" description="Kết quả được giữ độc lập theo từng scan." action={<Link className="text-link" to="/scans">Xem tất cả</Link>}>{history.isError ? <ErrorState error={history.error} retry={() => {void history.refetch();}}/> : <ScanTable scans={history.data?.slice(0, 4) ?? []}/>}</Panel>
      <Panel title="Đối chiếu nguồn" description="Chỉ số từ scan gần nhất đã kết thúc." className="comparison-summary">{comparison.data && latest ? <><div className="overlap-donut" style={{'--overlap': `${comparison.data.pairwise[0]?.overlap.value ?? 0}%`} as React.CSSProperties}><div><strong>{percent(comparison.data.pairwise[0]?.overlap.value ?? null)}</strong><span>Pairwise overlap</span></div></div><div className="mini-legend"><span><i className="legend-dot teal-dot"/>Union quan sát</span><strong>{comparison.data.comparable_union}</strong></div><div className="mini-legend"><span><i className="legend-dot blue-dot"/>Nguồn tham gia</span><strong>{comparison.data.per_collector.length}</strong></div><Link className="summary-link" to={`/scans/${latest.id}/comparison`}><Layers size={15}/>Mở bảng so sánh</Link></> : <EmptyState title="Chưa có metric" description="Metric sẽ xuất hiện sau scan đầu tiên." icon={<Layers size={24}/>}/>}</Panel></div>
    {create && <CreateProjectDialog onClose={() => setCreate(false)} onCreated={id => {setCreate(false); navigate(`/projects/${id}`);}}/>}
  </>;
}

function ScopeEditor({project, active, onClose}: {project: Project; active: boolean; onClose: () => void}) {
  const client = useQueryClient();
  const [name, setName] = useState(project.name); const [scope, setScope] = useState<Scope>(structuredClone(project.scope));
  const [exclusions, setExclusions] = useState(project.scope.excluded_hostnames.join('\n'));
  const [operator, setOperator] = useState(project.confirmed_by); const [confirmed, setConfirmed] = useState(false);
  const [expected, setExpected] = useState(project.scope_version); const [conflict, setConflict] = useState<Project | null>(null);
  const mutation = useMutation({mutationFn: () => gateway.updateProject(project.id, {name, scope: {...scope, excluded_hostnames: exclusions.split(/[\n,]/).map(value => value.trim()).filter(Boolean)}, confirmed_by: operator, expected_scope_version: expected}),
    onSuccess: updated => {client.setQueryData(['project', project.id], updated); void client.invalidateQueries({queryKey: ['projects']}); void client.invalidateQueries({queryKey: ['history']}); onClose();},
    onError: async error => {if (error instanceof GatewayError && error.code === 'SCOPE_VERSION_CHANGED') {setConflict(await gateway.getProject(project.id)); setConfirmed(false);}}});
  return <Modal title="Cấu hình project & Scope" description={`Bản đang đối chiếu: Scope v${expected}`} onClose={() => {if (!mutation.isPending) onClose();}}><form onSubmit={event => {event.preventDefault(); if (confirmed) mutation.mutate();}}><div className="modal-body form-grid">
    {active && <Notice tone="warning">Có scan đang hoạt động. Chỉ được thu hẹp Scope; metadata khác cần đợi scan kết thúc.</Notice>}
    {mutation.isError && <ErrorState error={mutation.error}/>}
    {conflict && <div className="conflict-box"><strong>Scope mới nhất: v{conflict.scope_version}</strong><p>Thao tác được phép: {conflict.scope.permitted_actions.join(', ') || 'Không có'}. Loại trừ: {conflict.scope.excluded_hostnames.join(', ') || 'Không có'}.</p><button type="button" className="button button-secondary button-small" onClick={() => {setExpected(conflict.scope_version); setConflict(null); mutation.reset();}}>Đã đọc bản mới, tiếp tục đối chiếu draft</button></div>}
    <label className="field">Tên project<input required maxLength={200} value={name} disabled={active} onChange={event => setName(event.target.value)}/></label>
    <label className="field">Root domain<input value={project.root_domain} readOnly/><small>Tạo project mới nếu thay đổi mục tiêu.</small></label>
    <label className="checkbox-row"><input type="checkbox" checked={scope.include_subdomains} disabled={active && !project.scope.include_subdomains} onChange={event => setScope({...scope, include_subdomains: event.target.checked})}/>Bao gồm subdomain</label>
    <label className="field">Hostname loại trừ<textarea rows={3} placeholder="Mỗi hostname một dòng" value={exclusions} onChange={event => setExclusions(event.target.value)}/></label>
    <fieldset className="permission-fields"><legend>Thao tác được cấp phép</legend>{([{id: 'passive_collection', label: 'Passive collection'}, {id: 'dns_resolution', label: 'DNS resolution'}, {id: 'http_probe', label: 'HTTP probe'}] as const).map(action => <label className="checkbox-row" key={action.id}><input type="checkbox" checked={scope.permitted_actions.includes(action.id)} disabled={active && !project.scope.permitted_actions.includes(action.id)} onChange={event => setScope({...scope, permitted_actions: event.target.checked ? [...scope.permitted_actions, action.id] : scope.permitted_actions.filter(value => value !== action.id)})}/>{action.label}</label>)}</fieldset>
    <label className="field">Người xác nhận<input required maxLength={100} value={operator} onChange={event => setOperator(event.target.value)}/></label>
    <label className="checkbox-row"><input required type="checkbox" checked={confirmed} onChange={event => setConfirmed(event.target.checked)}/>Tôi xác nhận Scope mới phù hợp với ROE.</label>
  </div><div className="modal-actions"><button type="button" className="button button-secondary" onClick={onClose} disabled={mutation.isPending}>Hủy</button><button className="button button-primary" disabled={!confirmed || Boolean(conflict) || mutation.isPending}><ShieldCheck size={16}/>{mutation.isPending ? 'Đang lưu…' : 'Lưu Scope'}</button></div></form></Modal>;
}

export function ProjectDetailPage() {
  const {projectId = ''} = useParams(); const query = useProject(projectId); const history = useHistory(projectId ? [projectId] : []);
  const [edit, setEdit] = useState(false); const [archive, setArchive] = useState(false); const client = useQueryClient();
  const archiveMutation = useMutation({mutationFn: (input: ProjectPatch) => gateway.updateProject(projectId, input), onSuccess: updated => {client.setQueryData(['project', projectId], updated); void client.invalidateQueries({queryKey: ['projects']}); setArchive(false);}});
  if (query.isPending) return <LoadingState/>;
  if (query.isError) return <ErrorState error={query.error} retry={() => {void query.refetch();}}/>;
  const project = query.data; const scans = history.data ?? []; const active = scans.some(scan => !terminal(scan.status));
  return <><div className="back-crumb"><Link to="/projects">Projects</Link><span>/</span><span>{project.root_domain}</span></div>
    <PageHeader eyebrow="PROJECT / ATTACK SURFACE" title={project.name} description={`Phạm vi nghiên cứu cho ${project.root_domain}`} actions={<><button className="button button-secondary" onClick={() => setEdit(true)}><Settings2 size={16}/>Cấu hình</button>{!project.archived_at && <Link className="button button-primary" to={`/projects/${projectId}/scans/new`}><Plus size={17}/>Chạy scan</Link>}</>}/>
    {project.archived_at && <Notice tone="warning">Project đã lưu trữ ngày {dateTime(project.archived_at)}. Kết quả và báo cáo lịch sử vẫn được giữ.</Notice>}
    <div className="stats-grid three-stats"><StatCard label="Tổng số scan" value={scans.length} detail="Lịch sử riêng của project" icon={<Activity size={20}/>}/><StatCard label="Assets · scan gần nhất" value={scans[0]?.summary.observed_assets_total ?? '—'} detail={scans[0] ? dateTime(scans[0].created_at, true) : 'Chưa có scan'} icon={<Globe2 size={20}/>} tone="purple"/><StatCard label="Scope hiện tại" value={`v${project.scope_version}`} detail={project.scope.permitted_actions.length ? `${project.scope.permitted_actions.length} thao tác được cấp phép` : 'Quyền thực hiện đã thu hồi'} icon={<ShieldCheck size={20}/>} tone="blue"/></div>
    <div className="project-detail-grid"><Panel title="Scope & xác nhận" action={<button className="text-link" onClick={() => setEdit(true)}>Chỉnh sửa</button>}><dl className="detail-list"><div><dt>Root domain</dt><dd className="mono">{project.root_domain}</dd></div><div><dt>Subdomain</dt><dd>{project.scope.include_subdomains ? 'Trong Scope' : 'Không bao gồm'}</dd></div><div><dt>ROE reference</dt><dd className="mono">{project.roe_reference}</dd></div><div><dt>Người xác nhận</dt><dd>{project.confirmed_by}</dd></div><div><dt>Thời điểm xác nhận</dt><dd>{dateTime(project.confirmed_at)}</dd></div></dl><div className="permission-chips">{project.scope.permitted_actions.map(action => <span className="tag teal-tag" key={action}><CircleCheck size={12}/>{action.replaceAll('_', ' ')}</span>)}{!project.scope.permitted_actions.length && <span className="tag amber-tag">Không có quyền thực hiện</span>}</div></Panel>
      <Panel title="Ranh giới thực hiện"><div className="scope-visual"><div className="scope-root"><Globe2 size={25}/><strong className="mono">{project.root_domain}</strong><span>ROOT DOMAIN</span></div><div className="scope-child"><span className="scope-line"/><span className="mono">{project.scope.include_subdomains ? `*.${project.root_domain}` : 'Chỉ root domain'}</span><small>{project.scope.include_subdomains ? 'Quan hệ tên được phép; không probe wildcard' : 'Subdomain ngoài Scope'}</small></div></div><div className="excluded-summary"><strong>{project.scope.excluded_hostnames.length} hostname loại trừ</strong><p>{project.scope.excluded_hostnames.join(', ') || 'Chưa khai báo ngoại lệ trong Scope.'}</p></div></Panel></div>
    <Panel title="Lịch sử scan" description="Snapshot Scope và kết quả cũ không thay đổi khi cập nhật project." action={<span className="count-chip">{scans.length} scan</span>}>{history.isError ? <ErrorState error={history.error}/> : <ScanTable scans={scans}/>}</Panel>
    {!project.archived_at && <div className="archive-row"><div><Archive size={18}/><span>Lưu trữ project để ngừng tạo scan mới. Kết quả hiện có vẫn được giữ.</span></div><button className="button button-secondary button-small" onClick={() => setArchive(true)} disabled={active}>Lưu trữ project</button></div>}
    {edit && <ScopeEditor project={project} active={active} onClose={() => setEdit(false)}/>}
    {archive && <Modal title="Lưu trữ project?" description="Project sẽ không nhận scan mới. Lịch sử và báo cáo vẫn truy cập được." onClose={() => setArchive(false)}><div className="modal-body"><strong>{project.name}</strong><p className="mono muted">{project.root_domain}</p>{archiveMutation.isError && <ErrorState error={archiveMutation.error}/>}</div><div className="modal-actions"><button className="button button-secondary" onClick={() => setArchive(false)}>Đóng</button><button className="button button-primary" disabled={archiveMutation.isPending} onClick={() => archiveMutation.mutate({expected_scope_version: project.scope_version, archived: true})}><Archive size={16}/>Xác nhận lưu trữ</button></div></Modal>}
  </>;
}

export function ScanHistoryPage() {
  const projects = useProjects(); const history = useHistory(projects.data?.map(project => project.id) ?? []);
  const [params, setParams] = useSearchParams(); const status = params.get('status') ?? '';
  const filtered = history.data?.filter(scan => !status || scan.status === status) ?? [];
  return <><PageHeader eyebrow="WORKSPACE / SCAN HISTORY" title="Lịch sử scan" description="Theo dõi trạng thái, nguồn lỗi và kết quả của từng lần thu thập."/>
    <div className="stats-grid three-stats"><StatCard label="Tổng số scan" value={history.data?.length ?? 0} detail="Trên toàn workspace" icon={<Activity size={20}/>}/><StatCard label="Đã hoàn tất" value={history.data?.filter(scan => scan.status === 'completed').length ?? 0} detail="Các bước được chọn đã kết thúc" icon={<CircleCheck size={20}/>} tone="teal"/><StatCard label="Đang hoạt động" value={history.data?.filter(scan => !terminal(scan.status)).length ?? 0} detail="Một scan chạy tại một thời điểm" icon={<Clock3 size={20}/>} tone="amber"/></div>
    <Panel title="Tất cả lần chạy" action={<select aria-label="Lọc trạng thái scan" value={status} onChange={event => setParams(event.target.value ? {status: event.target.value} : {})}><option value="">Mọi trạng thái</option><option value="completed">Hoàn tất</option><option value="running">Đang chạy</option><option value="queued">Chờ chạy</option><option value="partial">Một phần</option><option value="failed">Thất bại</option><option value="cancelled">Đã hủy</option></select>}>
      {projects.isPending || history.isPending && Boolean(projects.data?.length) ? <LoadingState/> : projects.isError || history.isError ? <ErrorState error={projects.error ?? history.error} retry={() => {void projects.refetch(); void history.refetch();}}/> : <ScanTable scans={filtered} showProject/>}
    </Panel></>;
}
