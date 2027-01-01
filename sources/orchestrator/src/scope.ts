import {isIP} from 'node:net';
import {domainToASCII} from 'node:url';
import {DomainError} from '@osint/contracts';
import type {Action, Scope} from '@osint/contracts';

export function canonicalHostname(input: string): string {
  if (typeof input !== 'string') throw new DomainError('INVALID_HOSTNAME', 'Hostname phải là chuỗi.');
  const hostname = input.trim().toLowerCase().replace(/\.$/, '');
  if (hostname.includes('*')) throw new DomainError('WILDCARD_RECORD', 'Wildcard không phải hostname để probe.');
  const labels = hostname.split('.');
  if (hostname.length > 253 || isIP(hostname) !== 0 || labels.length < 2 ||
      labels.some(label => label.length > 63 || !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(label)) ||
      domainToASCII(hostname) !== hostname) {
    throw new DomainError('INVALID_HOSTNAME', 'Hostname ASCII hoặc A-label không hợp lệ.');
  }
  return hostname;
}

export function isWithinScope(hostname: string, scope: Scope): boolean {
  const matchesRoot = hostname === scope.root_domain ||
    (scope.include_subdomains && hostname.endsWith(`.${scope.root_domain}`));
  return matchesRoot && !scope.excluded_hostnames.includes(hostname);
}

export function canonicalScope(input: Scope): Scope {
  if (typeof input.include_subdomains !== 'boolean' || !Array.isArray(input.excluded_hostnames) ||
      !Array.isArray(input.permitted_actions) || !Array.isArray(input.permitted_private_cidrs)) {
    throw new DomainError('INVALID_SCOPE', 'Scope phải có đủ các field với đúng kiểu.');
  }
  const actions: readonly Action[] = ['passive_collection', 'dns_resolution', 'http_probe'];
  if (input.permitted_actions.some(action => !actions.includes(action))) {
    throw new DomainError('INVALID_SCOPE', 'Scope chứa action chưa được hỗ trợ.');
  }
  for (const cidr of input.permitted_private_cidrs) {
    const [ip, prefix, extra] = cidr.split('/');
    const family = ip ? isIP(ip) : 0;
    if (!family || extra !== undefined || prefix === undefined || !/^\d+$/.test(prefix) ||
        Number(prefix) > (family === 4 ? 32 : 128)) {
      throw new DomainError('INVALID_SCOPE', 'CIDR trong Scope không hợp lệ.');
    }
  }
  const unique = <T extends string>(values: readonly T[]): T[] => [...new Set(values)].sort();
  return {
    root_domain: canonicalHostname(input.root_domain),
    include_subdomains: input.include_subdomains,
    excluded_hostnames: unique(input.excluded_hostnames.map(canonicalHostname)),
    permitted_actions: unique(input.permitted_actions),
    permitted_private_cidrs: unique(input.permitted_private_cidrs),
  };
}
