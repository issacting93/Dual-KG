/**
 * Layer-based visualization types
 * Inspired by Pantheon's layered architecture
 */

import type { DomainGraph } from './domainGraph';

export type LayerId = 'patterns' | 'roles' | 'stances' | 'moves' | 'emotions';

export interface LayerMetadata {
  id: LayerId;
  title: string;
  description: string;
  visualType: 'ring' | 'particles' | 'atmosphere' | 'torus';
  radius?: number;
  color?: string;
}

export interface LayerSelection {
  id: LayerId;
  title: string;
  description: string;
  nodeCount: number;
  activeCount: number; // Nodes with markers in conversation
  nodes: DomainGraph['nodes'];
}

export interface GraphLayerVisibility {
  patterns: boolean;
  roles: boolean;
  stances: boolean;
  moves: boolean;
  emotions: boolean;
  edges: boolean;
  trajectory: boolean;
  activeOnly: boolean; // Only show nodes with markers
}

export const LAYER_METADATA: Record<LayerId, LayerMetadata> = {
  patterns: {
    id: 'patterns',
    title: 'Layer 1 · Patterns',
    description: 'Recurring relational structures composed of roles, stances, and moves',
    visualType: 'torus',
    radius: 20,
    color: '#4169E1'
  },
  roles: {
    id: 'roles',
    title: 'Layer 2 · Roles',
    description: 'Social positions users take toward AI (Help Seeker, Expert, Peer, etc.)',
    visualType: 'ring',
    radius: 12,
    color: '#4A90E2'
  },
  stances: {
    id: 'stances',
    title: 'Layer 3 · Stances',
    description: 'Emotional and interpersonal positioning (Vulnerable, Defensive, Playful, etc.)',
    visualType: 'ring',
    radius: 8,
    color: '#FFB6C1'
  },
  moves: {
    id: 'moves',
    title: 'Layer 4 · Social Moves',
    description: 'Conversational actions (Self-Disclosure, Challenge, Agreement, etc.)',
    visualType: 'particles',
    radius: 5,
    color: '#20B2AA'
  },
  emotions: {
    id: 'emotions',
    title: 'Layer 5 · Emotions',
    description: 'Affective states (Anxious, Frustrated, Hopeful, etc.)',
    visualType: 'atmosphere',
    radius: 3,
    color: '#FFA500'
  }
};

