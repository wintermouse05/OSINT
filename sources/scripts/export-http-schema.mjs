import {mkdirSync, writeFileSync} from 'node:fs';
import {dashboardSchema} from '../contracts/dist/http/index.js';
import {valid} from '../tests/fixtures/http.mjs';

// Hợp đồng HTTP có nguồn trong module thuần; file JSON được xuất để review và dùng ngoài TypeScript.
const directory = new URL('../contracts/http-schemas/', import.meta.url);
mkdirSync(directory, {recursive: true});
writeFileSync(new URL('dashboard.schema.json', directory), JSON.stringify(dashboardSchema, null, 2) + '\n');
writeFileSync(new URL('fixtures.json', directory), JSON.stringify(valid, null, 2) + '\n');
process.stdout.write('Đã xuất schema HTTP v1.1 và fixture, giữ nguyên schema record Core.\n');
