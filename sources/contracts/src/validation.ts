import {readFileSync} from 'node:fs';
import {Ajv2020} from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import type {ValidateFunction} from 'ajv';
import type {ArtifactRef, RecordEnvelope} from './records.js';
import type {PipelineTemplate, PluginManifest} from './pipeline.js';
import {DomainError} from './error.js';

export const schemaFiles = ['plugin-manifest', 'pipeline-template', 'artifact-ref', 'records'] as const;
export type SchemaName = typeof schemaFiles[number];

export class ContractValidator {
  // Schema dùng type ở cấp cha; giữ validation nhưng bỏ cảnh báo type lặp trong nhánh if/then.
  private readonly ajv = new Ajv2020({allErrors: true, strict: true, strictRequired: false, strictTypes: false});
  private readonly validators = new Map<string, ValidateFunction>();

  constructor() {
    addFormats.default(this.ajv);
    for (const name of schemaFiles) {
      const schema: object = JSON.parse(readFileSync(new URL(`../schemas/${name}.schema.json`, import.meta.url), 'utf8'));
      this.validators.set(name, this.ajv.compile(schema));
    }
  }

  assert(name: 'plugin-manifest', value: unknown): asserts value is PluginManifest;
  assert(name: 'pipeline-template', value: unknown): asserts value is PipelineTemplate;
  assert(name: 'artifact-ref', value: unknown): asserts value is ArtifactRef;
  assert(name: 'records', value: unknown): asserts value is RecordEnvelope;
  assert(name: SchemaName, value: unknown): void;
  assert(name: SchemaName, value: unknown): void {
    const validate = this.validators.get(name);
    if (!validate || !validate(value)) {
      // Chỉ xuất vị trí và keyword, tránh đưa giá trị từ nguồn vào lỗi UI.
      const locations = validate?.errors?.map(error => `${error.instancePath || '/'}:${error.keyword}`).join(', ');
      throw new DomainError('VALIDATION_ERROR', `Dữ liệu không đúng schema ${name}: ${locations ?? 'không có validator'}`);
    }
  }

  assertParameters(schema: object, value: unknown): void {
    const validate = this.ajv.compile(schema);
    if (!validate(value)) throw new DomainError('VALIDATION_ERROR', 'Tham số Plugin không đúng schema đã đăng ký.');
  }
}
