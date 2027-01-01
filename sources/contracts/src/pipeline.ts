import type {Action, ContractId, Parameters, Scope, Sha256} from './records.js';

export interface PluginManifest {
  readonly id: string;
  readonly plugin_version: string;
  readonly plugin_api_version: '1';
  readonly display_name: string;
  readonly role: 'collection' | 'enrichment';
  readonly input_contract: Exclude<ContractId, 'http_observation/v1'>;
  readonly output_contract: Exclude<ContractId, 'domain_seed/v1'>;
  readonly required_actions: readonly Action[];
  readonly runtime_key: string;
  readonly parameter_schema_id: string;
  readonly accepts_incomplete_input: boolean;
}
export interface PluginStep {
  readonly id: string;
  readonly plugin_id: string;
  readonly input_from: string;
}
export interface MergeStep {
  readonly id: string;
  readonly operation: 'core.merge-hostnames/v1';
  readonly input_from: readonly string[];
  readonly dependency_policy: 'allow_partial_union';
}
export type TemplateStep = PluginStep | MergeStep;
export interface PipelineTemplate {
  readonly id: string;
  readonly version: string;
  readonly steps: readonly TemplateStep[];
}
export interface PluginRegistration {
  readonly manifest: PluginManifest;
  readonly parser_version: string;
  readonly parameter_schema: object;
  readonly defaults: Parameters;
  readonly timeout_ms: number;
  readonly config_fingerprint: Sha256;
}
export interface RegistrySnapshot {
  readonly revision: string;
  readonly plugins: readonly PluginRegistration[];
}
export interface CompileRequest {
  readonly template: PipelineTemplate;
  readonly scope: Scope;
  readonly collection_tool_ids: readonly string[];
  readonly tool_parameters: Readonly<Record<string, Parameters>>;
  readonly enrichment: {readonly dns: boolean; readonly http: boolean};
}
export interface CompiledPluginStep {
  readonly id: string;
  readonly kind: 'plugin';
  readonly plugin_id: string;
  readonly plugin_version: string;
  readonly plugin_api_version: '1';
  readonly parser_version: string;
  readonly record_schema_version: '1.0';
  readonly role: 'collection' | 'enrichment';
  readonly input_from: readonly string[];
  readonly input_contract: ContractId;
  readonly output_contract: ContractId;
  readonly required_actions: readonly Action[];
  readonly runtime_key: string;
  readonly parameters: Parameters;
  readonly config_fingerprint: Sha256;
  readonly timeout_ms: number;
  readonly accepts_incomplete_input: boolean;
}
export interface CompiledMergeStep extends MergeStep {
  readonly kind: 'merge';
  readonly input_contract: 'hostname_set/v1';
  readonly output_contract: 'hostname_set/v1';
}
export type CompiledStep = CompiledPluginStep | CompiledMergeStep;
export interface CompiledPlan {
  readonly pipeline_id: string;
  readonly pipeline_version: string;
  readonly registry_revision: string;
  readonly scope_fingerprint: Sha256;
  readonly steps: readonly CompiledStep[];
  readonly plan_hash: Sha256;
}
export interface PipelineCompiler {
  compile(request: CompileRequest, registry: RegistrySnapshot): CompiledPlan;
}
