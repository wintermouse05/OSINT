import {readFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {ContractValidator, DomainError} from '@osint/contracts';
import type {BasePlugin, CompileRequest, RegistrySnapshot, Scope} from '@osint/contracts';
import {CollectionPipelineExecutor, DefaultPipelineCompiler, canonicalScope, compareCollectors, hashCanonical} from '@osint/core';
import type {PipelinePorts} from '@osint/core';
import {BoundInputReader, DisabledHttpTransport, FixtureToolRunner, MemoryEvidenceStore} from '@osint/infrastructure';
import type {RuntimeFixture} from '@osint/infrastructure';
import {MockAlphaPlugin, manifest as alpha} from '@osint/plugin-mock-alpha';
import {MockBetaPlugin, manifest as beta} from '@osint/plugin-mock-beta';

export interface FixtureOptions {
  readonly alpha?: RuntimeFixture;
  readonly beta?: RuntimeFixture;
  readonly maxHosts?: number;
  readonly now?: () => string;
}

export function createFixtureRuntime(options: FixtureOptions = {}) {
  const validator: ContractValidator = new ContractValidator();
  const template: unknown = JSON.parse(readFileSync(new URL('../../pipelines/mock-collection.json', import.meta.url), 'utf8'));
  validator.assert('pipeline-template', template);
  const scope: Scope = canonicalScope({root_domain: 'example.test', include_subdomains: true,
    excluded_hostnames: [], permitted_actions: ['passive_collection'], permitted_private_cidrs: []});
  const registry: RegistrySnapshot = {revision: 'fixture-registry/v1', plugins: [alpha, beta].map(manifest => ({
    manifest, parser_version: '1.0.0', parameter_schema: {type: 'object', additionalProperties: false},
    defaults: {}, timeout_ms: 300_000, config_fingerprint: hashCanonical({runtime_key: manifest.runtime_key}),
  }))};
  const request: CompileRequest = {template, scope, collection_tool_ids: [alpha.id, beta.id],
    tool_parameters: {}, enrichment: {dns: false, http: false}};
  const fixtures = new Map<string, RuntimeFixture>([
    [alpha.runtime_key, options.alpha ?? {body: readFileSync(new URL('../../plugins/mock-alpha/fixtures/success.jsonl', import.meta.url), 'utf8')}],
    [beta.runtime_key, options.beta ?? {body: readFileSync(new URL('../../plugins/mock-beta/fixtures/success.csv', import.meta.url), 'utf8')}],
  ]);
  const factories = new Map<string, () => BasePlugin>([
    [`${alpha.id}@${alpha.plugin_version}`, () => new MockAlphaPlugin()],
    [`${beta.id}@${beta.plugin_version}`, () => new MockBetaPlugin()],
  ]);
  const now = options.now ?? (() => new Date().toISOString());
  const store = new MemoryEvidenceStore(validator, now);
  const ports: PipelinePorts = {
    scan_id: randomUUID(), store, now, createId: randomUUID,
    resolvePlugin(id, version) {
      const factory = factories.get(`${id}@${version}`);
      if (!factory) throw new DomainError('PLUGIN_VERSION_UNAVAILABLE', 'Không có factory đúng version.');
      return factory();
    },
    createContext(scan, step, inputs, signal) {
      const rawSink = store.rawSinks({scan_id: scan.scan_id, producer_step_id: scan.step_id,
        tool_run_id: scan.tool_run_id, scope_fingerprint: scan.scope_fingerprint});
      return {scan, inputs, parameters: step.parameters, signal, rawSink,
        inputReader: new BoundInputReader(store, scan.scan_id, scan.scope_fingerprint, inputs, validator),
        runner: new FixtureToolRunner(fixtures, rawSink, step.runtime_key, scan.scope.root_domain),
        http: new DisabledHttpTransport()};
    },
  };
  const compiler = new DefaultPipelineCompiler(validator);
  const executor = new CollectionPipelineExecutor(validator, options.maxHosts);
  const run = async (signal = new AbortController().signal) => {
    const plan = compiler.compile(request, registry);
    const result = await executor.run(plan, request.scope, ports, signal);
    return {plan, result, comparison: compareCollectors(result.steps)};
  };
  return {validator, scope, registry, request, store, ports, compiler, executor, run};
}
