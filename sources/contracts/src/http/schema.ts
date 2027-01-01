import {executionEventCodes} from './types.js';

type Schema = Record<string, unknown>;
const object = (properties: Record<string, Schema>, required = Object.keys(properties)): Schema => ({type: 'object', properties, required, additionalProperties: false});
const array = (items: Schema, maxItems = 10_000): Schema => ({type: 'array', items, maxItems});
const text = (maxLength = 200): Schema => ({type: 'string', maxLength});
const enumeration = (...values: string[]): Schema => ({type: 'string', enum: values});
const nullable = (schema: Schema): Schema => ({anyOf: [schema, {type: 'null'}]});
const count: Schema = {type: 'integer', minimum: 0, maximum: Number.MAX_SAFE_INTEGER};
const positive: Schema = {...count, minimum: 1};
const bool: Schema = {type: 'boolean'};
const uuid: Schema = {type: 'string', format: 'uuid'};
const instant: Schema = {type: 'string', format: 'date-time', pattern: 'Z$'};
const hash: Schema = {type: 'string', pattern: '^[a-f0-9]{64}$'};
const sequence: Schema = {type: 'string', pattern: '^[1-9][0-9]{0,18}$'};
const code: Schema = {type: 'string', pattern: '^[A-Z][A-Z0-9_]{0,63}$'};
const identifier: Schema = {type: 'string', pattern: '^[a-z][a-z0-9-]{0,63}$'};
const parameterName: Schema = {type: 'string', pattern: '^[a-z][a-z0-9_]{0,63}$'};
const runStatus = enumeration('queued', 'running', 'succeeded', 'failed', 'cancelled', 'skipped');
const scanStatus = enumeration('queued', 'running', 'cancelling', 'completed', 'partial', 'failed', 'cancelled');
const version: Schema = {const: '1.1'};
const ref = (name: string): Schema => ({$ref: `#/$defs/${name}`});
const scalar: Schema = {anyOf: [{type: 'boolean'}, {type: 'number'}, {type: 'string', maxLength: 4096}]};
const parameterValues: Schema = {type: 'object', maxProperties: 32, propertyNames: parameterName, additionalProperties: scalar};
const page = {total: count, page: positive, page_size: {...positive, maximum: 100}};
const component = {status: enumeration('ready', 'degraded', 'unavailable'), reason_code: nullable(code), checked_at: instant};

