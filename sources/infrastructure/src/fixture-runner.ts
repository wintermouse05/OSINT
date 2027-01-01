import {DomainError} from '@osint/contracts';
import type {ExecutionResult, HttpTransport, RawSinkFactory, ToolExecutionRequest, ToolRunner} from '@osint/contracts';

export interface RuntimeFixture {
  readonly body: string;
  readonly outcome?: 'succeeded' | 'failed';
  readonly complete?: boolean;
  readonly truncated?: boolean;
  readonly error_code?: string;
}

export class FixtureToolRunner implements ToolRunner {
  constructor(private readonly fixtures: ReadonlyMap<string, RuntimeFixture>, private readonly sinks: RawSinkFactory,
    private readonly allowedRuntime: string, private readonly allowedTarget: string) {}

  async run(request: ToolExecutionRequest, signal: AbortSignal): Promise<ExecutionResult> {
    signal.throwIfAborted();
    if (request.runtime_key !== this.allowedRuntime || request.target !== this.allowedTarget) {
      throw new DomainError('RUNTIME_NOT_GRANTED', 'Runtime hoặc target không được cấp cho step.');
    }
    const fixture = this.fixtures.get(request.runtime_key);
    if (!fixture) throw new DomainError('TOOL_NOT_READY', 'Chưa đăng ký fixture cho runtime.');
    const started = performance.now();
    const sink = await this.sinks.create('fixture-output');
    const outcome = fixture.outcome ?? 'succeeded';
    const truncated = fixture.truncated ?? false;
    const complete = outcome === 'succeeded' && !truncated && (fixture.complete ?? true);
    await sink.append(new TextEncoder().encode(fixture.body));
    const artifact = await sink.finalize({complete, truncated, record_count: null});
    return {outcome, exit_code: outcome === 'succeeded' ? 0 : 1, duration_ms: performance.now() - started,
      artifacts: [artifact], error: outcome === 'succeeded' ? null : {code: fixture.error_code ?? 'FIXTURE_SOURCE_FAILED', safe_message: 'Nguồn giả lập báo lỗi.', retryable: false},
      warnings: complete ? [] : ['SOURCE_INCOMPLETE'], complete, truncated};
  }
}

export class DisabledHttpTransport implements HttpTransport {
  async request(): Promise<never> {
    throw new DomainError('CAPABILITY_UNAVAILABLE', 'Transport mạng chưa được bật trong mốc giả lập.');
  }
}
