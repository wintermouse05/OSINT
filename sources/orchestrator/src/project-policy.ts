import {BlockList, isIP} from 'node:net';
import type {ProjectScopePolicy, Scope} from '@osint/contracts';
import {canonicalScope} from './scope.js';

export const projectScopePolicy: ProjectScopePolicy = {
  canonicalize: canonicalScope,
  isNarrower(next: Scope, previous: Scope): boolean {
    if (next.root_domain !== previous.root_domain || (!previous.include_subdomains && next.include_subdomains) ||
      previous.excluded_hostnames.some(name => !next.excluded_hostnames.includes(name)) ||
      next.permitted_actions.some(action => !previous.permitted_actions.includes(action))) return false;
    return next.permitted_private_cidrs.every(child => previous.permitted_private_cidrs.some(parent => {
      const [childAddress = '', childPrefix = ''] = child.split('/'); const [parentAddress = '', parentPrefix = ''] = parent.split('/');
      const family = isIP(childAddress);
      if (!family || family !== isIP(parentAddress) || Number(childPrefix) < Number(parentPrefix)) return false;
      const allow = new BlockList(); const type = family === 4 ? 'ipv4' : 'ipv6';
      allow.addSubnet(parentAddress, Number(parentPrefix), type); return allow.check(childAddress, type);
    }));
  },
};
