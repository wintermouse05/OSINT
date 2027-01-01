export type UUID = string;
export type Sha256 = string;
export type UtcInstant = string;
export type Action = 'passive_collection' | 'dns_resolution' | 'http_probe';
export type ContractId = 'domain_seed/v1' | 'hostname_set/v1' | 'dns_observation/v1' | 'http_observation/v1';
export type JsonValue = null | boolean | number | string | JsonValue[] | {[key: string]: JsonValue};
export type Parameters = Readonly<Record<string, JsonValue>>;

export interface Scope {
  readonly root_domain: string;
  readonly include_subdomains: boolean;
  readonly excluded_hostnames: readonly string[];
  readonly permitted_actions: readonly Action[];
  readonly permitted_private_cidrs: readonly string[];
}

export interface EvidenceRef {
  readonly raw_result_id: UUID;
  readonly tool_run_id: UUID;
  readonly record_index: number;
  readonly line_number?: number;
  readonly json_pointer?: string;
}

export interface ArtifactRef {
  readonly artifact_id: UUID;
  readonly scan_id: UUID;
  readonly producer_step_id: string;
  readonly tool_run_id: UUID | null;
  readonly artifact_class: 'raw' | 'derived';
  readonly contract_id: ContractId | null;
  readonly schema_version: '1.0' | null;
  readonly sha256: Sha256;
  readonly scope_fingerprint: Sha256;
  readonly record_count: number | null;
  readonly complete: boolean;
  readonly truncated: boolean;
}

export interface DomainSeedRecord { readonly root_domain: string }
export interface Observation {
  readonly evidence_refs: readonly EvidenceRef[];
  readonly data_quality: 'complete' | 'partial';
}
export interface HostnameRecord extends Observation {
  readonly hostname: string;
  readonly observed_at: UtcInstant;
}
export interface DnsRecord extends Observation {
  readonly query_name: string;
  readonly record_type: 'A' | 'AAAA' | 'CNAME';
  readonly outcome: 'resolved' | 'nxdomain' | 'no_data' | 'timeout' | 'error' | 'blocked';
  readonly values: readonly string[];
  readonly ttl?: number;
  readonly queried_at: UtcInstant;
  readonly resolver_id: string;
}
export interface HttpRecord extends Observation {
  readonly url: string;
  readonly connected_ip: string | null;
  readonly outcome: 'responded' | 'timeout' | 'tls_error' | 'connection_error' | 'blocked';
  readonly status_code: number | null;
  readonly title: string | null;
  readonly technologies: readonly string[];
  readonly redirect_location: string | null;
  readonly observed_at: UtcInstant;
}
export type NormalizedRecord = HostnameRecord | DnsRecord | HttpRecord;
export type ContractRecord = DomainSeedRecord | NormalizedRecord;
export interface RecordEnvelope {
  readonly contract_id: ContractId;
  readonly schema_version: '1.0';
  readonly scan_id: UUID;
  readonly scope_fingerprint: Sha256;
  readonly records: readonly ContractRecord[];
}
