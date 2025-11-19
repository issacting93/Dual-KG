/**
 * Graph Layout Utilities
 * Multiple layout algorithms for organizing domain graph nodes
 */

import type { DomainGraph, DomainDimension } from '../types/domainGraph';
import { logger } from './logger';
import { 
  generateRingLayout, 
  generateSpiralLayout, 
  generateTorusLayout 
} from './parametricLayout';

// Pantheon layer configuration removed - now defined inline in generatePantheonLayout

export type LayoutType = 'rings' | 'force' | 'circle' | 'spiral' | 'torus' | 'grid' | 'hierarchical' | 'pantheonLayers' | 'karbandi';

export interface NodePosition {
  [nodeId: string]: [number, number, number];
}

export interface LayoutConfig {
  type?: LayoutType;
  centerRadius?: number;
  spacing?: number;
  verticalSpacing?: number;
  forceStrength?: number;
  iterations?: number;
  // Karbandi-specific parameters
  divisions?: number; // Number of angular divisions (n)
  k?: number; // Connection distance for karbandi chords
  baseRadius?: number; // Radius of innermost ring
  radiusStep?: number; // Spacing between rings
}

/**
 * Force-directed layout (physics-based)
 * Nodes repel each other, edges attract
 */
export function generateForceLayout(
  domainGraph: DomainGraph,
  config: LayoutConfig = {}
): NodePosition {
  const positions: NodePosition = {};
  const iterations = config.iterations || 100;
  const forceStrength = config.forceStrength || 0.1;
  const coolingFactor = 0.95;
  
  // Initialize positions randomly
  const nodes = domainGraph.nodes;
  const nodeMap = new Map<string, { x: number; y: number; z: number; vx: number; vy: number; vz: number }>();
  
  nodes.forEach((node, i) => {
    const angle = (i / nodes.length) * Math.PI * 2;
    const radius = 5;
    nodeMap.set(node.id, {
      x: Math.cos(angle) * radius,
      y: Math.random() * 2 - 1,
      z: Math.sin(angle) * radius,
      vx: 0,
      vy: 0,
      vz: 0
    });
  });

  // Force simulation
  for (let iter = 0; iter < iterations; iter++) {
    // Reset forces
    nodeMap.forEach(node => {
      node.vx = 0;
      node.vy = 0;
      node.vz = 0;
    });

    // Repulsion forces (all nodes repel each other)
    const nodesArray = Array.from(nodeMap.entries());
    for (let i = 0; i < nodesArray.length; i++) {
      const [_id1, node1] = nodesArray[i];
      for (let j = i + 1; j < nodesArray.length; j++) {
        const [_id2, node2] = nodesArray[j];
        
        const dx = node2.x - node1.x;
        const dy = node2.y - node1.y;
        const dz = node2.z - node1.z;
        const distance = Math.sqrt(dx * dx + dy * dy + dz * dz) || 0.1;
        
        const force = forceStrength / (distance * distance);
        const fx = (dx / distance) * force;
        const fy = (dy / distance) * force;
        const fz = (dz / distance) * force;
        
        node1.vx -= fx;
        node1.vy -= fy;
        node1.vz -= fz;
        node2.vx += fx;
        node2.vy += fy;
        node2.vz += fz;
      }
    }

    // Attraction forces (edges attract connected nodes)
    domainGraph.edges.forEach(edge => {
      const node1 = nodeMap.get(edge.from);
      const node2 = nodeMap.get(edge.to);
      if (!node1 || !node2) return;

      const dx = node2.x - node1.x;
      const dy = node2.y - node1.y;
      const dz = node2.z - node1.z;
      const distance = Math.sqrt(dx * dx + dy * dy + dz * dz) || 0.1;
      
      const idealDistance = 2.0;
      const force = (distance - idealDistance) * forceStrength * 0.5;
      const fx = (dx / distance) * force;
      const fy = (dy / distance) * force;
      const fz = (dz / distance) * force;
      
      node1.vx += fx;
      node1.vy += fy;
      node1.vz += fz;
      node2.vx -= fx;
      node2.vy -= fy;
      node2.vz -= fz;
    });

    // Apply velocities with cooling
    const cooling = Math.pow(coolingFactor, iter);
    nodeMap.forEach(node => {
      node.x += node.vx * cooling;
      node.y += node.vy * cooling;
      node.z += node.vz * cooling;
    });
  }

  // Convert to output format
  nodeMap.forEach((node, id) => {
    positions[id] = [node.x, node.y, node.z];
  });

  return positions;
}

