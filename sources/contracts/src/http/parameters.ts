import {Ajv2020} from 'ajv/dist/2020.js';
import type {ParameterProjection, ParameterValues, PublicParameterSchema, CreateScanRequest, ToolView} from './types.js';
import {DomainError} from '../error.js';

const ajv = new Ajv2020({strict: true, allErrors: false, ownProperties: true});
const reserved = /^(?:__proto__|constructor|prototype|api_key|token|password|secret|executable|config_path|argv|command|shell|headers|env)$/i;
const fieldKeywords = new Set(['type', 'enum', 'minimum', 'maximum', 'maxLength', 'minLength', 'pattern', 'title', 'description']);
const plainObject = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === 'object' && !Array.isArray(value);

export function projectParameterSchema(schemaId: string, schema: unknown, defaults: unknown): ParameterProjection {
  const unsupported = (): ParameterProjection => ({parameter_schema_id: schemaId, parameter_schema: null,
    parameter_defaults: {}, parameter_form: {status: 'unsupported', reason_code: 'UNSUPPORTED_PARAMETER_SCHEMA'}});
  if (!plainObject(schema) || schema.type !== 'object' || schema.additionalProperties !== false ||
      Object.keys(schema).some(key => !['type', 'additionalProperties', 'properties', 'required'].includes(key))) return unsupported();
  const properties = schema.properties ?? {};
  if (!plainObject(properties) || Object.keys(properties).length > 32 || !plainObject(defaults)) return unsupported();
  if (Object.keys(defaults).some(key => !Object.hasOwn(properties, key) || reserved.test(key))) return unsupported();
  for (const [name, value] of Object.entries(properties)) {
    if (!/^[a-z][a-z0-9_]{0,63}$/.test(name) || reserved.test(name) || !plainObject(value) ||
        Object.keys(value).some(key => !fieldKeywords.has(key))) return unsupported();
    const type = value.type;
    if (!['boolean', 'integer', 'number', 'string'].includes(String(type))) return unsupported();
    if (Array.isArray(value.enum)) {
      if (!value.enum.length || value.enum.length > 100 || value.enum.some(item => typeof item !== (type === 'integer' ? 'number' : type) ||
        (typeof item === 'number' && (!Number.isFinite(item) || (type === 'integer' && !Number.isSafeInteger(item)))) ||
        (typeof item === 'string' && item.length > 4096))) return unsupported();
    } else {
      if ((type === 'number' || type === 'integer') && !(typeof value.minimum === 'number' && Number.isFinite(value.minimum) &&
          typeof value.maximum === 'number' && Number.isFinite(value.maximum) && value.minimum <= value.maximum)) return unsupported();
      if (type === 'string' && !(Number.isSafeInteger(value.maxLength) && Number(value.maxLength) > 0 && Number(value.maxLength) <= 4096)) return unsupported();
    }
    if (type === 'boolean' && typeof defaults[name] !== 'boolean') return unsupported();
    if (value.title !== undefined && (typeof value.title !== 'string' || value.title.length > 100)) return unsupported();
    if (value.description !== undefined && (typeof value.description !== 'string' || value.description.length > 500)) return unsupported();
    if (value.pattern !== undefined && (typeof value.pattern !== 'string' || value.pattern.length > 256)) return unsupported();
  }
  try {
    const publicSchema: PublicParameterSchema = {type: 'object', additionalProperties: false, properties: structuredClone(properties) as PublicParameterSchema['properties']};
    if (schema.required !== undefined) {
      if (!Array.isArray(schema.required) || schema.required.some(key => typeof key !== 'string' || !Object.hasOwn(properties, key))) return unsupported();
      publicSchema.required = [...schema.required] as string[];
    }
    const validate = ajv.compile(publicSchema);
    if (!validate(defaults)) return unsupported();
    return {parameter_schema_id: schemaId, parameter_schema: publicSchema, parameter_defaults: structuredClone(defaults) as ParameterValues,
      parameter_form: {status: 'supported', reason_code: null}};
  } catch {return unsupported();}
}

