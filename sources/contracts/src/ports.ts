import type {ArtifactRef, ContractId, ContractRecord, EvidenceRef, NormalizedRecord, Parameters, RecordEnvelope, Scope, Sha256, UUID} from './records.js';
import type {CompiledPlan, PluginManifest} from './pipeline.js';

export interface ScanContext {
  readonly scan_id: UUID;
  readonly tool_run_id: UUID;
  readonly step_id: string;
  readonly scope: Scope;
  readonly scope_fingerprint: Sha256;
  readonly deadline: string;
}
export interface RuntimeDescriptor {readonly runtime_key: string; readonly config: Parameters}
export interface Readiness {
  readonly ready: boolean;
  readonly reason_code: string | null;
  readonly binary_version: string | null;
  readonly capabilities: readonly string[];
  readonly checked_at: string;
}
export interface SafeError {readonly code: string; readonly safe_message: string; readonly retryable: boolean}
export interface ExecutionResult {
  readonly outcome: 'succeeded' | 'failed' | 'cancelled';
  readonly exit_code: number | null;
  readonly duration_ms: number;
  readonly artifacts: readonly ArtifactRef[];
  readonly error: SafeError | null;
  readonly warnings: readonly string[];
  readonly complete: boolean;
  readonly truncated: boolean;
}
export interface InputReader {
  read(ref: ArtifactRef, signal: AbortSignal): AsyncIterable<ContractRecord>;
}
export interface EvidenceLine {readonly text: string; readonly line_number: number}
export interface EvidenceMetadata {readonly captured_at: string; readonly byte_size: number}
export interface EvidenceReader {
  readLines(ref: ArtifactRef, signal: AbortSignal): AsyncIterable<EvidenceLine>;
  metadata(ref: ArtifactRef): Promise<EvidenceMetadata>;
}
export interface FinalizeOptions {
  readonly complete: boolean;
  readonly truncated: boolean;
  readonly record_count: number | null;
}
export interface RawSink {
  append(bytes: Uint8Array): Promise<void>;
  finalize(options: FinalizeOptions): Promise<ArtifactRef>;
}
export type ArtifactOwner = Omit<ArtifactRef, 'artifact_id' | 'sha256' | 'complete' | 'truncated' | 'record_count'>;
export interface RawSinkFactory {create(kind: string): Promise<RawSink>}
export interface EvidenceStore {
  createSink(owner: ArtifactOwner): Promise<RawSink>;
  openVerified(ref: ArtifactRef): Promise<EvidenceReader>;
}
export interface PipelineArtifactStore extends EvidenceStore {
  writeRecords(owner: ArtifactOwner, envelope: RecordEnvelope, state: FinalizeOptions): Promise<ArtifactRef>;
  verifyEvidence(ref: EvidenceRef, scanId: UUID): Promise<void>;
}
export interface ToolExecutionRequest {
  readonly runtime_key: string;
  readonly target: string;
  readonly inputs: readonly ArtifactRef[];
  readonly options: Parameters;
}
export interface HttpExecutionRequest {
  readonly runtime_key: string;
  readonly operation_id: string;
  readonly target: string;
  readonly options: Parameters;
}
export interface ToolRunner {run(request: ToolExecutionRequest, signal: AbortSignal): Promise<ExecutionResult>}
export interface HttpTransport {request(request: HttpExecutionRequest, signal: AbortSignal): Promise<ExecutionResult>}
export interface ExecutionContext {
  readonly scan: ScanContext;
  readonly inputs: readonly ArtifactRef[];
  readonly inputReader: InputReader;
  readonly parameters: Parameters;
  readonly runner: ToolRunner;
  readonly http: HttpTransport;
  readonly rawSink: RawSinkFactory;
  readonly signal: AbortSignal;
}
export interface ParseContext {
  readonly artifacts: readonly ArtifactRef[];
  readonly inputContract: ContractId;
  readonly reader: EvidenceReader;
  readonly signal: AbortSignal;
}
export interface BasePlugin {
  readonly descriptor: PluginManifest;
  preflight(runtime: RuntimeDescriptor): Promise<Readiness>;
  execute(context: ExecutionContext): Promise<ExecutionResult>;
  normalize(context: ParseContext): AsyncIterable<NormalizedRecord>;
}
export interface WorkerSession {readonly session_id: UUID}
export interface WorkerOwner extends WorkerSession {readonly scan_id: UUID; readonly run_epoch: number}
export interface ScanSnapshot {readonly scan_id: UUID; readonly project_id: UUID; readonly scope: Scope; readonly plan: CompiledPlan}
export interface ClaimedScan {readonly scan: ScanSnapshot; readonly owner: WorkerOwner}
export type ScanStatus = 'queued' | 'running' | 'cancelling' | 'completed' | 'partial' | 'failed' | 'cancelled';
export interface ScanView {readonly id: UUID; readonly status: ScanStatus; readonly result_version: number | null}
export interface StepCommit {
  readonly step_id: string;
  readonly status: 'succeeded' | 'failed' | 'cancelled' | 'skipped';
  readonly artifacts: readonly ArtifactRef[];
}
export interface ScanRepository {
  claimNext(session: WorkerSession): Promise<ClaimedScan | null>;
  commitStep(result: StepCommit, owner: WorkerOwner): Promise<void>;
  requestCancel(scanId: UUID): Promise<ScanView>;
}
