/**
 * Domain Knowledge Graph Types
 * Defines the relational ontology for human-AI interactions
 */

export type NodeType = 'Role' | 'Stance' | 'SocialMove' | 'Emotion' | 'Pattern';

// Dimension is the same as type, but explicitly named for Pantheon layered visualization
export type DomainDimension = NodeType;

export type EdgeType = 'LEADS_TO' | 'CONFLICTS_WITH' | 'CO_OCCURS_WITH' | 'IS_TYPE_OF' | 'COMPOSED_OF';

export interface EvidenceSource {
  id: string;
  type: 'paper' | 'dataset' | 'book' | 'other';
  claim: string;
  link: string;
}

export interface AnnotationHints {
  linguisticMarkers?: string[];
  interactionalSignals?: string[];
}

export interface DomainNode {
  id: string;
  type: NodeType;
  label: string;
  description?: string;
  color?: string; // For visualization
  // Dimension for Pantheon layered layout (defaults to type if not specified)
  dimension?: DomainDimension;
  // v2 fields
  facets?: Record<string, any>;
  annotationHints?: AnnotationHints;
  evidenceSources?: EvidenceSource[];
  status?: 'core' | 'experimental';
}

export interface EdgeEvidence {
  sourceId: string;
  support: 'strong' | 'moderate' | 'weak';
  note?: string;
}

export interface EdgeContext {
  channel?: string[];
  topics?: string[];
}

export interface DomainEdge {
  from: string; // node id
  to: string;
  type: EdgeType;
  weight?: number;
  label?: string;
  // v2 fields
  evidence?: EdgeEvidence[];
  context?: EdgeContext;
}

export interface DomainGraph {
  nodes: DomainNode[];
  edges: DomainEdge[];
  version: string;
  schema?: {
    nodeDimensions?: string[];
    edgeTypes?: string[];
    scales?: Record<string, any>;
  };
  metadata?: {
    createdAt: string;
    updatedAt: string;
    description?: string;
    nodeCount?: number;
    edgeCount?: number;
    dimensions?: Record<string, number>;
  };
}

