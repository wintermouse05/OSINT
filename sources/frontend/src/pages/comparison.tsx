import {useQuery} from '@tanstack/react-query';
import {CircleAlert, Clock3, Layers, ShieldCheck} from 'lucide-react';
import {gateway} from '../data/gateway';
import {terminal} from '../data/types';
import {percent, toolName} from '../lib/format';
import {useVisible} from '../lib/queries';
import {EmptyState, ErrorState, LoadingState, Notice, Panel, StatusBadge} from '../components/ui';
import {useScanContext} from './scan';

export function ComparisonPage() {
  const scan = useScanContext(); const visible = useVisible();
  const query = useQuery({queryKey: ['comparison', scan.id, scan.result_version], queryFn: ({signal}) => gateway.getComparison(scan.id, signal), refetchInterval: visible && !terminal(scan.status) ? 2000 : false});
  if (query.isPending) return <LoadingState/>;
  if (!query.data) return <ErrorState error={query.error} retry={() => {void query.refetch();}}/>;
  const comparison = query.data;
  const name = (stepId: string): string => toolName(scan.tool_runs.find(run => run.step_id === stepId)?.tool_id ?? stepId);
  const maxDistinct = Math.max(1, ...comparison.per_collector.map(metric => metric.distinct.value ?? 0));
  const pair = comparison.pairwise[0];
  return <><div className="section-title"><div><h2>So sánh collection</h2><p>Cùng Scope, cùng đơn vị hostname; nguồn lỗi được tách khỏi phép đo đầy đủ.</p></div><span className={`tag ${comparison.source_complete ? 'teal-tag' : 'amber-tag'}`}>{comparison.source_complete ? <ShieldCheck size={13}/> : <CircleAlert size={13}/>} {comparison.source_complete ? 'Đủ nguồn so sánh' : comparison.provisional ? 'Metric tạm thời' : 'Thiếu dữ liệu nguồn'}</span></div>
    {!comparison.source_complete && <Notice tone="warning">Unique contribution đầy đủ chỉ có khi mọi collector được chọn thành công và đủ dữ liệu. N/A không tương đương 0.</Notice>}
    <div className="comparison-grid"><Panel title="Hostname distinct" description="Kết quả đã chuẩn hóa và gộp trùng trong từng nguồn." action={<Layers size={18}/>}><div className="bar-chart" role="img" aria-label="Biểu đồ distinct hostname theo collector">{comparison.per_collector.map((metric, index) => <div className="bar-group" key={metric.step_id}><div className="bar-group-label"><span><i className={`legend-dot ${index % 2 ? 'blue-dot' : 'teal-dot'}`}/>{name(metric.step_id)}</span><strong>{metric.distinct.value ?? 'N/A'}</strong></div><div className="bar-track">{metric.distinct.available ? <div className={`bar-fill ${index % 2 ? 'blue-bar' : ''}`} style={{width: `${(metric.distinct.value ?? 0) / maxDistinct * 100}%`}}/> : <div className="bar-unavailable">Nguồn chưa có tập hợp lệ để so sánh</div>}</div></div>)}<div className="chart-axis"><span>0</span><span>Hostname distinct</span><span>{maxDistinct}</span></div></div><div className="chart-summary"><span>Union có thể so sánh</span><strong>{comparison.comparable_union}<small>hostname</small></strong></div></Panel>
      <Panel title="Pairwise overlap" description={pair ? `${name(pair.left)} và ${name(pair.right)}` : 'Cần ít nhất hai collector.'}>{pair?.overlap.available ? <><div className="venn-chart"><svg viewBox="0 0 340 180" role="img" aria-label={`Overlap ${percent(pair.overlap.value)}, giao ${pair.overlap.numerator}, hợp ${pair.overlap.denominator}`}><circle cx="132" cy="89" r="71" fill="#24ad9b" fillOpacity=".14" stroke="#27b39f" strokeWidth="2"/><circle cx="208" cy="89" r="71" fill="#567be9" fillOpacity=".14" stroke="#6686eb" strokeWidth="2"/><text x="170" y="85" textAnchor="middle" className="venn-value">{pair.overlap.numerator}</text><text x="170" y="108" textAnchor="middle" className="venn-label">shared</text></svg></div><div className="overlap-value"><strong>{percent(pair.overlap.value)}</strong><span>{pair.overlap.numerator} giao / {pair.overlap.denominator} hợp</span></div></> : <EmptyState title="N/A" description={pair?.overlap.reason === 'EMPTY_UNION' ? 'Hai tập cùng rỗng; không xác định tỷ lệ overlap.' : 'Chưa có đủ hai tập collection hoàn chỉnh.'} icon={<Layers size={24}/>}/>}</Panel></div>
    <Panel title="Bảng metric" description="Chart và bảng sử dụng cùng DTO; version metric 1.0."><div className="table-scroll"><table className="data-table"><caption className="sr-only">Metric so sánh các collector</caption><thead><tr><th>COLLECTOR</th><th>TRẠNG THÁI</th><th>DISTINCT</th><th>UNIQUE CONTRIBUTION</th><th>COVERAGE</th></tr></thead><tbody>{comparison.per_collector.map(metric => {
      const run = scan.tool_runs.find(item => item.step_id === metric.step_id);
      return <tr key={metric.step_id}><td><strong>{name(metric.step_id)}</strong></td><td>{run && <StatusBadge status={run.status}/>}</td><td className="metric-cell">{metric.distinct.value ?? 'N/A'}</td><td className="metric-cell">{metric.unique_contribution.value ?? 'N/A'}</td><td><span className={metric.distinct.available ? 'coverage-complete' : 'muted'}>{metric.distinct.available ? 'Tập hoàn chỉnh' : 'Nguồn thiếu hoặc incomplete'}</span></td></tr>;
    })}</tbody></table></div></Panel>
    <div className="project-detail-grid"><Panel title="Ma trận overlap"><div className="table-scroll"><table className="data-table overlap-matrix"><caption className="sr-only">Ma trận pairwise overlap</caption><thead><tr><th>NGUỒN</th>{comparison.per_collector.map(metric => <th key={metric.step_id}>{name(metric.step_id)}</th>)}</tr></thead><tbody>{comparison.per_collector.map(row => <tr key={row.step_id}><th>{name(row.step_id)}</th>{comparison.per_collector.map(column => {
      const cell = comparison.pairwise.find(metric => metric.left === row.step_id && metric.right === column.step_id || metric.right === row.step_id && metric.left === column.step_id);
      return <td key={column.step_id} className={cell?.overlap.available ? 'matrix-value' : 'muted'}>{row.step_id === column.step_id ? '—' : percent(cell?.overlap.value ?? null)}</td>;
    })}</tr>)}</tbody></table></div></Panel><Panel title="Thời gian theo công cụ"><EmptyState title="Chưa có phép đo runtime" description="Run fixture chưa lưu duration theo tool. Giao diện sẽ hiển thị thời gian từ API khi có dữ liệu, không gán bằng 0." icon={<Clock3 size={24}/>}/></Panel></div>
    <Notice>Không suy recall hoặc độ tin cậy chỉ từ overlap. Các nguồn có thể dùng chung provider; một scan không chứng minh reproducibility.</Notice>
  </>;
}
