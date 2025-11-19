/**
 * Layer Organization Utilities
 * Groups nodes by dimension and provides layer-based organization
 */

import type { DomainGraph } from '../types/domainGraph';
import type { ConversationGraph } from '../types/userGraph';
import type { LayerId, LayerSelection, GraphLayerVisibility } from '../types/layers';
import { LAYER_METADATA } from '../types/layers';

/**
 * Group nodes by their dimension/type
 */
export function groupNodesByLayer(domainGraph: DomainGraph): Record<LayerId, DomainGraph['nodes']> {
  const groups: Record<LayerId, DomainGraph['nodes']> = {
    patterns: [],
    roles: [],
    stances: [],
    moves: [],
    emotions: []
  };

  domainGraph.nodes.forEach(node => {
    // Handle both v0.1 (type) and v0.2 (dimension) schemas
    const nodeType = (node as any).dimension || node.type;
    
    switch (nodeType) {
      case 'Pattern':
        groups.patterns.push(node);
        break;
      case 'Role':
        groups.roles.push(node);
        break;
      case 'Stance':
        groups.stances.push(node);
        break;
      case 'SocialMove':
        groups.moves.push(node);
        break;
      case 'Emotion':
        groups.emotions.push(node);
        break;
    }
  });

  return groups;
}

/**
 * Get active node IDs (nodes with markers in conversation)
 */
export function getActiveNodeIds(conversationGraph: ConversationGraph): Set<string> {
  return new Set(conversationGraph.markers.map(m => m.domainNodeId));
}

/**
 * Create layer selections with active counts
 */
export function createLayerSelections(
  domainGraph: DomainGraph,
  conversationGraph: ConversationGraph
): LayerSelection[] {
  const nodesByLayer = groupNodesByLayer(domainGraph);
  const activeNodeIds = getActiveNodeIds(conversationGraph);

  return Object.entries(nodesByLayer).map(([layerId, nodes]) => {
    const metadata = LAYER_METADATA[layerId as LayerId];
    const activeCount = nodes.filter(n => activeNodeIds.has(n.id)).length;

    return {
      id: layerId as LayerId,
      title: metadata.title,
      description: metadata.description,
      nodeCount: nodes.length,
      activeCount,
      nodes
    };
  });
}

/**
 * Filter nodes by layer visibility
 */
export function filterNodesByVisibility(
  nodes: DomainGraph['nodes'],
  layerId: LayerId,
  visibility: GraphLayerVisibility,
  activeNodeIds: Set<string>
): DomainGraph['nodes'] {
  // Check if layer is visible
  if (!visibility[layerId]) {
    return [];
  }

  // Filter by active only if enabled
  if (visibility.activeOnly) {
    return nodes.filter(n => activeNodeIds.has(n.id));
  }

  return nodes;
}

/**
 * Get default visibility settings
 */
export function getDefaultVisibility(): GraphLayerVisibility {
  return {
    patterns: true,
    roles: true,
    stances: true,
    moves: true,
    emotions: true,
    edges: true,
    trajectory: true,
    activeOnly: false
  };
}

