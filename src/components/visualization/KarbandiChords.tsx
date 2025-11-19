/**
 * Karbandi Chords Component
 * Renders geometric chord patterns inspired by Persian architecture
 * Creates k-distance connections within each ring layer
 */

import { useMemo } from 'react';
import * as THREE from 'three';

interface KarbandiChordsProps {
  chords: Array<{
    from: string;
    to: string;
    type: 'CHORD';
  }>;
  positions: { [nodeId: string]: [number, number, number] };
  color?: string;
  opacity?: number;
}

export function KarbandiChords({
  chords,
  positions,
  color = '#d4af37', // Gold color
  opacity = 0.25
}: KarbandiChordsProps) {
  // Create geometry for all chords
  const geometry = useMemo(() => {
    const linePositions: number[] = [];

    chords.forEach(chord => {
      const fromPos = positions[chord.from];
      const toPos = positions[chord.to];

      if (fromPos && toPos) {
        // Add line segment
        linePositions.push(...fromPos, ...toPos);
      }
    });

    if (linePositions.length === 0) {
      return null;
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    return geom;
  }, [chords, positions]);

  if (!geometry) {
    return null;
  }

  return (
    <lineSegments geometry={geometry}>
      <lineBasicMaterial
        color={color}
        opacity={opacity}
        transparent
        linewidth={1}
      />
    </lineSegments>
  );
}
