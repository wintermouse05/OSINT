import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const documents = new URL('../../platform/docs/dac-ta-dashboard/detail-design/schemas/', import.meta.url);
const sources = new URL('../contracts/', import.meta.url);
for (const name of ['plugin-manifest', 'pipeline-template', 'artifact-ref', 'records']) {
  assert.equal(readFileSync(new URL(`schemas/${name}.schema.json`, sources), 'utf8'),
    readFileSync(new URL(`${name}.schema.json`, documents), 'utf8'), `Schema ${name} chưa đồng bộ với Detail Design.`);
}
assert.equal(readFileSync(new URL('fixtures/contracts.json', sources), 'utf8'),
  readFileSync(new URL('fixtures.json', documents), 'utf8'), 'Fixture chưa đồng bộ với Detail Design.');
process.stdout.write('Đã đối chiếu 4 schema và bộ fixture với Detail Design.\n');
