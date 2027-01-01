import {randomUUID} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {DomainError} from '@osint/contracts';
import type {CreateProject, PatchProject, ProjectRecord, ProjectScopePolicy, Scope} from '@osint/contracts';
import type {PostgresDatabase, SqlClient} from './database.js';

interface ProjectRow {
  id: string; name: string; root_domain: string; scope_json: Scope; scope_version: number; roe_reference: string;
  confirmed_by: string; confirmed_at: Date; created_at: Date; updated_at: Date; archived_at: Date | null;
}
export function projectRecord(row: ProjectRow): ProjectRecord {
  return {id: row.id,name: row.name,root_domain: row.root_domain,scope_version: row.scope_version,roe_reference: row.roe_reference,confirmed_by: row.confirmed_by,
    scope: row.scope_json, confirmed_at: row.confirmed_at.toISOString(), created_at: row.created_at.toISOString(),
    updated_at: row.updated_at.toISOString(), archived_at: row.archived_at?.toISOString() ?? null};
}
export async function lockedProject(client: SqlClient, id: string): Promise<ProjectRecord> {
  const result = await client.query<ProjectRow>('SELECT * FROM projects WHERE id=$1 FOR UPDATE', [id]);
  if (!result.rows[0]) throw new DomainError('NOT_FOUND', 'Không tìm thấy project.'); return projectRecord(result.rows[0]);
}
const same = isDeepStrictEqual;
function field(value: string, maximum: number): string {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > maximum || /[\x00-\x1f]/.test(value)) throw new DomainError('VALIDATION_ERROR', 'Metadata project không hợp lệ.');
  return value.trim();
}
export class PostgresProjectRepository {
  constructor(private readonly database: PostgresDatabase, private readonly policy: ProjectScopePolicy) {}
  async create(input: CreateProject): Promise<ProjectRecord> {
    if (!input.scope || typeof input.scope !== 'object') throw new DomainError('VALIDATION_ERROR','Thiếu Scope hợp lệ.');
    const scope = this.policy.canonicalize(input.scope);
    return this.database.transaction(async client => {
      const result = await client.query<ProjectRow>(`INSERT INTO projects(id,name,root_domain,scope_json,roe_reference,confirmed_by,confirmed_at,created_at,updated_at)
        VALUES ($1,$2,$3,$4,$5,$6,now(),now(),now()) RETURNING *`, [randomUUID(), field(input.name,200), scope.root_domain, JSON.stringify(scope), field(input.roe_reference,200), field(input.confirmed_by,100)]);
      return projectRecord(result.rows[0]!);
    });
  }
  get(id: string): Promise<ProjectRecord> {return this.database.transaction(async client => {
    const result = await client.query<ProjectRow>('SELECT * FROM projects WHERE id=$1', [id]);
    if (!result.rows[0]) throw new DomainError('NOT_FOUND', 'Không tìm thấy project.'); return projectRecord(result.rows[0]);
  });}
  patch(id: string, input: PatchProject): Promise<ProjectRecord> {
    if (!Number.isSafeInteger(input.expected_scope_version) || input.expected_scope_version < 1) throw new DomainError('VALIDATION_ERROR', 'Thiếu Scope version hợp lệ.');
    if (Object.keys(input).some(key => !['expected_scope_version','name','scope','roe_reference','confirmed_by','archived'].includes(key)) ||
      Object.keys(input).length < 2 || (input.archived !== undefined && input.archived !== true) || ('scope' in input && !input.scope)) throw new DomainError('VALIDATION_ERROR', 'PATCH project không hợp lệ.');
    return this.database.transaction(async client => {
      const previous = await lockedProject(client, id);
      if (previous.scope_version !== input.expected_scope_version) throw new DomainError('SCOPE_VERSION_CHANGED', 'Scope đã đổi; cần đọc và xác nhận lại.');
      const scope = input.scope ? this.policy.canonicalize(input.scope) : previous.scope;
      const name = input.name !== undefined ? field(input.name,200) : previous.name;
      const roe = input.roe_reference !== undefined ? field(input.roe_reference,200) : previous.roe_reference;
      const confirmed = input.confirmed_by !== undefined ? field(input.confirmed_by,100) : previous.confirmed_by;
      const scopeChanged = !same(scope, previous.scope); const authChanged = scopeChanged || roe !== previous.roe_reference || confirmed !== previous.confirmed_by;
      if ((scopeChanged || roe !== previous.roe_reference) && input.confirmed_by === undefined) throw new DomainError('VALIDATION_ERROR', 'Thay Scope/ROE cần người xác nhận.');
      const history = await client.query<{active: boolean}>('SELECT status IN (\'queued\',\'running\',\'cancelling\') AS active FROM scans WHERE project_id=$1', [id]);
      if (history.rowCount && scope.root_domain !== previous.root_domain) throw new DomainError('PROJECT_TARGET_IMMUTABLE', 'Root domain bất biến sau scan đầu.');
      const metadataChanged = name !== previous.name || roe !== previous.roe_reference || Boolean(input.archived && !previous.archived_at);
      if (history.rows.some(row => row.active) && (metadataChanged || !this.policy.isNarrower(scope, previous.scope))) throw new DomainError('PROJECT_HAS_ACTIVE_SCAN', 'Khi có scan active chỉ được thu hẹp Scope.');
      if (!scopeChanged && !authChanged && !metadataChanged) return previous;
      const result = await client.query<ProjectRow>(`UPDATE projects SET name=$2,root_domain=$3,scope_json=$4,roe_reference=$5,confirmed_by=$6,
        scope_version=scope_version+$7,confirmed_at=CASE WHEN $8 THEN now() ELSE confirmed_at END,updated_at=now(),
        archived_at=CASE WHEN $9 THEN COALESCE(archived_at,now()) ELSE archived_at END WHERE id=$1 RETURNING *`,
      [id,name,scope.root_domain,JSON.stringify(scope),roe,confirmed,authChanged ? 1 : 0,authChanged,input.archived === true]);
      return projectRecord(result.rows[0]!);
    });
  }
}
