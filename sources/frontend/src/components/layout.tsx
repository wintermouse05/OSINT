import {useEffect, useRef, useState} from 'react';
import {Link, NavLink, Outlet, useLocation, useNavigate} from 'react-router-dom';
import {Activity, Box, CircleHelp, Command, Crosshair, FlaskConical, FolderKanban, LayoutDashboard, Menu, Search, ShieldCheck, X} from 'lucide-react';
import {gateway} from '../data/gateway';
import {useProjects} from '../lib/queries';
import {Modal} from './ui';

export function AppLayout() {
  const [mobile, setMobile] = useState(false);
  const [help, setHelp] = useState(false);
  const [search, setSearch] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const projects = useProjects();
  useEffect(() => {setMobile(false);}, [location.pathname]);
  useEffect(() => {
    const listener = (event: KeyboardEvent): void => {if ((event.ctrlKey || event.metaKey) && event.key === 'k') {event.preventDefault(); searchRef.current?.focus();}};
    window.addEventListener('keydown', listener); return () => window.removeEventListener('keydown', listener);
  }, []);
  const section = location.pathname.startsWith('/tools') ? 'Công cụ' : location.pathname.startsWith('/scans') ? 'Scan & kết quả' : 'Projects';
  return <div className="app-shell">
    <a className="skip-link" href="#main-content">Đến nội dung chính</a>
    {mobile && <button className="sidebar-backdrop" aria-label="Đóng điều hướng" onClick={() => setMobile(false)}/>}
    <aside className={`sidebar ${mobile ? 'is-open' : ''}`} aria-label="Điều hướng chính">
      <Link to="/projects" className="brand"><span className="brand-icon"><Crosshair size={27}/></span><span>OSINT<span className="brand-light">LAB</span><small>ATTACK SURFACE WORKSPACE</small></span></Link>
      <div className="workspace-selector"><span className="workspace-avatar">L</span><span><strong>Lab cá nhân</strong><small>Local workspace</small></span><span className="workspace-count">01</span></div>
      <div className="nav-label">KHÔNG GIAN LÀM VIỆC</div>
      <nav className="main-nav">
        <NavLink to="/projects"><LayoutDashboard size={19}/><span>Projects</span><span className="nav-count">{projects.data?.filter(project => !project.archived_at).length ?? '—'}</span></NavLink>
        <NavLink to="/scans"><Activity size={19}/><span>Lịch sử scan</span></NavLink>
        <NavLink to="/tools"><Box size={19}/><span>Công cụ</span></NavLink>
      </nav>
      <div className="sidebar-note"><div className="sidebar-note-icon"><ShieldCheck size={21}/></div><strong>Phạm vi được xác nhận</strong><p>Mỗi scan gắn với một Scope và tham chiếu ROE riêng.</p></div>
      <div className="sidebar-bottom"><button className="help-button" onClick={() => setHelp(true)}><CircleHelp size={18}/>Hướng dẫn sử dụng</button><div className="operator"><span className="operator-avatar">OP</span><div><strong>Người vận hành</strong><small>Một máy lab · một workspace</small></div></div></div>
    </aside>
    <div className="workspace-main">
      <header className="topbar"><div className="topbar-crumb"><button className="icon-button mobile-menu" aria-label="Mở điều hướng" onClick={() => setMobile(true)}><Menu size={21}/></button><FolderKanban size={17}/><span>Workspace</span><span className="crumb-slash">/</span><strong>{section}</strong></div>
        <form className="global-search" role="search" onSubmit={event => {event.preventDefault(); navigate(`/projects?q=${encodeURIComponent(search)}`);}}><Search size={17}/><input ref={searchRef} aria-label="Tìm project trong workspace" placeholder="Tìm project, domain…" value={search} onChange={event => setSearch(event.target.value)}/><kbd><Command size={11}/> K</kbd></form>
        <div className="topbar-mode"><FlaskConical size={15}/><span>{gateway.mode === 'demo' ? 'DEMO WORKSPACE' : 'LOCAL API'}</span></div>
      </header>
      <main id="main-content" tabIndex={-1}><div className="content-wrap">
        {gateway.mode === 'demo' && <div className="demo-banner"><span><FlaskConical size={15}/><strong>Chế độ demo</strong><span className="banner-divider"/>Dữ liệu giả lập · không gửi truy vấn đến mục tiêu.</span><span className="demo-storage">Lưu trên trình duyệt</span></div>}
        <Outlet/>
        <footer className="page-footer"><span>OSINT LAB <span className="footer-slash">/</span> Local research workspace</span><span><ShieldCheck size={13}/> Scope · Provenance · Evidence</span></footer>
      </div></main>
    </div>
    {help && <Modal title="Bắt đầu với OSINT Lab" description="Các bước sử dụng workspace cục bộ." onClose={() => setHelp(false)}><div className="modal-body help-content"><p><strong>Tạo project</strong> với domain, Scope và tham chiếu ROE. Project chứa lịch sử các lần scan độc lập.</p><p><strong>Chạy scan</strong> bằng collector sẵn sàng. Trong demo, Mock Alpha và Mock Beta dùng fixture; DNS/HTTP và tool thật chưa được bật.</p><p><strong>Xem kết quả</strong> theo từng scan: assets, provenance, metric và trạng thái nguồn. Scan lỗi hoặc thiếu nguồn có nhãn và N/A.</p><p><strong>Xuất báo cáo</strong> HTML/JSON khi scan terminal và có dữ liệu. Snapshot đã tạo giữ nguyên khi project thay đổi.</p><p className="muted">Bản demo lưu dữ liệu ở trình duyệt hiện tại; đây chưa phải kho bằng chứng hoặc kết quả thực nghiệm OSINT.</p></div><div className="modal-actions"><button className="button button-primary" onClick={() => setHelp(false)}><X size={16}/>Đã hiểu</button></div></Modal>}
  </div>;
}
