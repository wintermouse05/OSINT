import {useState} from 'react';
import {Box, Check, CircleCheck, Clock3, Code2, Layers, Search, ShieldCheck} from 'lucide-react';
import {useTools} from '../lib/queries';
import {EmptyState, ErrorState, LoadingState, Notice, PageHeader, StatCard} from '../components/ui';

export function ToolsPage() {
  const query = useTools(); const [search, setSearch] = useState(''); const [role, setRole] = useState('');
  if (query.isPending) return <LoadingState/>;
  if (query.isError) return <ErrorState error={query.error} retry={() => {void query.refetch();}}/>;
  const tools = query.data.filter(tool => (!role || tool.role === role) && `${tool.display_name} ${tool.description}`.toLowerCase().includes(search.toLowerCase()));
  return <><PageHeader eyebrow="WORKSPACE / TOOL REGISTRY" title="Bộ công cụ" description="Kiểm tra khả năng và trạng thái sẵn sàng trước khi tạo scan."/>
    <div className="stats-grid three-stats"><StatCard label="Đã đăng ký" value={query.data.length} detail="Collection và enrichment" icon={<Box size={20}/>}/><StatCard label="Sẵn sàng sử dụng" value={query.data.filter(tool => tool.ready).length} detail="Có thể chọn khi Scope cho phép" icon={<CircleCheck size={20}/>} tone="teal"/><StatCard label="Chưa sẵn sàng" value={query.data.filter(tool => !tool.ready).length} detail="Xem lý do tại từng công cụ" icon={<Clock3 size={20}/>} tone="amber"/></div>
    <div className="section-title"><div><h2>Registry công cụ</h2><p>Trạng thái sẵn sàng không bảo đảm nguồn bên ngoài luôn truy cập được.</p></div><div className="section-filters"><select aria-label="Lọc vai trò công cụ" value={role} onChange={event => setRole(event.target.value)}><option value="">Mọi vai trò</option><option value="collection">Collection</option><option value="enrichment">Enrichment</option></select><label className="input-with-icon"><Search size={16}/><input aria-label="Tìm công cụ" placeholder="Tìm theo tên công cụ" value={search} onChange={event => setSearch(event.target.value)}/></label></div></div>
    {tools.length ? <div className="tools-grid">{tools.map((tool, index) => <article className={`tool-card ${!tool.ready ? 'tool-unavailable' : ''}`} key={tool.id}><div className="tool-card-header"><span className={`tool-symbol project-icon-${index % 3}`}><Code2 size={25}/></span><span className={`readiness ${tool.ready ? 'ready' : 'not-ready'}`}>{tool.ready ? <Check size={13}/> : <Clock3 size={13}/>} {tool.ready ? 'Sẵn sàng' : 'Chưa bật'}</span></div><h2>{tool.display_name}</h2><p>{tool.description}</p><div className="tool-tags"><span className="tag">{tool.role === 'collection' ? <Layers size={12}/> : <ShieldCheck size={12}/>} {tool.role}</span><span className="tag mono">{tool.format}</span>{tool.plugin_version !== '—' && <span className="tag mono">v{tool.plugin_version}</span>}</div><div className="tool-card-footer">{tool.ready ? <span><CircleCheck size={14}/>Dùng được trong cấu hình scan</span> : <span><Clock3 size={14}/>{tool.reason}</span>}</div></article>)}</div> : <EmptyState title="Không tìm thấy công cụ" description="Thử đổi từ khóa hoặc bộ lọc vai trò."/>}
    <Notice>Công cụ chưa sẵn sàng không thể chọn để chạy. Quyền DNS/HTTP và khả năng enrichment được kiểm tra riêng với collection.</Notice>
  </>;
}
