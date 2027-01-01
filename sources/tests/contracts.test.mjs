import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {ContractValidator} from '../contracts/dist/index.js';

const validator = new ContractValidator();
const fixtures = JSON.parse(readFileSync(new URL('../contracts/fixtures/contracts.json', import.meta.url), 'utf8'));
const bases = new Map(fixtures.valid.map(item => [item.id, item]));
for (const fixture of fixtures.valid) {
  test(`schema nhận ${fixture.id}`, () => {
    validator.assert(fixture.schema.replace('.schema.json', ''), fixture.data);
  });
}
function parent(document, pointer) {
  const parts = pointer.slice(1).split('/').map(part => part.replaceAll('~1', '/').replaceAll('~0', '~'));
  for (const part of parts.slice(0, -1)) document = document[part];
  return [document, parts.at(-1)];
}
for (const fixture of fixtures.invalid) {
  test(`schema từ chối ${fixture.id}`, () => {
    const base = bases.get(fixture.base);
    const data = structuredClone(base.data);
    for (const [pointer, value] of Object.entries(fixture.set)) {
      const [node, key] = parent(data, pointer); node[key] = value;
    }
    for (const pointer of fixture.remove) {
      const [node, key] = parent(data, pointer); delete node[key];
    }
    assert.throws(() => validator.assert(base.schema.replace('.schema.json', ''), data), {code: 'VALIDATION_ERROR'});
  });
}
