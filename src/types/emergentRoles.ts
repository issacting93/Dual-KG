/**
 * Types for Emergent Role Discovery
 * Roles discovered from conversation data patterns
 */

export interface MarkerProfile {
  roles: Array<{ nodeId: string; weight: number; frequency: number }>;
  stances: Array<{ nodeId: string; weight: number; frequency: number }>;
  moves: Array<{ nodeId: string; weight: number; frequency: number }>;
  emotions: Array<{ nodeId: string; weight: number; frequency: number }>;
  patterns: Array<{ nodeId: string; weight: number; frequency: number }>;
}

export interface DiscoveryMetadata {
  method: 'co_occurrence' | 'temporal' | 'linguistic' | 'hybrid';
  confidence: number; // 0-1, how confident we are this is a real role
  support: number; // How many conversations show this pattern
  stability: number; // 0-1, how consistent across conversations
  discoveredAt: string;
  validated?: boolean;
}

export interface Exemplar {
  conversationId: string;
  utteranceIds: string[];
  similarity: number; // How well this conversation matches the role
  preview?: string; // Text preview
}

export interface EmergentRole {
  id: string;
  label: string;
  description: string;
  markerProfile: MarkerProfile;
  discovery: DiscoveryMetadata;
  exemplars: Exemplar[];
  linguisticFeatures?: {
    commonPhrases: string[];
    pronounUsage?: {
      we?: number;
      i?: number;
      you?: number;
    };
    questionFrequency?: number;
    imperativeFrequency?: number;
  };
}

export interface RoleRelationship {
  source: string; // Role ID
  target: string; // Role ID
  type: 'TRANSITIONS_TO' | 'CO_OCCURS_WITH' | 'CONFLICTS_WITH' | 'SIMILAR_TO';
  frequency: number; // How often this relationship occurs
  strength: number; // 0-1, strength of relationship
  avgTransitionTime?: number; // For transitions, average turns between
}

export interface EmergentRoleGraph {
  roles: EmergentRole[];
  relationships: RoleRelationship[];
  metadata: {
    totalConversations: number;
    discoveryDate: string;
    methods: string[];
  };
}

export interface ConversationMarkerProfile {
  conversationId: string;
  markers: {
    roles: string[];
    stances: string[];
    moves: string[];
    emotions: string[];
    patterns: string[];
  };
  markerCounts: {
    roles: number;
    stances: number;
    moves: number;
    emotions: number;
    patterns: number;
  };
  temporalSequence?: string[]; // Ordered marker IDs over time
}

export interface RoleComparison {
  predefined: {
    id: string;
    label: string;
    dimension: string;
  };
  emergent: Array<{
    role: EmergentRole;
    similarity: number;
  }>;
  differences: {
    markers: string[]; // Markers in emergent but not predefined
    missingMarkers: string[]; // Markers in predefined but not emergent
  };
}

