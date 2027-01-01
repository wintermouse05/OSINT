import {Check, CircleAlert, Clock3, LoaderCircle, Workflow} from 'lucide-react';
import type {Scan} from '../data/types';
import {toolName} from '../lib/format';
import {pipelineSteps} from '../lib/scan-view';
import {Panel, StatusBadge} from './ui';
import './scan-pipeline.css';

export function ScanPipeline({scan}: {scan: Scan}) {
  const steps = pipelineSteps(scan);
  const finished = steps.filter(step => ['succeeded', 'failed', 'cancelled', 'skipped'].includes(step.status)).length;
  return <Panel title="Tiến trình Pipeline" description="Số bước kết thúc được tính từ trạng thái, không dự đoán theo thời gian."
    action={<span className="tag">{finished} / {steps.length} bước kết thúc</span>}>
    <div className="pipeline-track">{steps.map(step => {
      const run = scan.tool_runs.find(item => item.id === step.tool_run_id);
      const Icon = step.status === 'succeeded' ? Check : step.status === 'running' ? LoaderCircle
        : step.status === 'failed' ? CircleAlert : step.kind === 'core' ? Workflow : Clock3;
      return <div className={`pipeline-step pipeline-${step.status}`} key={step.step_id} data-step-id={step.step_id}>
        <span className="pipeline-node"><Icon size={20} className={step.status === 'running' ? 'spin' : ''}/></span>
        <strong>{step.kind === 'core' ? 'Normalize & merge' : run ? toolName(run.tool_id) : step.step_id}</strong>
        <small>{step.kind === 'core' ? 'Giữ Provenance' : step.step_id}</small>
        <StatusBadge status={step.status}/>
        {step.reason_code && <small className="pipeline-caption mono">{step.reason_code}</small>}
      </div>;
    })}</div>
  </Panel>;
}