/**
 * Circle layout
 * All nodes arranged in a single circle
 */
export function generateCircleLayout(
  domainGraph: DomainGraph,
  config: LayoutConfig = {}
): NodePosition {
  const positions: NodePosition = {};
  const radius = config.centerRadius || 8;
  const nodes = domainGraph.nodes;
  const angleStep = (2 * Math.PI) / nodes.length;

  nodes.forEach((node, i) => {
    const angle = angleStep * i;
    positions[node.id] = [
      Math.cos(angle) * radius,
      0,
      Math.sin(angle) * radius
    ];
  });

  return positions;
}

/**
 * Grid layout
 * Nodes arranged in a 3D grid
 */
export function generateGridLayout(
  domainGraph: DomainGraph,
  config: LayoutConfig = {}
): NodePosition {
  const positions: NodePosition = {};
  const spacing = config.spacing || 3;
  const nodes = domainGraph.nodes;
  
  // Calculate grid dimensions
  const cols = Math.ceil(Math.sqrt(nodes.length));
  const rows = Math.ceil(nodes.length / cols);

  nodes.forEach((node, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const layer = Math.floor(i / (cols * rows));
    
    positions[node.id] = [
      (col - cols / 2) * spacing,
      -layer * spacing,
      (row - rows / 2) * spacing
    ];
  });

  return positions;
}

/**
 * Hierarchical layout
 * Nodes grouped by type in vertical layers
 */
export function generateHierarchicalLayout(
  domainGraph: DomainGraph,
  config: LayoutConfig = {}
): NodePosition {
  const positions: NodePosition = {};
  const verticalSpacing = config.verticalSpacing || 4;
  const spacing = config.spacing || 3;

  const nodesByType = domainGraph.nodes.reduce((acc, node) => {
    const nodeType = node.dimension || node.type;
    if (!acc[nodeType]) acc[nodeType] = [];
    acc[nodeType].push(node);
    return acc;
  }, {} as Record<string, typeof domainGraph.nodes>);

  const typeOrder = ['Role', 'Stance', 'SocialMove', 'Emotion', 'Pattern'];
  let yOffset = 0;

  typeOrder.forEach((type) => {
    const nodes = nodesByType[type] || [];
    if (nodes.length === 0) return;

    const cols = Math.ceil(Math.sqrt(nodes.length));
    const rows = Math.ceil(nodes.length / cols);
    nodes.forEach((node, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      
      positions[node.id] = [
        (col - cols / 2) * spacing,
        yOffset,
        (row - rows / 2) * spacing
      ];
    });

    yOffset -= verticalSpacing;
  });

  return positions;
}

/**
 * Pantheon layered layout
 * Organizes nodes into concentric dome-shaped rings by dimension
 * Creates a hemispherical structure inspired by the Roman Pantheon
 * - Inner layers (Roles) closer to center, higher up
 * - Outer layers (Patterns) further from center, lower down
 * - Forms a bowl/dome shape with nodes positioned on the dome surface
 */
