import {useState} from 'react';
import type {FormEvent} from 'react';
import {useMutation, useQueryClient} from '@tanstack/react-query';
import {LoaderCircle, Plus, ShieldCheck} from 'lucide-react';
import {gateway} from '../data/gateway';
import type {Scope} from '../data/types';
import {ErrorState, Modal} from './ui';

export function CreateProjectDialog({onClose, onCreated}: {onClose: () => void; onCreated: (id: string) => void}) {
  const client = useQueryClient();
  const [name, setName] = useState(''); const [domain, setDomain] = useState('');
  const [roe, setRoe] = useState(''); const [operator, setOperator] = useState('operator');
  const [subdomains, setSubdomains] = useState(true); const [confirmed, setConfirmed] = useState(false);
  const mutation = useMutation({mutationFn: () => {
    const scope: Scope = {include_subdomains: subdomains, excluded_hostnames: [], permitted_actions: ['passive_collection'], permitted_private_cidrs: []};
    return gateway.createProject({name, root_domain: domain, roe_reference: roe, confirmed_by: operator, scope});
  }, onSuccess: project => {void client.invalidateQueries({queryKey: ['projects']}); onCreated(project.id);}});
  const submit = (event: FormEvent): void => {event.preventDefault(); if (confirmed) mutation.mutate();};
  return <Modal title="Tạo project mới" description="Xác định mục tiêu và Scope trước khi bắt đầu thu thập." onClose={() => {if (!mutation.isPending) onClose();}}>
    <form onSubmit={submit}><div className="modal-body form-grid">
      {mutation.isError && <ErrorState error={mutation.error}/>}
      <label className="field">Tên project<span className="required">*</span><input autoFocus required maxLength={200} placeholder="Ví dụ: Khảo sát bề mặt tấn công" value={name} onChange={event => setName(event.target.value)}/></label>
      <label className="field">Root domain<span className="required">*</span><input required placeholder="example.test" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={domain} onChange={event => setDomain(event.target.value)}/><small>Nhập hostname, không kèm https://, path hoặc wildcard.</small></label>
      <div className="form-two-col"><label className="field">Tham chiếu ROE<span className="required">*</span><input required maxLength={200} placeholder="ROE-CS2-001" value={roe} onChange={event => setRoe(event.target.value)}/></label><label className="field">Người xác nhận<span className="required">*</span><input required maxLength={100} value={operator} onChange={event => setOperator(event.target.value)}/></label></div>
      <label className="checkbox-card"><input type="checkbox" checked={subdomains} onChange={event => setSubdomains(event.target.checked)}/><span><strong>Bao gồm subdomain</strong><small>Chấp nhận hostname nằm dưới root domain trong Scope.</small></span></label>
      <div className="scope-note"><ShieldCheck size={18}/><span>Project mới cấp quyền <strong>passive collection</strong>. Quyền DNS/HTTP được quản lý riêng trong Scope.</span></div>
      <label className="checkbox-row"><input required type="checkbox" checked={confirmed} onChange={event => setConfirmed(event.target.checked)}/><span>Tôi xác nhận domain và phạm vi thao tác phù hợp với ROE.</span></label>
    </div><div className="modal-actions"><button type="button" className="button button-secondary" disabled={mutation.isPending} onClick={onClose}>Hủy</button><button className="button button-primary" disabled={!confirmed || mutation.isPending}>{mutation.isPending ? <LoaderCircle size={16} className="spin"/> : <Plus size={17}/>}Tạo project</button></div></form>
  </Modal>;
}
