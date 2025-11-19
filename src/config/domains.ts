/**
 * Domain Configuration System
 * Defines different domain types and their configurations
 */

import type { DomainGraph } from '../types/domainGraph';
import interactionDomainKG from '../data/domainKG-v2.json';
import socialRolesDomainKG from '../data/socialRolesDomainKG.json';

export interface DomainConfig {
  id: string;
  name: string;
  description: string;
  domainGraph: DomainGraph;
  route: string;
  icon: string;
  color: string;
  focus: string; // What this domain analyzes
}

export const DOMAINS: Record<string, DomainConfig> = {
  interaction: {
    id: 'interaction',
    name: 'Interaction Archaeology',
    description: 'Analyze human-AI interactions: roles, stances, moves, emotions, and patterns',
    domainGraph: interactionDomainKG as DomainGraph,
    route: '/interaction',
    icon: '🔬',
    color: '#2563EB',
    focus: 'Human-AI interaction patterns and dynamics'
  },
  socialRoles: {
    id: 'socialRoles',
    name: 'Emergent Social Roles',
    description: 'Discover and analyze emergent social roles from chat conversations',
    domainGraph: socialRolesDomainKG as DomainGraph,
    route: '/social-roles',
    icon: '👥',
    color: '#8B5CF6',
    focus: 'Social roles that emerge from conversation patterns'
  }
};

export function getDomainById(id: string): DomainConfig | null {
  return DOMAINS[id] || null;
}

export function getDomainByRoute(route: string): DomainConfig | null {
  return Object.values(DOMAINS).find(d => d.route === route) || null;
}

export function getAllDomains(): DomainConfig[] {
  return Object.values(DOMAINS);
}