export function generatePantheonLayout(
  domainGraph: DomainGraph,
  _config: LayoutConfig = {}
): {
  positions: NodePosition;
  rings: Array<{
    type: string;
    innerRadius: number;
    outerRadius: number;
    height: number;
    color: string;
    nodeCount: number;
  }>;
  dome: {
    radius: number;
    height: number;
  };
} {
  const positions: NodePosition = {};
  const rings: Array<{
    type: string;
    innerRadius: number;
    outerRadius: number;
    height: number;
    color: string;
    nodeCount: number;
  }> = [];

  // Flat concentric ring parameters
  const baseRadius = 3; // Radius for innermost ring
  const ringSpacing = 3.5; // Spacing between rings
  const height = 0; // All rings at same height (flat layout)

  // Detect domain type by checking node dimensions
  const nodeDimensions = new Set(domainGraph.nodes.map(n => n.dimension || n.type));
  const isSocialRolesDomain = nodeDimensions.has('SocialRole') || nodeDimensions.has('CommunicationStyle');
  
  // Layer ordering from inner to outer - conceptual hierarchy
  // For interaction domain: Pattern (outer) → Role → Stance → Emotion → SocialMove (inner)
  // For social roles domain: RelationshipType (outer) → InfluencePattern → GroupDynamic → CommunicationStyle → SocialRole (inner)
  const layerConfig: Array<{
    dimension: string;
    ringIndex: number; // 0 = innermost, 4 = outermost
    color: string;
  }> = isSocialRolesDomain ? [
    { dimension: 'SocialRole',        ringIndex: 0, color: '#2563EB' }, // Blue - innermost (core roles)
    { dimension: 'CommunicationStyle', ringIndex: 1, color: '#8B5CF6' }, // Purple (communication patterns)
    { dimension: 'GroupDynamic',       ringIndex: 2, color: '#F59E0B' }, // Amber (group structures)
    { dimension: 'InfluencePattern',   ringIndex: 3, color: '#10B981' }, // Emerald (influence dynamics)
    { dimension: 'RelationshipType',   ringIndex: 4, color: '#EC4899' }  // Pink - outermost (relationship types)
  ] : [
    { dimension: 'SocialMove', ringIndex: 0, color: '#f472b6' }, // Pink - innermost (concrete actions)
    { dimension: 'Emotion',    ringIndex: 1, color: '#fb923c' }, // Orange (affective states)
    { dimension: 'Stance',     ringIndex: 2, color: '#a78bfa' }, // Purple (relational positioning)
    { dimension: 'Role',       ringIndex: 3, color: '#60a5fa' }, // Blue (identity/positioning)
    { dimension: 'Pattern',    ringIndex: 4, color: '#fbbf24' }  // Yellow - outermost (macro patterns)
  ];

  layerConfig.forEach(layer => {
    // Filter nodes by dimension (use dimension if present, otherwise fall back to type)
    // Handle both exact matches and case-insensitive matches
    const nodes = domainGraph.nodes.filter(node => {
      const nodeDimension = node.dimension || node.type;
      const matches = nodeDimension === layer.dimension || 
             nodeDimension.toLowerCase() === layer.dimension.toLowerCase();
      return matches;
    });

    if (nodes.length === 0) {
      // Debug: log which dimensions are available vs what we're looking for
      if (process.env.NODE_ENV === 'development') {
        const availableDims = [...new Set(domainGraph.nodes.map(n => n.dimension || n.type))];
        logger.debug(`No nodes found for dimension "${layer.dimension}". Available dimensions:`, availableDims);
      }
      return;
    }

    // Calculate ring radius - concentric rings on flat plane
    const ringRadius = baseRadius + (layer.ringIndex * ringSpacing);

    // Distribute nodes evenly around the ring at height 0
    nodes.forEach((node, idx) => {
      const angle = (idx / nodes.length) * Math.PI * 2;
      const x = ringRadius * Math.cos(angle);
      const z = ringRadius * Math.sin(angle);

      positions[node.id] = [x, height, z];
    });

    // Create ring metadata for visualization
    rings.push({
      type: layer.dimension,
      innerRadius: ringRadius - 0.8,
      outerRadius: ringRadius + 0.8,
      height,
      color: layer.color,
      nodeCount: nodes.length
    });
  });

  return {
    positions,
    rings,
    dome: {
      radius: 0, // No dome - using flat layout
      height: 0
    }
  };
}

/**
 * Karbandi Layout
 * Circular layout with geometric chord patterns inspired by Persian architecture
 * Distributes nodes evenly around rings with k-distance chord connections
 */
