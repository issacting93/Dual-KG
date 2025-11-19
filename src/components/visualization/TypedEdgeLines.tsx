/**
 * Typed Edge Lines Component
 * Renders domain graph edges with different visual styles based on relationship type
 */

import { useMemo } from 'react';
import * as THREE from 'three';
import type { DomainGraph } from '../../types/domainGraph';

interface TypedEdgeLinesProps {
  domainGraph: DomainGraph;
  positions: { [nodeId: string]: [number, number, number] };
}

// Visual encoding for different edge types
const EDGE_STYLES = {
  LEADS_TO: {
    color: '#4fc3f7', // Cyan - causal flow
    opacity: 0.8,
    linewidth: 3,
    dashSize: 0, // Solid line
    gapSize: 0,
  },
  CONFLICTS_WITH: {
    color: '#ef5350', // Red - conflict
    opacity: 0.7,
    linewidth: 2,
    dashSize: 0.3, // Dashed line
    gapSize: 0.2,
  },
  CO_OCCURS_WITH: {
    color: '#ab47bc', // Purple - co-occurrence
    opacity: 0.6,
    linewidth: 2,
    dashSize: 0.15, // Dotted line
    gapSize: 0.15,
  },
  IS_TYPE_OF: {
    color: '#ffa726', // Orange - hierarchy
    opacity: 0.9,
    linewidth: 4,
    dashSize: 0, // Solid, thicker for hierarchy
    gapSize: 0,
  },
} as const;

export function TypedEdgeLines({ domainGraph, positions }: TypedEdgeLinesProps) {
  // Group edges by type
  const edgesByType = useMemo(() => {
    const groups: Record<string, Array<{ from: string; to: string; weight?: number; type?: string }>> = {};

    domainGraph.edges.forEach(edge => {
      const type = edge.type || 'LEADS_TO';
      if (!groups[type]) {
        groups[type] = [];
      }
      groups[type].push(edge);
    });

    return groups;
  }, [domainGraph.edges]);

  // Create geometries for each edge type
  const edgeGeometries = useMemo(() => {
    const geometries: Record<string, THREE.BufferGeometry> = {};

    Object.entries(edgesByType).forEach(([type, edges]) => {
      const linePositions: number[] = [];

      edges.forEach(edge => {
        const fromIdx = domainGraph.nodes.findIndex(n => n.id === edge.from);
        const toIdx = domainGraph.nodes.findIndex(n => n.id === edge.to);

        if (fromIdx >= 0 && toIdx >= 0) {
          const fromPos = positions[edge.from] || [0, 0, 0];
          const toPos = positions[edge.to] || [0, 0, 0];

          // Add line segment
          linePositions.push(...fromPos, ...toPos);
        }
      });

      if (linePositions.length > 0) {
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
        geometries[type] = geometry;
      }
    });

    return geometries;
  }, [edgesByType, domainGraph.nodes, positions]);

  return (
    <group>
      {Object.entries(edgeGeometries).map(([type, geometry]) => {
        const style = EDGE_STYLES[type as keyof typeof EDGE_STYLES] || EDGE_STYLES.LEADS_TO;

        return (
          <lineSegments key={type} geometry={geometry}>
            <lineDashedMaterial
              color={style.color}
              opacity={style.opacity}
              transparent
              linewidth={style.linewidth}
              dashSize={style.dashSize}
              gapSize={style.gapSize}
            />
          </lineSegments>
        );
      })}
    </group>
  );
}
