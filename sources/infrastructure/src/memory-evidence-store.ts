import {createHash, randomUUID} from 'node:crypto';
import {ContractValidator, DomainError} from '@osint/contracts';
import type {
  ArtifactOwner, ArtifactRef, ContractRecord, EvidenceLine, EvidenceMetadata, EvidenceReader,
  EvidenceRef, FinalizeOptions, InputReader, PipelineArtifactStore, RawSink, RawSinkFactory, RecordEnvelope,
} from '@osint/contracts';

export interface MemoryArtifact {
  readonly ref: ArtifactRef;
  readonly bytes: Uint8Array;
  readonly metadata: EvidenceMetadata;
}
const sha256 = (bytes: Uint8Array): string => createHash('sha256').update(bytes).digest('hex');

// Kho trong RAM chỉ dành cho fixture; không thay Raw Store bền vững của Worker.
export class MemoryEvidenceStore implements PipelineArtifactStore {
  constructor(
    private readonly validator: ContractValidator,
    private readonly now: () => string = () => new Date().toISOString(),
    private readonly backend = new Map<string, MemoryArtifact>(),
    private readonly maxBytes = 50 * 1024 * 1024,
  ) {}

  async createSink(owner: ArtifactOwner): Promise<RawSink> {
    const chunks: Uint8Array[] = [];
    let size = 0;
    let finalized: ArtifactRef | undefined;
    return {
      append: async bytes => {
        if (finalized) throw new DomainError('SINK_CLOSED', 'Không ghi tiếp artifact đã finalize.');
        if (size + bytes.byteLength > this.maxBytes) throw new DomainError('RAW_LIMIT_REACHED', 'Raw vượt giới hạn byte của run.');
        chunks.push(Uint8Array.from(bytes));
        size += bytes.byteLength;
      },
      finalize: async options => {
        if (finalized) return finalized;
        const bytes = Buffer.concat(chunks);
        const ref: ArtifactRef = Object.freeze({...structuredClone(owner), ...options, artifact_id: randomUUID(), sha256: sha256(bytes)});
        this.validator.assert('artifact-ref', ref);
        this.backend.set(ref.artifact_id, {ref, bytes, metadata: Object.freeze({captured_at: this.now(), byte_size: size})});
        finalized = ref;
        return ref;
      },
    };
  }

  readBytes(ref: ArtifactRef): Uint8Array {
    this.validator.assert('artifact-ref', ref);
    const stored = this.backend.get(ref.artifact_id);
    if (!stored || !Object.entries(stored.ref).every(([key, value]) => ref[key as keyof ArtifactRef] === value)) {
      throw new DomainError('EVIDENCE_REF_MISMATCH', 'Artifact không tồn tại hoặc ref không khớp metadata.');
    }
    if (sha256(stored.bytes) !== ref.sha256) throw new DomainError('EVIDENCE_HASH_MISMATCH', 'Byte artifact không khớp hash đã ghi.');
    return Uint8Array.from(stored.bytes);
  }

  async openVerified(ref: ArtifactRef): Promise<EvidenceReader> {
    this.readBytes(ref);
    const assertSameRun = (other: ArtifactRef): void => {
      if (other.scan_id !== ref.scan_id || other.tool_run_id !== ref.tool_run_id || other.artifact_class !== ref.artifact_class) {
        throw new DomainError('EVIDENCE_SCOPE_MISMATCH', 'Reader không được đọc artifact của run khác.');
      }
    };
    const store = this;
    return {
      async *readLines(other: ArtifactRef, signal: AbortSignal): AsyncIterable<EvidenceLine> {
        assertSameRun(other);
        const lines = new TextDecoder('utf-8', {fatal: true}).decode(store.readBytes(other)).split(/\r?\n/);
        for (const [index, text] of lines.entries()) {
          signal.throwIfAborted();
          if (index === lines.length - 1 && text === '') break;
          yield {text, line_number: index + 1};
        }
      },
      async metadata(other: ArtifactRef): Promise<EvidenceMetadata> {
        assertSameRun(other);
        store.readBytes(other);
        return {...store.backend.get(other.artifact_id)!.metadata};
      },
    };
  }

  async writeRecords(owner: ArtifactOwner, envelope: RecordEnvelope, state: FinalizeOptions): Promise<ArtifactRef> {
    this.validator.assert('records', envelope);
    if (owner.artifact_class !== 'derived' || owner.contract_id !== envelope.contract_id || owner.scan_id !== envelope.scan_id ||
        owner.scope_fingerprint !== envelope.scope_fingerprint || state.record_count !== envelope.records.length) {
      throw new DomainError('EVIDENCE_SCOPE_MISMATCH', 'Envelope không khớp owner hoặc record count.');
    }
    const sink = await this.createSink(owner);
    await sink.append(new TextEncoder().encode(JSON.stringify(envelope)));
    return sink.finalize(state);
  }

  async verifyEvidence(ref: EvidenceRef, scanId: string): Promise<void> {
    const artifact = this.backend.get(ref.raw_result_id);
    if (!artifact || artifact.ref.scan_id !== scanId || artifact.ref.tool_run_id !== ref.tool_run_id || artifact.ref.artifact_class !== 'raw') {
      throw new DomainError('EVIDENCE_SCOPE_MISMATCH', 'EvidenceRef không khớp raw/run/scan.');
    }
    this.readBytes(artifact.ref);
  }

  rawSinks(owner: Omit<ArtifactOwner, 'artifact_class' | 'contract_id' | 'schema_version'>): RawSinkFactory {
    return {create: async (_kind: string) => this.createSink({...owner, artifact_class: 'raw', contract_id: null, schema_version: null})};
  }
}

export class BoundInputReader implements InputReader {
  private readonly allowed: ReadonlyMap<string, ArtifactRef>;

  constructor(private readonly store: MemoryEvidenceStore, private readonly scanId: string,
    private readonly scopeFingerprint: string, inputs: readonly ArtifactRef[], private readonly validator: ContractValidator) {
    this.allowed = new Map(inputs.map(ref => [ref.artifact_id, Object.freeze(structuredClone(ref))]));
  }

  async *read(ref: ArtifactRef, signal: AbortSignal): AsyncIterable<ContractRecord> {
    signal.throwIfAborted();
    const allowed = this.allowed.get(ref.artifact_id);
    if (!allowed || !Object.entries(allowed).every(([key, value]) => ref[key as keyof ArtifactRef] === value) ||
        ref.scan_id !== this.scanId || ref.scope_fingerprint !== this.scopeFingerprint || ref.artifact_class !== 'derived') {
      throw new DomainError('INPUT_REF_NOT_GRANTED', 'Ref không được cấp cho step hoặc khác scan/Scope.');
    }
    const envelope: unknown = JSON.parse(new TextDecoder().decode(this.store.readBytes(ref)));
    this.validator.assert('records', envelope);
    if (envelope.scan_id !== this.scanId || envelope.scope_fingerprint !== this.scopeFingerprint ||
        envelope.contract_id !== ref.contract_id || envelope.schema_version !== ref.schema_version || envelope.records.length !== ref.record_count) {
      throw new DomainError('INPUT_REF_NOT_GRANTED', 'Metadata envelope không khớp ref đầu vào.');
    }
    for (const record of envelope.records) {
      signal.throwIfAborted();
      yield structuredClone(record);
    }
  }
}
