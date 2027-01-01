import {useEffect, useRef} from 'react';
import type {ReactNode} from 'react';
import {CircleAlert, CircleCheck, CircleDashed, CircleX, LoaderCircle, Search, X} from 'lucide-react';
import type {ScanStatus, RunStatus} from '../data/types';

const statusLabels: Record<string, string> = {completed: 'Hoàn tất', succeeded: 'Thành công', partial: 'Một phần',
  failed: 'Thất bại', cancelled: 'Đã hủy', cancelling: 'Đang hủy', queued: 'Chờ chạy', running: 'Đang chạy', skipped: 'Bỏ qua', unknown: 'Chưa xác định'};
export function StatusBadge({status}: {status: ScanStatus | RunStatus | 'unknown'}) {
  const Icon = ['completed', 'succeeded'].includes(status) ? CircleCheck : ['running', 'cancelling'].includes(status) ? LoaderCircle : status === 'failed' ? CircleX : status === 'partial' ? CircleAlert : CircleDashed;
  return <span className={`status-badge status-${status}`}><Icon size={13} className={['running', 'cancelling'].includes(status) ? 'spin' : ''}/>{statusLabels[status]}</span>;
}
export function PageHeader({eyebrow, title, description, actions}: {eyebrow: string; title: string; description?: string; actions?: ReactNode}) {
  useEffect(() => {document.title = `${title} · OSINT Lab`;}, [title]);
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{description && <p>{description}</p>}</div><div className="page-actions">{actions}</div></div>;
}
export function Panel({title, description, action, children, className = ''}: {title?: string; description?: string; action?: ReactNode; children: ReactNode; className?: string}) {
  return <section className={`panel ${className}`}>{title && <header className="panel-heading"><div><h2>{title}</h2>{description && <p>{description}</p>}</div>{action}</header>}{children}</section>;
}
export function ErrorState({error, retry}: {error: unknown; retry?: () => void}) {
  const message = error instanceof Error ? error.message : 'Không tải được dữ liệu. Vui lòng thử lại.';
  return <div className="error-state" role="alert"><CircleAlert size={20}/><div><strong>Không thể hoàn thành thao tác</strong><p>{message}</p>{retry && <button type="button" className="button button-small button-secondary" onClick={retry}>Thử lại</button>}</div></div>;
}
export function LoadingState({label = 'Đang tải dữ liệu…'}: {label?: string}) {
  return <div className="loading-state" role="status"><LoaderCircle size={24} className="spin"/><span>{label}</span><div className="skeleton-line"/><div className="skeleton-line short"/></div>;
}
export function EmptyState({title, description, action, icon}: {title: string; description: string; action?: ReactNode; icon?: ReactNode}) {
  return <div className="empty-state"><div className="empty-icon">{icon ?? <Search size={26}/>}</div><h3>{title}</h3><p>{description}</p>{action}</div>;
}
export function Modal({title, description, onClose, children}: {title: string; description?: string; onClose: () => void; children: ReactNode}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const previous = document.activeElement;
    dialog.current?.showModal();
    const current = dialog.current;
    return () => {current?.close(); if (previous instanceof HTMLElement && previous.isConnected) previous.focus();};
  }, []);
  return <dialog ref={dialog} className="modal" aria-labelledby="modal-title" onCancel={event => {event.preventDefault(); onClose();}}
    onClick={event => {if (event.target === dialog.current) {const rect = dialog.current.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();}}}>
    <div className="modal-header"><div><span className="eyebrow">OSINT WORKSPACE</span><h2 id="modal-title">{title}</h2>{description && <p>{description}</p>}</div><button className="icon-button" aria-label="Đóng hộp thoại" onClick={onClose}><X size={19}/></button></div>{children}
  </dialog>;
}
export function Notice({children, tone = 'info'}: {children: ReactNode; tone?: 'info' | 'warning'}) {
  return <div className={`notice notice-${tone}`}><CircleAlert size={17}/><div>{children}</div></div>;
}
export function StatCard({label, value, detail, icon, tone = 'teal'}: {label: string; value: ReactNode; detail: ReactNode; icon: ReactNode; tone?: string}) {
  return <div className="stat-card"><div className="stat-top"><span>{label}</span><span className={`stat-icon ${tone}`}>{icon}</span></div><strong className="stat-value">{value}</strong><span className="stat-detail">{detail}</span></div>;
}
