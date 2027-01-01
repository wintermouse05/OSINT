import {useEffect, useRef, useState} from 'react';
import {Link, useNavigate, useParams, useSearchParams} from 'react-router-dom';
import {useMutation, useQueryClient} from '@tanstack/react-query';
import {Box, Check, CircleCheck, Globe2, Layers, LoaderCircle, LockKeyhole, Play, ShieldCheck} from 'lucide-react';
import {gateway} from '../data/gateway';
import type {ScanInput} from '../data/types';
import {useProject, useTools} from '../lib/queries';
import {ErrorState, LoadingState, Notice, PageHeader, Panel} from '../components/ui';

export function CreateScanPage() {
  const {projectId = ''} = useParams(); const [params] = useSearchParams();
  const project = useProject(projectId); const tools = useTools(); const navigate = useNavigate(); const client = useQueryClient();
  const [selected, setSelected] = useState<string[]>([]); const [confirmed, setConfirmed] = useState(false);
  const initialized = useRef(false); const submission = useRef<{key: string; payload: string; input: ScanInput} | null>(null);
  useEffect(() => {if (tools.data && !initialized.current) {setSelected(tools.data.filter(tool => tool.ready && tool.projection_supported && tool.parameter_form.status === 'supported' && tool.role === 'collection').map(tool => tool.id)); initialized.current = true;}}, [tools.data]);
  const mutation = useMutation({mutationFn: () => {
    const input: ScanInput = {collection_tool_ids: [...selected].sort(), tool_parameters: {}, enrichment: {dns: false, http: false}, expected_scope_version: project.data!.scope_version, retry_of_scan_id: params.get('retry_of')};
    const payload = JSON.stringify(input);
    if (!submission.current || submission.current.payload !== payload) submission.current = {key: crypto.randomUUID(), payload, input};
    return gateway.createScan(projectId, submission.current.input, submission.current.key);
  }, onSuccess: scan => {client.setQueryData(['scan', scan.id], scan); void client.invalidateQueries({queryKey: ['history']}); navigate(`/scans/${scan.id}`);}});
  if (project.isPending || tools.isPending) return <LoadingState/>;
  if (project.isError || tools.isError) return <ErrorState error={project.error ?? tools.error} retry={() => {void project.refetch(); void tools.refetch();}}/>;
  const data = project.data; const collections = tools.data.filter(tool => tool.role === 'collection');
  const allowed = data.scope.permitted_actions.includes('passive_collection') && !data.archived_at;
  return <><div className="back-crumb"><Link to={`/projects/${projectId}`}>{data.name}</Link><span>/</span><span>Tạo scan</span></div>
    <PageHeader eyebrow="PROJECT / NEW SCAN" title="Cấu hình lần thu thập" description="Chọn nguồn, đọc Scope và xác nhận trước khi chạy."/>
    {mutation.isError && <ErrorState error={mutation.error}/>}
    {!allowed && <Notice tone="warning">Project đã lưu trữ hoặc Scope chưa cấp quyền passive collection. Cập nhật project trước khi chạy.</Notice>}
    <form onSubmit={event => {event.preventDefault(); if (allowed && confirmed && selected.length) mutation.mutate();}} className="create-scan-grid">
      <div><Panel title="Chọn collection" description="Ít nhất một nguồn; các công cụ chạy lần lượt theo Pipeline." action={<span className="tag teal-tag">{selected.length} đã chọn</span>}><div className="tool-picker">
        {collections.map(tool => {
          const ready = tool.ready && tool.projection_supported && tool.parameter_form.status === 'supported';
          const reason = tool.reason ?? tool.parameter_form.reason_code ?? 'Projection chưa được hỗ trợ.';
          return <label key={tool.id} className={`tool-choice ${selected.includes(tool.id) ? 'checked' : ''} ${!ready ? 'disabled' : ''}`}><input type="checkbox" checked={selected.includes(tool.id)} disabled={!ready || mutation.isPending} onChange={event => setSelected(event.target.checked ? [...selected, tool.id] : selected.filter(id => id !== tool.id))}/><span className="tool-choice-icon"><Box size={23}/></span><span className="tool-choice-body"><strong>{tool.display_name}<span className="tag mono">{tool.format}</span></strong><small>{tool.description}</small><span className={ready ? 'choice-ready' : 'muted'}>{ready ? <><CircleCheck size={12}/>Sẵn sàng · v{tool.plugin_version}</> : <><LockKeyhole size={12}/>{reason}</>}</span></span><span className="choice-check">{selected.includes(tool.id) && <Check size={15}/>}</span></label>;
        })}
      </div></Panel>
      <Panel title="Enrichment" description="Các bước bổ sung chỉ chạy khi được cấp quyền và sẵn sàng."><div className="enrichment-options">{tools.data.filter(tool => tool.role === 'enrichment').map(tool => <label className="enrichment-choice" key={tool.id}><span className="enrichment-icon"><Globe2 size={20}/></span><span><strong>{tool.display_name}</strong><small>{tool.reason ?? 'Enrichment chờ nối API/Worker.'}</small></span><input type="checkbox" disabled aria-label={`Bật ${tool.display_name}`}/></label>)}</div></Panel></div>
      <aside className="scan-config-summary"><Panel title="Xác nhận Scope"><div className="scan-target"><Globe2 size={22}/><strong className="mono">{data.root_domain}</strong><span>ATTACK SURFACE</span></div><dl className="detail-list"><div><dt>Project</dt><dd>{data.name}</dd></div><div><dt>Scope version</dt><dd>v{data.scope_version}</dd></div><div><dt>ROE reference</dt><dd className="mono">{data.roe_reference}</dd></div><div><dt>Subdomain</dt><dd>{data.scope.include_subdomains ? 'Bao gồm' : 'Không bao gồm'}</dd></div><div><dt>Collector</dt><dd>{selected.length} nguồn</dd></div><div><dt>DNS / HTTP</dt><dd>Không chạy</dd></div></dl>
      {data.scope.excluded_hostnames.length > 0 && <div className="summary-exclusions"><strong>Hostname loại trừ</strong><p>{data.scope.excluded_hostnames.join(', ')}</p></div>}
      <div className="confirmation-block"><label className="checkbox-row"><input required type="checkbox" checked={confirmed} onChange={event => setConfirmed(event.target.checked)}/><span>Tôi đã đọc Scope và xác nhận quyền thực hiện theo ROE.</span></label><button className="button button-primary full-width" disabled={!confirmed || !selected.length || !allowed || mutation.isPending}>{mutation.isPending ? <LoaderCircle size={17} className="spin"/> : <Play size={17}/>} {mutation.isPending ? 'Đang tạo scan…' : gateway.mode === 'demo' ? 'Chạy scan demo' : 'Chạy scan'}</button><p><ShieldCheck size={13}/>Snapshot Scope và cấu hình được giữ cho lần chạy này.</p></div>
      </Panel><div className="config-footnote"><Layers size={18}/><p>{gateway.mode === 'demo' ? 'Tiến độ được mô phỏng trên trình duyệt. Bộ kết quả và metric lấy từ fixture Core, không có truy vấn ra mạng.' : 'Nếu request bị mất kết nối, gửi lại cùng cấu hình để tra scan đã tạo.'}</p></div></aside>
    </form>
  </>;
}