export function generateKarbandiLayout(
  domainGraph: DomainGraph,
  config: LayoutConfig = {}
): {
  positions: NodePosition;
  rings: Array<{
    type: string;
    innerRadius: number;
    outerRadius: number;
    height: number;
    color: string;
    nodeCount: number;
  }>;
  karbandiChords: Array<{
    from: string;
    to: string;
    type: 'CHORD';
  }>;
} {
  const positions: NodePosition = {};
  const rings: Array<{
    type: string;
    innerRadius: number;
    outerRadius: number;
    height: number;
    color: string;
    nodeCount: number;
  }> = [];

  // Karbandi parameters
  const divisions = config.divisions || 32; // Angular divisions
  const k = config.k || 7; // Connection distance
  const baseRadius = config.baseRadius || 3;
  const radiusStep = config.radiusStep || 2.5;
  const height = 0; // Flat layout

  // Layer ordering (same as pantheonLayers for consistency)
  const layerConfig: Array<{
    dimension: DomainDimension;
    ringIndex: number;
    color: string;
  }> = [
    { dimension: 'SocialMove', ringIndex: 0, color: '#f472b6' },
    { dimension: 'Emotion',    ringIndex: 1, color: '#fb923c' },
    { dimension: 'Stance',     ringIndex: 2, color: '#a78bfa' },
    { dimension: 'Role',       ringIndex: 3, color: '#60a5fa' },
    { dimension: 'Pattern',    ringIndex: 4, color: '#fbbf24' }
  ];

  // Group nodes by dimension
  const groups: Record<string, typeof domainGraph.nodes> = {
    Role: [], Stance: [], SocialMove: [], Emotion: [], Pattern: []
  };

  domainGraph.nodes.forEach(node => {
    const dim = (node.dimension || node.type) as DomainDimension;
    if (groups[dim]) groups[dim].push(node);
  });

  // Assign slots to nodes
  const slotById: Record<string, number> = {};
  const dimensionOrder: DomainDimension[] = ['SocialMove', 'Emotion', 'Stance', 'Role', 'Pattern'];
  const slotsPerDim = divisions / dimensionOrder.length;

  dimensionOrder.forEach((dim, dimIndex) => {
    const nodesInDim = groups[dim];
    if (nodesInDim.length === 0) return;

    const startSlot = Math.floor(dimIndex * slotsPerDim);
    nodesInDim.forEach((node, i) => {
      const slotOffset = nodesInDim.length > 1
        ? (i / (nodesInDim.length - 1)) * (slotsPerDim - 1)
        : slotsPerDim / 2;
      slotById[node.id] = Math.round(startSlot + slotOffset) % divisions;
    });
  });

  // Calculate positions
  const radiusByDim: Record<string, number> = {
    SocialMove: baseRadius,
    Emotion: baseRadius + radiusStep,
    Stance: baseRadius + 2 * radiusStep,
    Role: baseRadius + 3 * radiusStep,
    Pattern: baseRadius + 4 * radiusStep
  };

  domainGraph.nodes.forEach(node => {
    const slot = slotById[node.id];
    const angle = (slot / divisions) * Math.PI * 2 - Math.PI / 2;
    const dim = (node.dimension || node.type) as string;
    const r = radiusByDim[dim];

    positions[node.id] = [
      r * Math.cos(angle),
      height,
      r * Math.sin(angle)
    ];
  });

  // Generate karbandi chords
  const karbandiChords: Array<{
    from: string;
    to: string;
    type: 'CHORD';
  }> = [];

  dimensionOrder.forEach(dim => {
    const nodesInDim = groups[dim];
    const slotToNode = new Map<number, typeof domainGraph.nodes[0]>();
    nodesInDim.forEach(node => slotToNode.set(slotById[node.id], node));

    nodesInDim.forEach(node => {
      const slot = slotById[node.id];
      const targetSlot = (slot + k) % divisions;
      const targetNode = slotToNode.get(targetSlot);

      if (targetNode && targetNode.id !== node.id) {
        karbandiChords.push({
          from: node.id,
          to: targetNode.id,
          type: 'CHORD'
        });
      }
    });
  });

  // Create ring metadata
  layerConfig.forEach(layer => {
    const nodes = groups[layer.dimension];
    if (nodes.length === 0) return;

    const ringRadius = radiusByDim[layer.dimension];

    rings.push({
      type: layer.dimension,
      innerRadius: ringRadius - 0.8,
      outerRadius: ringRadius + 0.8,
      height,
      color: layer.color,
      nodeCount: nodes.length
    });
  });

  return {
    positions,
    rings,
    karbandiChords
  };
}

/**
 * Main layout generator - routes to specific layout algorithm
 */
export function generateLayout(
  domainGraph: DomainGraph,
  config: LayoutConfig
): {
  positions: NodePosition;
  rings?: Array<{
    type: string;
    innerRadius: number;
    outerRadius: number;
    height: number;
    color: string;
    nodeCount: number;
  }>;
  layers?: Array<{
    type: string;
    radius: number;
    height: number;
    color: string;
  }>;
} {
  switch (config.type) {
    case 'force':
      return { positions: generateForceLayout(domainGraph, config) };
    case 'circle':
      return { positions: generateCircleLayout(domainGraph, config) };
    case 'grid':
      return { positions: generateGridLayout(domainGraph, config) };
    case 'hierarchical':
      return { positions: generateHierarchicalLayout(domainGraph, config) };
    case 'rings':
      return generateRingLayout(domainGraph, config as any);
    case 'spiral':
      return { positions: generateSpiralLayout(domainGraph, config as any) };
    case 'torus':
      return { positions: generateTorusLayout(domainGraph, config as any) };
    case 'pantheonLayers':
      return generatePantheonLayout(domainGraph, config);
    case 'karbandi':
      return generateKarbandiLayout(domainGraph, config);
    default:
      // Default to rings
      return generateRingLayout(domainGraph, config as any);
  }
}

