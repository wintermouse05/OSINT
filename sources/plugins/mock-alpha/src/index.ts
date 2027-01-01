import {DomainError} from '@osint/contracts';
import type {BasePlugin, ExecutionContext, ParseContext, PluginManifest, Readiness, RuntimeDescriptor} from '@osint/contracts';

export const manifest: PluginManifest = Object.freeze<PluginManifest>({
  id: 'mock-alpha', plugin_version: '1.0.0', plugin_api_version: '1', display_name: 'Mock Alpha JSONL',
  role: 'collection', input_contract: 'domain_seed/v1', output_contract: 'hostname_set/v1',
  required_actions: ['passive_collection'], runtime_key: 'mock-alpha-runtime',
  parameter_schema_id: 'mock-alpha-options/v1', accepts_incomplete_input: false,
});

export class MockAlphaPlugin implements BasePlugin {
  readonly descriptor = manifest;

  async preflight(runtime: RuntimeDescriptor): Promise<Readiness> {
    const ready = runtime.runtime_key === manifest.runtime_key;
    return {ready, reason_code: ready ? null : 'RUNTIME_NOT_GRANTED', binary_version: null,
      capabilities: ['fixture-jsonl'], checked_at: new Date().toISOString()};
  }

  async execute(context: ExecutionContext) {
    const input = context.inputs[0];
    if (!input) throw new DomainError('UPSTREAM_UNAVAILABLE', 'Collector cần domain seed.');
    for await (const seed of context.inputReader.read(input, context.signal)) {
      if (!('root_domain' in seed)) throw new DomainError('PIPELINE_CONTRACT_MISMATCH', 'Input không phải domain seed.');
      return context.runner.run({runtime_key: manifest.runtime_key, target: seed.root_domain,
        inputs: context.inputs, options: context.parameters}, context.signal);
    }
    throw new DomainError('UPSTREAM_UNAVAILABLE', 'Domain seed rỗng.');
  }

  async *normalize(context: ParseContext) {
    for (const ref of context.artifacts) {
      if (!ref.tool_run_id) throw new DomainError('PARSE_ERROR', 'Raw của collector phải có run ID.');
      const metadata = await context.reader.metadata(ref);
      let recordIndex = 0;
      for await (const line of context.reader.readLines(ref, context.signal)) {
        if (!line.text.trim()) continue;
        let parsed: unknown;
        try { parsed = JSON.parse(line.text); }
        catch { throw new DomainError('PARSE_ERROR', `JSONL lỗi cú pháp tại dòng ${line.line_number}.`); }
        if (typeof parsed !== 'object' || parsed === null || !('name' in parsed) || typeof parsed.name !== 'string') {
          throw new DomainError('PARSE_ERROR', `Thiếu field name tại dòng ${line.line_number}.`);
        }
        yield {hostname: parsed.name, observed_at: metadata.captured_at, data_quality: 'complete' as const,
          evidence_refs: [{raw_result_id: ref.artifact_id, tool_run_id: ref.tool_run_id,
            record_index: recordIndex++, line_number: line.line_number, json_pointer: '/name'}]};
      }
    }
  }
}
