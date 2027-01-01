import assert from 'node:assert/strict';
import test from 'node:test';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {checkSpecifier, checkWorkspace} from '../scripts/check-boundaries.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
test('dependency graph của workspace hợp lệ', () => assert.deepEqual(checkWorkspace(), []));
test('chặn Core kéo framework/Plugin/DB và Plugin gọi Plugin khác', () => {
  const core = {name: '@osint/core', dir: resolve(root, 'orchestrator'), dependencies: {'@nestjs/core': '*', pg: '*', '@osint/contracts': 'workspace:*'}};
  for (const dependency of ['@nestjs/core', 'pg', '@osint/plugin-mock-alpha', '@osint/contracts/dist/ports.js', 'node:fs']) {
    assert.ok(checkSpecifier(core, dependency, resolve(core.dir, 'src/index.ts')));
  }
  assert.equal(checkSpecifier(core, '@osint/contracts', resolve(core.dir, 'src/index.ts')), null);
  const plugin = {name: '@osint/plugin-mock-alpha', dir: resolve(root, 'plugins/mock-alpha'), dependencies: {axios: '*'}};
  for (const dependency of ['@osint/plugin-mock-beta', 'axios', 'node:http', '../../../orchestrator/src/index.ts']) {
    assert.ok(checkSpecifier(plugin, dependency, resolve(plugin.dir, 'src/index.ts')));
  }
});
test('frontend chỉ được dùng public HTTP export, contract HTTP không kéo Node runtime', () => {
  const frontend = {name: '@osint/frontend', dir: resolve(root, 'frontend'), dependencies: {'@osint/contracts': 'workspace:*'}};
  assert.equal(checkSpecifier(frontend, '@osint/contracts/http', resolve(frontend.dir, 'src/index.ts')), null);
  for (const name of ['@osint/contracts', '@osint/contracts/dist/http/index.js', 'node:fs']) assert.ok(checkSpecifier(frontend, name, resolve(frontend.dir, 'src/index.ts')));
  const contracts = {name: '@osint/contracts', dir: resolve(root, 'contracts')};
  assert.ok(checkSpecifier(contracts, 'node:fs', resolve(contracts.dir, 'src/http/index.ts')));
  assert.ok(checkSpecifier(contracts, '../validation.js', resolve(contracts.dir, 'src/http/index.ts')));
});
