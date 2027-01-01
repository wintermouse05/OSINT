import {DomainError} from '@osint/contracts';
import type {BasePlugin, ExecutionContext, ParseContext, PluginManifest, Readiness, RuntimeDescriptor} from '@osint/contracts';

export const manifest: PluginManifest = Object.freeze<PluginManifest>({
  id: 'mock-beta', plugin_version: '1.0.0', plugin_api_version: '1', display_name: 'Mock Beta CSV',
  role: 'collection', input_contract: 'domain_seed/v1', output_contract: 'hostname_set/v1',
  required_actions: ['passive_collection'], runtime_key: 'mock-beta-runtime',
  parameter_schema_id: 'mock-beta-options/v1', accepts_incomplete_input: false,
});

export class MockBetaPlugin implements BasePlugin {
  readonly descriptor = manifest;

  async preflight(runtime: RuntimeDescriptor): Promise<Readiness> {
    const ready = runtime.runtime_key === manifest.runtime_key;
    return {ready, reason_code: ready ? null : 'RUNTIME_NOT_GRANTED', binary_version: null,
      capabilities: ['fixture-csv'], checked_at: new Date().toISOString()};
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
      let header = false;
      for await (const line of context.reader.readLines(ref, context.signal)) {
        if (!header) {
          if (line.text !== 'hostname') throw new DomainError('PARSE_ERROR', 'Header CSV giả lập phải là hostname.');
          header = true;
          continue;
        }
        if (!line.text.trim()) continue;
        // Fixture CSV chỉ có một cột hostname; không nhận quoting hay delimiter khác.
        if (line.text.includes(',') || line.text.includes('"')) throw new DomainError('PARSE_ERROR', `CSV sai format tại dòng ${line.line_number}.`);
        yield {hostname: line.text, observed_at: metadata.captured_at, data_quality: 'complete' as const,
          evidence_refs: [{raw_result_id: ref.artifact_id, tool_run_id: ref.tool_run_id, record_index: recordIndex++, line_number: line.line_number}]};
      }
      if (!header) throw new DomainError('PARSE_ERROR', 'CSV thiếu header.');
    }
  }
}