export const dashboardSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema', $id: 'urn:osint:http:dashboard:1.1',
  $defs: {
    'step': object({step_id: identifier, kind: enumeration('plugin', 'core'), tool_run_id: nullable(uuid), status: runStatus,
      reason_code: nullable(code), started_at: nullable(instant), finished_at: nullable(instant), duration_ms: nullable(count)}),
    'coverage': object({status: enumeration('not_requested', 'pending', 'running', 'completed', 'partial', 'failed', 'cancelled', 'skipped'),
      eligible: count, checked: count, blocked: count, positive: nullable(count), reason_code: nullable(code)}),
    'report-capability': object({can_export: bool, report_kind: nullable(enumeration('results', 'diagnostic')), reason_code: nullable(code)}),
    'tool-run': object({id: uuid, step_id: identifier, tool_id: identifier, status: runStatus, plugin_version: text(32),
      duration_ms: nullable(count), execution_duration_ms: nullable(count), distinct: count, error_code: nullable(code), complete: bool,
      rejected: {type: 'object', maxProperties: 64, propertyNames: {type: 'string', pattern: '^[A-Za-z0-9_:-]{1,64}$'}, additionalProperties: count}}),
    'public-parameter-schema': object({type: {const: 'object'}, additionalProperties: {const: false},
      properties: {type: 'object', maxProperties: 32, propertyNames: parameterName, additionalProperties: {type: 'object'}},
      required: {...array(parameterName, 32), uniqueItems: true}}, ['type', 'additionalProperties', 'properties']),
    'tool': object({view_schema_version: version, id: identifier, display_name: text(), description: text(500), role: enumeration('collection', 'enrichment'),
      ready: bool, reason: nullable(text(500)), plugin_version: text(32), plugin_api_version: {const: '1'}, format: text(32),
      input_contract: enumeration('domain_seed/v1', 'hostname_set/v1', 'dns_observation/v1'),
      output_contract: enumeration('hostname_set/v1', 'dns_observation/v1', 'http_observation/v1'), registry_revision: text(100), projection_supported: bool,
      parameter_schema_id: text(100), parameter_schema: nullable(ref('public-parameter-schema')), parameter_defaults: parameterValues,
      parameter_form: object({status: enumeration('supported', 'unsupported'), reason_code: nullable(code)})}),
    'tools': array(ref('tool'), 100),
    'scope': object({include_subdomains: bool, excluded_hostnames: array(text(253)),
      permitted_actions: {...array(enumeration('passive_collection', 'dns_resolution', 'http_probe'), 3), uniqueItems: true}, permitted_private_cidrs: array(text(64), 100)}),
    'scan': object({view_schema_version: version, id: uuid, project_id: uuid, project_name: text(), root_domain: text(253), status: scanStatus, phase: text(32),
      created_at: instant, started_at: nullable(instant), finished_at: nullable(instant), scope_snapshot: ref('scope'), scope_version: positive, roe_reference: text(),
      collection_tool_ids: {...array(identifier, 100), minItems: 1, uniqueItems: true}, tool_runs: array(ref('tool-run'), 102), steps: array(ref('step'), 103),
      progress: object({total_steps: count, terminal_steps: count}), final_event_sequence: nullable(sequence), result_version: nullable(positive), provisional: bool,
      report_capability: ref('report-capability'), summary: object({observed_assets_total: count, comparable_union: count, dns_checked: count, http_responded: count,
        source_complete: bool, coverage: object({dns: ref('coverage'), http: ref('coverage')})}), plan_hash: hash, warnings: array(text(500), 100)}),
    'scan-page': object({...page, items: array(ref('scan'), 100), provisional: bool, result_version: nullable(positive)}),
    'runtime': object({runs: array(object({tool_run_id: uuid, step_id: identifier, tool_id: identifier, status: runStatus, duration_ms: nullable(count),
      execution_duration_ms: nullable(count), completed: bool, reason_code: nullable(code)}), 102),
      timing: object({queue_wait_ms: nullable(count), scan_duration_ms: nullable(count), end_to_end_ms: nullable(count), timing_reason_code: nullable(code)})}),
    'metric': object({value: nullable({type: 'number', minimum: 0}), numerator: nullable(count), denominator: nullable(count), available: bool, reason: nullable(code)}),
    'comparison': object({view_schema_version: version, metric_schema_version: text(32), source_complete: bool, comparable_union: count, observed_assets_total: count,
      per_collector: array(object({step_id: identifier, distinct: ref('metric'), unique_contribution: ref('metric')}), 100),
      pairwise: array(object({left: identifier, right: identifier, overlap: ref('metric')})), provisional: bool, runtime: ref('runtime')}),
    'health': object({view_schema_version: version, status: component.status!, checked_at: instant,
      components: object({api: object(component), db: object(component), worker: object({...component, heartbeat_at: nullable(instant), age_ms: nullable(count), registry_match: bool}),
        storage: object({...component, free_bytes: nullable(count), minimum_free_bytes: count})})}),
    'queue': object({view_schema_version: version, ...page, queued_count: {...count, maximum: 10}, active_count: {...count, maximum: 1}, queue_capacity: {const: 10}, observed_at: instant,
      items: array(object({scan_id: uuid, project_id: uuid, project_name: text(), root_domain: text(253), scope_version: positive,
        status: enumeration('queued', 'running', 'cancelling'), created_at: instant, started_at: nullable(instant)}), 100)}),
    'event': object({id: uuid, sequence, occurred_at: instant, event_class: enumeration('execution', 'verification'), code: enumeration(...executionEventCodes, 'EVIDENCE_VERIFIED'),
      level: enumeration('info', 'warning', 'error'), step_id: nullable(identifier), tool_run_id: nullable(uuid), safe_message: text(500),
      data: object({reason_code: code, status: enumeration('queued', 'running', 'cancelling', 'succeeded', 'failed', 'cancelled', 'skipped', 'completed', 'partial'),
        accepted: count, distinct: count, rejected: count, old_scope_version: positive, new_scope_version: positive, artifact_id: uuid, operation_id: uuid,
        outcome: enumeration('verified', 'missing', 'hash_mismatch', 'io_error')}, [])}),
    'events': object({view_schema_version: version, items: array(ref('event'), 100), next_after_sequence: nullable(sequence), observed_at: instant}),
    'evidence-item': object({artifact_id: uuid, producer_step_id: identifier, tool_run_id: nullable(uuid), class: enumeration('raw', 'derived'), kind: text(64),
      byte_size: count, expected_sha256: hash, complete: bool, truncated: bool,
      verification_status: enumeration('not_checked', 'verified', 'missing', 'hash_mismatch', 'io_error'), verification_checked_at: nullable(instant)}),
    'evidence': object({view_schema_version: version, ...page, items: array(ref('evidence-item'), 100)}),
    'create-scan': object({collection_tool_ids: {...array(identifier, 100), minItems: 1, uniqueItems: true},
      tool_parameters: {type: 'object', maxProperties: 102, propertyNames: identifier, additionalProperties: parameterValues},
      enrichment: object({dns: bool, http: bool}), expected_scope_version: positive, retry_of_scan_id: nullable(uuid)}, ['collection_tool_ids', 'enrichment', 'expected_scope_version', 'retry_of_scan_id']),
    'scan-accepted': object({id: uuid, project_id: uuid, status: scanStatus, phase: text(32), created_at: instant,
      status_url: {type: 'string', pattern: '^/api/v1/scans/[a-fA-F0-9-]{36}$'}}),
    'report-accepted': object({report_id: uuid}),
    'report-file': object({sha256: hash, byte_size: {...positive, maximum: 10 * 1024 * 1024}, url: {type: 'string', pattern: '^/api/v1/reports/[a-fA-F0-9-]{36}/download\\?format=(html|json)$'}}),
    'report-metadata': object({view_schema_version: version, id: uuid, scan_id: uuid, report_kind: enumeration('results', 'diagnostic'), result_version: positive,
      created_at: instant, snapshot_sha256: hash, files: object({html: ref('report-file'), json: ref('report-file')})}),
    'report-list': array(ref('report-metadata'), 1000),
    'asset': object({id: uuid, scan_id: uuid, hostname: text(253), ip_addresses: array({anyOf: [{type: 'string', format: 'ipv4'}, {type: 'string', format: 'ipv6'}]}, 100),
      data_quality: enumeration('complete', 'partial'), last_observed_at: instant,
      sources: array(object({tool_id: identifier, tool_run_id: uuid, evidence_refs: array(object({raw_result_id: uuid, tool_run_id: uuid, record_index: count,
        line_number: positive, json_pointer: text(1000)}, ['raw_result_id', 'tool_run_id', 'record_index']))}), 100),
      dns_observations: array(object({record_type: enumeration('A', 'AAAA', 'CNAME'), values: array(text(253)),
        outcome: enumeration('resolved', 'nxdomain', 'no_data', 'timeout', 'error', 'blocked'), queried_at: instant})),
      http_observations: array(object({url: text(2048), connected_ip: nullable({anyOf: [{type: 'string', format: 'ipv4'}, {type: 'string', format: 'ipv6'}]}),
        status_code: nullable({type: 'integer', minimum: 100, maximum: 599}), title: nullable(text(1000)),
        outcome: enumeration('responded', 'timeout', 'tls_error', 'connection_error', 'blocked'), observed_at: instant}))}),
    'report-model': object({view_schema_version: version, report_id: uuid, report_kind: enumeration('results', 'diagnostic'), data_mode: enumeration('demo', 'api'),
      created_at: instant, scan: ref('scan'), assets: array(ref('asset')), comparison: ref('comparison'), limitations: array(text(1000), 100)}),
    'report-wrapper': object({model: ref('report-model'), snapshot_sha256: hash}),
    'events-query': object({after_sequence: {type: 'string', pattern: '^(0|[1-9][0-9]{0,18})$'}, limit: {...positive, maximum: 100},
      level: enumeration('info', 'warning', 'error'), code: enumeration(...executionEventCodes, 'EVIDENCE_VERIFIED')}, []),
    'queue-query': object({page: positive, page_size: {...positive, maximum: 100}, project_id: uuid}, []),
    'evidence-query': object({page: positive, page_size: {...positive, maximum: 100}}, []),
    'error': object({error: object({code, message: text(500), details: array(object({field: text(100), tool_id: identifier,
      expected_scope_version: positive, current_scope_version: positive}, []), 100), request_id: text(100)})}),
  },
};
export type HttpSchemaName = keyof typeof dashboardSchema.$defs;
