import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer} from 'node:net';
import {randomBytes} from 'node:crypto';
import EmbeddedPostgres from 'embedded-postgres';

export async function startTestPostgres() {
  if (process.getuid?.() === 0) throw new Error('Chạy DB test bằng user thường; không tạo OS user tự động.');
  const directory = await mkdtemp(join(tmpdir(),'osint-postgres-'));
  const password = randomBytes(24).toString('hex');
  const reservation = createServer();
  await new Promise((resolve,reject) => {reservation.once('error',reject); reservation.listen(0,'127.0.0.1',resolve);});
  const port = reservation.address().port;
  await new Promise(resolve => reservation.close(resolve));
  const diagnostics = [];
  const clean = value => String(value).replaceAll(password,'<REDACTED>').replaceAll(directory,'<TEMP_DB>');
  const server = new EmbeddedPostgres({databaseDir: join(directory,'cluster'),port,user: 'osint_test',password,authMethod: 'scram-sha-256',
    persistent: true,createPostgresUser: false,autoRehydrateSymlinks: true,initdbFlags: ['--locale=C','--encoding=UTF8'],
    postgresFlags: ['-h','127.0.0.1','-k',directory],onLog: () => undefined,onError: value => {diagnostics.push(clean(value)); if (diagnostics.length > 10) diagnostics.shift();}});
  try {await server.initialise(); await server.start();} catch (error) {
    await server.stop().catch(() => undefined); await rm(directory,{recursive: true,force: true});
    throw new Error(`Không khởi động được PostgreSQL test: ${clean(error)} ${diagnostics.join(' ')}`);
  }
  return {config: {host: '127.0.0.1',port,user: 'osint_test',password,database: 'postgres'},
    restart: async duringStopped => {await server.stop(); if (duringStopped) await duringStopped(); await server.start();},
    close: async () => {await server.stop(); await rm(directory,{recursive: true,force: true});}};
}
