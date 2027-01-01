import {randomUUID} from 'node:crypto';
import {Pool} from 'pg';
import type {PoolClient, PoolConfig} from 'pg';
import {DomainError} from '@osint/contracts';
import type {WorkerSession} from '@osint/contracts';

export type SqlClient = PoolClient;
export class WorkerLease implements WorkerSession {
  readonly session_id = randomUUID();
  private alive = true;
  private released = false;
  private tail: Promise<unknown> = Promise.resolve();
  constructor(private readonly client: PoolClient) {
    client.on('error', () => {this.alive = false;});
    client.on('end', () => {this.alive = false;});
  }
  run<T>(operation: (client: PoolClient) => Promise<T>): Promise<T> {
    const result = this.tail.then(async () => {
      if (!this.alive) throw new DomainError('WORKER_UNAVAILABLE', 'Phiên Worker không còn giữ connection.');
      return operation(this.client);
    });
    this.tail = result.catch(() => undefined); return result;
  }
  async close(): Promise<void> {
    if (this.released) return;
    await this.tail;
    if (this.released) return;
    this.released = true;
    if (this.alive) {
      try {await this.client.query('SELECT pg_advisory_unlock(61001)');} finally {this.alive = false; this.client.release(true);}
    } else this.client.release(true);
  }
}

export class PostgresDatabase {
  readonly pool: Pool;
  private closed = false;
  private readonly leases = new Map<string, WorkerLease>();
  constructor(config: PoolConfig, readonly schema = 'public') {
    if (!/^[a-z][a-z0-9_]{0,62}$/.test(schema)) throw new DomainError('INVALID_CONFIGURATION', 'Tên schema không hợp lệ.');
    this.pool = new Pool({...config, max: config.max ?? 8, connectionTimeoutMillis: config.connectionTimeoutMillis ?? 3000});
    this.pool.on('error', () => undefined);
  }
  private async execute<T>(client: PoolClient, operation: (client: PoolClient) => Promise<T>, createSchema = false): Promise<T> {
    try {
      await client.query('BEGIN');
      if (createSchema) await client.query(`CREATE SCHEMA IF NOT EXISTS "${this.schema}"`);
      await client.query(`SET LOCAL search_path TO "${this.schema}", pg_catalog`);
      await client.query("SET LOCAL lock_timeout = '5s'");
      await client.query("SET LOCAL statement_timeout = '15s'");
      const result = await operation(client); await client.query('COMMIT'); return result;
    } catch (error) {
      try {await client.query('ROLLBACK');} catch { /* Connection lỗi sẽ bị loại khỏi pool. */ }
      const code = typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : '';
      if (/^(08|57P0|ECONN|EPIPE)/.test(code)) throw new DomainError('DB_UNAVAILABLE','Connection PostgreSQL đã gián đoạn.');
      throw error;
    }
  }
  async transaction<T>(operation: (client: PoolClient) => Promise<T>, createSchema = false): Promise<T> {
    let client: PoolClient;
    try {client = await this.pool.connect();} catch {throw new DomainError('DB_UNAVAILABLE', 'Không kết nối được PostgreSQL.');}
    try {return await this.execute(client, operation, createSchema);} finally {client.release();}
  }
  async acquireWorker(): Promise<WorkerLease> {
    const client = await this.pool.connect();
    try {
      const result = await client.query<{locked: boolean}>('SELECT pg_try_advisory_lock(61001) AS locked');
      if (!result.rows[0]?.locked) throw new DomainError('WORKER_BUSY', 'Một Worker khác đang giữ quyền thực thi.');
      const lease = new WorkerLease(client); this.leases.set(lease.session_id, lease); return lease;
    } catch (error) {client.release(true); throw error;}
  }
  workerTransaction<T>(session: WorkerSession, operation: (client: PoolClient) => Promise<T>): Promise<T> {
    const lease = this.leases.get(session.session_id);
    if (!lease) return Promise.reject(new DomainError('OWNER_MISMATCH', 'Phiên Worker không do connection này cấp.'));
    // Ghi Worker trên chính connection giữ advisory lock; mất lease làm transaction rollback ở DB.
    return lease.run(client => this.execute(client, operation));
  }
  async close(): Promise<void> {if (this.closed) return; this.closed = true; for (const lease of this.leases.values()) await lease.close(); await this.pool.end();}
}
