import {Link} from 'react-router-dom';
import {Activity, Clock3, FolderOpen} from 'lucide-react';
import type {Scan} from '../data/types';
import {dateTime, shortId} from '../lib/format';
import {EmptyState, StatusBadge} from './ui';

export function ScanTable({scans, showProject = false}: {scans: Scan[]; showProject?: boolean}) {
  if (!scans.length) return <EmptyState title="Chưa có lần scan nào" description="Chạy scan đầu tiên để thu thập và so sánh kết quả trong Scope." icon={<Activity size={27}/>}/>;
  return <div className="table-scroll"><table className="data-table scan-table"><caption className="sr-only">Lịch sử scan</caption><thead><tr><th>SCAN</th>{showProject && <th>PROJECT / DOMAIN</th>}<th>TRẠNG THÁI</th><th>ASSETS</th><th>NGUỒN</th><th>THỜI ĐIỂM TẠO</th><th><span className="sr-only">Thao tác</span></th></tr></thead><tbody>
    {scans.map(scan => <tr key={scan.id}><td><Link to={`/scans/${scan.id}`} className="scan-id"><span className="scan-row-icon"><Activity size={16}/></span><span className="mono">SCN-{shortId(scan.id)}</span></Link>{!showProject && <small className="cell-subtext">Scope v{scan.scope_version}</small>}</td>{showProject && <td><span className="cell-title">{scan.project_name}</span><small className="cell-subtext mono">{scan.root_domain}</small></td>}<td><StatusBadge status={scan.status}/></td><td className="numeric-cell">{scan.summary.observed_assets_total}<small className="cell-subtext">{scan.provisional ? 'Tạm thời' : 'Quan sát được'}</small></td><td><span className="source-dots">{scan.tool_runs.map((run, index) => <span key={run.id} className={`source-letter source-${index}`} title={run.tool_id}>{run.tool_id.replace('mock-', '').slice(0, 1).toUpperCase()}</span>)}</span><small className="cell-subtext">{scan.tool_runs.length} collector</small></td><td><span className="table-date"><Clock3 size={13}/>{dateTime(scan.created_at, true)}</span></td><td><Link className="table-open" to={`/scans/${scan.id}`} aria-label={`Mở scan ${shortId(scan.id)}`}><FolderOpen size={17}/></Link></td></tr>)}
  </tbody></table></div>;
}
