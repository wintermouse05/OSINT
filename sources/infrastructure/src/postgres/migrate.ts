import {readFileSync, readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {DomainError} from '@osint/contracts';
import type {PostgresDatabase} from './database.js';

export async function migrate(database: PostgresDatabase, directory = new URL('../../migrations/', import.meta.url)): Promise<void> {
  await database.transaction(async client => {
    await client.query('SELECT pg_advisory_xact_lock(61003)');
    await client.query('CREATE TABLE IF NOT EXISTS schema_migrations (version text PRIMARY KEY, checksum char(64) NOT NULL, applied_at timestamptz NOT NULL DEFAULT now())');
    const filenames = readdirSync(directory).filter(name => /^\d{3}-[a-z0-9-]+\.sql$/.test(name)).sort();
    const applied = await client.query<{version: string; checksum: string}>('SELECT version, checksum FROM schema_migrations ORDER BY version');
    for (const row of applied.rows) if (!filenames.includes(row.version)) throw new DomainError('MIGRATION_MISMATCH', 'Migration đã áp dụng không còn trong bộ source.');
    for (const filename of filenames) {
      const sql = readFileSync(new URL(filename, directory), 'utf8');
      const checksum = createHash('sha256').update(sql).digest('hex');
      const previous = applied.rows.find(row => row.version === filename);
      if (previous) {if (previous.checksum !== checksum) throw new DomainError('MIGRATION_MISMATCH', 'Checksum migration đã thay đổi.'); continue;}
      await client.query(sql); await client.query('INSERT INTO schema_migrations(version, checksum) VALUES ($1,$2)', [filename, checksum]);
    }
  }, true);
}