export function resolvePublicParameters(projection: ParameterProjection, supplied: unknown): ParameterValues {
  if (projection.parameter_form.status !== 'supported' || projection.parameter_schema === null) {
    throw new DomainError('TOOL_NOT_READY', 'Schema tham số chưa được hỗ trợ.');
  }
  const checked = projectParameterSchema(projection.parameter_schema_id, projection.parameter_schema, projection.parameter_defaults);
  if (checked.parameter_form.status !== 'supported' || !plainObject(supplied) ||
      Object.keys(supplied).some(key => reserved.test(key) || !Object.hasOwn(projection.parameter_schema!.properties, key))) {
    throw new DomainError('VALIDATION_ERROR', 'Tham số chứa field không được công bố.');
  }
  // Chỉ ghép default sau kiểm tra public key; validator không tự thêm hoặc ép kiểu giá trị.
  const resolved = {...checked.parameter_defaults, ...supplied};
  if (!ajv.validate(checked.parameter_schema!, resolved)) throw new DomainError('VALIDATION_ERROR', 'Tham số không đúng schema đã đăng ký.');
  return resolved as ParameterValues;
}

export function resolveScanParameters(input: CreateScanRequest, tools: readonly ToolView[]): Record<string, ParameterValues> {
  const supplied = input.tool_parameters ?? {};
  const selected = new Set(input.collection_tool_ids);
  for (const tool of tools) if (tool.role === 'enrichment' &&
    ((tool.output_contract === 'dns_observation/v1' && input.enrichment.dns) ||
     (tool.output_contract === 'http_observation/v1' && input.enrichment.http))) selected.add(tool.id);
  if (Object.keys(supplied).some(id => !selected.has(id))) throw new DomainError('VALIDATION_ERROR', 'Tham số chỉ được chứa tool đã chọn.');
  if (input.enrichment.http && !input.enrichment.dns) throw new DomainError('INVALID_PIPELINE', 'HTTP yêu cầu DNS.');
  if ((input.enrichment.dns && !tools.some(tool => selected.has(tool.id) && tool.output_contract === 'dns_observation/v1')) ||
      (input.enrichment.http && !tools.some(tool => selected.has(tool.id) && tool.output_contract === 'http_observation/v1'))) {
    throw new DomainError('INVALID_PIPELINE', 'Registry thiếu enrichment đã chọn.');
  }
  const values: Record<string, ParameterValues> = {};
  for (const id of selected) {
    const tool = tools.find(item => item.id === id);
    if (!tool?.ready || !tool.projection_supported || tool.parameter_form.status !== 'supported' ||
        (input.collection_tool_ids.includes(id) && tool.role !== 'collection')) throw new DomainError('TOOL_NOT_READY', 'Công cụ hoặc schema chưa sẵn sàng.');
    values[id] = resolvePublicParameters(tool, supplied[id] ?? {});
  }
  return values;
}

export function scanSubmissionPayload(projectId: string, input: CreateScanRequest): string {
  const parameters = Object.fromEntries(Object.entries(input.tool_parameters ?? {}).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)
    .map(([id, values]) => [id, Object.fromEntries(Object.entries(values).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0))]));
  return JSON.stringify({projectId, input: {collection_tool_ids: [...input.collection_tool_ids].sort(), tool_parameters: parameters,
    enrichment: {dns: input.enrichment.dns, http: input.enrichment.http}, expected_scope_version: input.expected_scope_version, retry_of_scan_id: input.retry_of_scan_id}});
}

export async function resolveScanAdmission(projectId: string, input: CreateScanRequest, ports: {
  findReplay: () => Promise<{payload: string; scan_id: string} | null>;
  loadTools: () => Promise<readonly ToolView[]>;
}): Promise<{kind: 'replay'; scan_id: string} | {kind: 'new'; payload: string; parameters: Record<string, ParameterValues>}> {
  const payload = scanSubmissionPayload(projectId, input);
  const replay = await ports.findReplay();
  if (replay) {
    if (replay.payload !== payload) throw new DomainError('IDEMPOTENCY_CONFLICT', 'Key đã dùng với cấu hình khác.');
    return {kind: 'replay', scan_id: replay.scan_id};
  }
  return {kind: 'new', payload, parameters: resolveScanParameters(input, await ports.loadTools())};
}
