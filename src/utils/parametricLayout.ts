/**
 * Parametric Layout Generator
 * Creates structured, parametric layouts for organizing domain graph nodes
 */

import type { DomainGraph } from '../types/domainGraph';

export interface ParametricLayoutConfig {
  type?: 'rings' | 'spiral' | 'torus' | 'layered';
  centerRadius?: number;
  spacing?: number;
  verticalSpacing?: number;
}

export interface NodePosition {
  [nodeId: string]: [number, number, number];
}

/**
 * Generate parametric ring layout
 * Organizes nodes by type into concentric rings
 */
export function generateRingLayout(
  domainGraph: DomainGraph,
  config: ParametricLayoutConfig = {}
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

  // Group nodes by type
  const nodesByType = domainGraph.nodes.reduce((acc, node) => {
    if (!acc[node.type]) acc[node.type] = [];
    acc[node.type].push(node);
    return acc;
  }, {} as Record<string, typeof domainGraph.nodes>);

  const typeOrder = ['Role', 'Stance', 'SocialMove', 'Emotion', 'Pattern'];
  const centerRadius = config.centerRadius || 2;
  const spacing = config.spacing || 3;
  const verticalSpacing = config.verticalSpacing || 4;

  let currentRadius = centerRadius;
  let yOffset = 0;

  typeOrder.forEach((type, _typeIdx) => {
    const nodes = nodesByType[type] || [];
    if (nodes.length === 0) return;

    // Calculate ring dimensions
    const nodeCount = nodes.length;
    const ringWidth = spacing;
    const innerRadius = currentRadius;
    const outerRadius = currentRadius + ringWidth;
    
    // Get average color for this type
    const avgColor = nodes[0]?.color || '#666';

    // Position nodes on ring
    const angleStep = (2 * Math.PI) / nodeCount;
    nodes.forEach((node, nodeIdx) => {
      const angle = angleStep * nodeIdx;
      const radius = (innerRadius + outerRadius) / 2; // Middle of ring
      positions[node.id] = [
        Math.cos(angle) * radius,
        yOffset,
        Math.sin(angle) * radius
      ];
    });

    rings.push({
      type,
      innerRadius,
      outerRadius,
      height: yOffset,
      color: avgColor,
      nodeCount
    });

    // Move to next ring
    currentRadius = outerRadius + spacing * 0.5;
    yOffset -= verticalSpacing;
  });

  return { positions, rings };
}

/**
 * Generate spiral layout
 * Nodes arranged in a 3D spiral
 */
export function generateSpiralLayout(
  domainGraph: DomainGraph,
  config: ParametricLayoutConfig = {}
): NodePosition {
  const positions: NodePosition = {};
  const nodesByType = domainGraph.nodes.reduce((acc, node) => {
    if (!acc[node.type]) acc[node.type] = [];
    acc[node.type].push(node);
    return acc;
  }, {} as Record<string, typeof domainGraph.nodes>);

  const typeOrder = ['Role', 'Stance', 'SocialMove', 'Emotion', 'Pattern'];
  const baseRadius = config.centerRadius || 3;
  const verticalSpacing = config.verticalSpacing || 1;
  const spiralTurns = 2;

  let nodeIndex = 0;
  const totalNodes = domainGraph.nodes.length;

  typeOrder.forEach((type, typeIdx) => {
    const nodes = nodesByType[type] || [];
    nodes.forEach((node, _nodeIdx) => {
      const t = nodeIndex / totalNodes;
      const angle = t * Math.PI * 2 * spiralTurns;
      const radius = baseRadius + typeIdx * 1.5;
      const height = -typeIdx * verticalSpacing * 2 + Math.sin(angle * 2) * 0.5;

      positions[node.id] = [
        Math.cos(angle) * radius,
        height,
        Math.sin(angle) * radius
      ];
      nodeIndex++;
    });
  });

  return positions;
}

/**
 * Generate torus layout
 * Nodes arranged on a torus surface
 */
export function generateTorusLayout(
  domainGraph: DomainGraph,
  config: ParametricLayoutConfig = {}
): NodePosition {
  const positions: NodePosition = {};
  const nodesByType = domainGraph.nodes.reduce((acc, node) => {
    if (!acc[node.type]) acc[node.type] = [];
    acc[node.type].push(node);
    return acc;
  }, {} as Record<string, typeof domainGraph.nodes>);

  const typeOrder = ['Role', 'Stance', 'SocialMove', 'Emotion', 'Pattern'];
  const majorRadius = config.centerRadius || 5;
  const minorRadius = 2;

  typeOrder.forEach((type, typeIdx) => {
    const nodes = nodesByType[type] || [];
    const angleStep = (2 * Math.PI) / nodes.length;
    const torusAngle = (typeIdx / typeOrder.length) * Math.PI * 2;

    nodes.forEach((node, nodeIdx) => {
      const minorAngle = angleStep * nodeIdx;
      const x = (majorRadius + minorRadius * Math.cos(minorAngle)) * Math.cos(torusAngle);
      const y = minorRadius * Math.sin(minorAngle);
      const z = (majorRadius + minorRadius * Math.cos(minorAngle)) * Math.sin(torusAngle);

      positions[node.id] = [x, y, z];
    });
  });

  return positions;
}

/**
 * Generate layered layout (current default, enhanced)
 * Nodes in horizontal layers with parametric organization
 */
export function generateLayeredLayout(
  domainGraph: DomainGraph,
  config: ParametricLayoutConfig = {}
): {
  positions: NodePosition;
  layers: Array<{
    type: string;
    radius: number;
    height: number;
    color: string;
  }>;
} {
  const positions: NodePosition = {};
  const layers: Array<{
    type: string;
    radius: number;
    height: number;
    color: string;
  }> = [];

  const nodesByType = domainGraph.nodes.reduce((acc, node) => {
    if (!acc[node.type]) acc[node.type] = [];
    acc[node.type].push(node);
    return acc;
  }, {} as Record<string, typeof domainGraph.nodes>);

  const typeOrder = ['Role', 'Stance', 'SocialMove', 'Emotion', 'Pattern'];
  const verticalSpacing = config.verticalSpacing || 4;
  let yOffset = 0;

  typeOrder.forEach((type, _typeIdx) => {
    const nodes = nodesByType[type] || [];
    if (nodes.length === 0) return;

    const radius = Math.max(3, Math.sqrt(nodes.length) * 1.5);
    const angleStep = (2 * Math.PI) / nodes.length;
    const avgColor = nodes[0]?.color || '#666';

    nodes.forEach((node, nodeIdx) => {
      const angle = angleStep * nodeIdx;
      positions[node.id] = [
        Math.cos(angle) * radius,
        yOffset,
        Math.sin(angle) * radius
      ];
    });

    layers.push({
      type,
      radius,
      height: yOffset,
      color: avgColor
    });

    yOffset -= verticalSpacing;
  });

  return { positions, layers };
}

