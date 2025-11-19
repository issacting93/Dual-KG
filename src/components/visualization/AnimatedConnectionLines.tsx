/**
 * Animated Connection Lines Component
 * Adapted from ConnectionLines for Dual-KG visualization
 * Shows domain graph nodes as animated particles with dynamic connections
 */

import { useRef, useMemo, useEffect, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { perlin3 } from '../../utils/perlinNoise';
import { mapExpressionToVisuals } from '../../utils/personalityParsing';
import type { ConversationGraph } from '../../types/userGraph';
import type { DomainGraph } from '../../types/domainGraph';

interface AnimatedConnectionLinesProps {
  domainGraph: DomainGraph;
  conversationGraph: ConversationGraph;
  positions: { [nodeId: string]: [number, number, number] };
  markerCounts: Map<string, number>;
  maxMarkerCount: number;
}

export function AnimatedConnectionLines({
  domainGraph,
  conversationGraph,
  positions,
  markerCounts,
  maxMarkerCount
}: AnimatedConnectionLinesProps) {
  const particlesRef = useRef<THREE.Points>(null);
  const linesRef = useRef<THREE.LineSegments>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [hoverPosition, setHoverPosition] = useState<[number, number, number]>([0, 0, 0]);

  // Calculate conversation metrics for expression mapping
  const expressionVisuals = useMemo(() => {
    const totalMarkers = conversationGraph.markers.length;
    const totalUtterances = conversationGraph.utterances.length;
    const markerDensity = totalUtterances > 0 ? totalMarkers / totalUtterances : 0;
    
    // Calculate role volatility (simplified)
    const roleMarkers = conversationGraph.markers
      .filter(m => domainGraph.nodes.find(n => n.id === m.domainNodeId)?.type === 'Role');
    const uniqueRoles = new Set(roleMarkers.map(m => m.domainNodeId)).size;
    const roleVolatility = totalUtterances > 0 ? uniqueRoles / totalUtterances : 0;
    
    // Calculate stance shift rate
    const stanceMarkers = conversationGraph.markers
      .filter(m => domainGraph.nodes.find(n => n.id === m.domainNodeId)?.type === 'Stance');
    const stanceShiftRate = totalUtterances > 0 ? stanceMarkers.length / totalUtterances : 0;
    
    // Average confidence
    const averageConfidence = totalMarkers > 0
      ? conversationGraph.markers.reduce((sum, m) => sum + m.confidence, 0) / totalMarkers
      : 0.5;

    return mapExpressionToVisuals({
      markerDensity,
      roleVolatility,
      stanceShiftRate,
      averageConfidence
    });
  }, [conversationGraph, domainGraph]);

  const particleCount = domainGraph.nodes.length;
  const maxLineDistance = 4;

  // Create particle and line geometries
  const { particleGeometry, lineGeometry, basePositions, animatedPositions, noiseSeeds } = useMemo(() => {
    const basePos: THREE.Vector3[] = [];
    const animatedPos: THREE.Vector3[] = [];
    const seeds: number[] = [];

    // Use actual node positions from layout
    domainGraph.nodes.forEach((node) => {
      const pos = positions[node.id] || [0, 0, 0];
      const base = new THREE.Vector3(...pos);
      basePos.push(base);
      animatedPos.push(base.clone());
      seeds.push(Math.random() * 256);
    });

    // Particle geometry
    const particlePositions = new Float32Array(particleCount * 3);
    const pGeom = new THREE.BufferGeometry();
    const pAttr = new THREE.BufferAttribute(particlePositions, 3);
    pAttr.setUsage(THREE.DynamicDrawUsage);
    pGeom.setAttribute('position', pAttr);

    // Line geometry
    const maxLines = 2000;
    const linePositions = new Float32Array(maxLines * 6);
    const lGeom = new THREE.BufferGeometry();
    const lAttr = new THREE.BufferAttribute(linePositions, 3);
    lAttr.setUsage(THREE.DynamicDrawUsage);
    lGeom.setAttribute('position', lAttr);

    return {
      particleGeometry: pGeom,
      lineGeometry: lGeom,
      basePositions: basePos,
      animatedPositions: animatedPos,
      noiseSeeds: seeds,
    };
  }, [domainGraph.nodes, positions, particleCount]);

  // Calculate average node color for particles
  const averageNodeColor = useMemo(() => {
    const colors = domainGraph.nodes.map(n => n.color || '#666').filter(Boolean);
    if (colors.length === 0) return '#666';
    // Simple average (could be improved)
    return colors[0];
  }, [domainGraph.nodes]);

  // Memoized materials
  const particleMaterial = useMemo(
    () =>
      new THREE.PointsMaterial({
        color: averageNodeColor,
        size: 0.5,
        transparent: true,
        opacity: 0.9,
        sizeAttenuation: true,
      }),
    [averageNodeColor]
  );

  const lineMaterial = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: '#888',
        transparent: true,
        opacity: 0.4,
      }),
    []
  );

  // Cleanup
  useEffect(() => {
    return () => {
      particleGeometry.dispose();
      lineGeometry.dispose();
      particleMaterial.dispose();
      lineMaterial.dispose();
    };
  }, [particleGeometry, lineGeometry, particleMaterial, lineMaterial]);

  // Animation constants
  const LOOP_DURATION = 20;
  const NOISE_FREQUENCY = 0.12;
  const ORBITAL_AMPLITUDE = 0.5; // Reduced for subtle movement
  const VERTICAL_AMPLITUDE = 0.3;

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime();
    const speedScale = expressionVisuals.animationSpeed;
    const adjustedElapsed = elapsed * speedScale;
    const loopT = (adjustedElapsed % LOOP_DURATION) / LOOP_DURATION;
    const baseAngle = loopT * Math.PI * 2;

    const particlePositions = particleGeometry.attributes.position.array as Float32Array;

    // Update particle positions with Perlin noise
    for (let i = 0; i < particleCount; i++) {
      const base = basePositions[i];
      const seed = noiseSeeds[i];
      const node = domainGraph.nodes[i];
      const markerCount = markerCounts.get(node.id) || 0;
      const heat = markerCount / maxMarkerCount;

      // Perlin noise for organic movement
      const noiseFreq = NOISE_FREQUENCY * expressionVisuals.noiseFrequency;
      const noise = perlin3(
        base.x * noiseFreq + seed,
        base.y * noiseFreq + adjustedElapsed * 0.1,
        base.z * noiseFreq
      );

      // Calculate orbital offset
      const phase = baseAngle + noise * Math.PI;
      const direction = base.clone().normalize();
      const perpendicular = new THREE.Vector3(-base.z, 0, base.x).normalize();

      // Apply offsets (scaled by heat/marker frequency)
      const heatScale = 0.5 + (heat * 0.5);
      const radialOffset = Math.sin(phase) * ORBITAL_AMPLITUDE * heatScale;
      const orbitalOffset = Math.cos(phase) * ORBITAL_AMPLITUDE * 0.7 * heatScale;
      const verticalOffset = Math.sin(phase * 0.5 + noise) * VERTICAL_AMPLITUDE * heatScale;

      animatedPositions[i].copy(base)
        .addScaledVector(direction, radialOffset)
        .addScaledVector(perpendicular, orbitalOffset);
      animatedPositions[i].y += verticalOffset;

      // Update particle geometry
      particlePositions[i * 3] = animatedPositions[i].x;
      particlePositions[i * 3 + 1] = animatedPositions[i].y;
      particlePositions[i * 3 + 2] = animatedPositions[i].z;
    }

    particleGeometry.attributes.position.needsUpdate = true;

    // Update connection lines (based on domain graph edges)
    const linePositions = lineGeometry.attributes.position.array as Float32Array;
    let lineIndex = 0;
    let lineCount = 0;
    const maxLines = 1000;

    // Use expression-based connectivity
    const effectiveMaxDistance = maxLineDistance * expressionVisuals.latticeConnectivity;

    // Draw edges from domain graph
    for (const edge of domainGraph.edges) {
      if (lineCount >= maxLines) break;
      
      const fromIdx = domainGraph.nodes.findIndex(n => n.id === edge.from);
      const toIdx = domainGraph.nodes.findIndex(n => n.id === edge.to);
      
      if (fromIdx >= 0 && toIdx >= 0 && fromIdx < animatedPositions.length && toIdx < animatedPositions.length) {
        const fromPos = animatedPositions[fromIdx];
        const toPos = animatedPositions[toIdx];
        
        if (fromPos && toPos) {
          const distance = fromPos.distanceTo(toPos);
          if (distance < effectiveMaxDistance * 2) { // More lenient for graph edges
            linePositions[lineIndex++] = fromPos.x;
            linePositions[lineIndex++] = fromPos.y;
            linePositions[lineIndex++] = fromPos.z;
            linePositions[lineIndex++] = toPos.x;
            linePositions[lineIndex++] = toPos.y;
            linePositions[lineIndex++] = toPos.z;
            lineCount++;
          }
        }
      }
    }

    // Also draw connections based on proximity (optional)
    for (let i = 0; i < particleCount && lineCount < maxLines; i++) {
      const p1 = animatedPositions[i];
      for (let j = i + 1; j < particleCount && lineCount < maxLines; j++) {
        const p2 = animatedPositions[j];
        const distance = p1.distanceTo(p2);
        if (distance < effectiveMaxDistance) {
          linePositions[lineIndex++] = p1.x;
          linePositions[lineIndex++] = p1.y;
          linePositions[lineIndex++] = p1.z;
          linePositions[lineIndex++] = p2.x;
          linePositions[lineIndex++] = p2.y;
          linePositions[lineIndex++] = p2.z;
          lineCount++;
        }
      }
    }

    lineGeometry.setDrawRange(0, lineIndex / 3);
    lineGeometry.attributes.position.needsUpdate = true;
  });

  return (
    <group>
      {/* Animated particle dots */}
      <points
        ref={particlesRef}
        geometry={particleGeometry}
        material={particleMaterial}
        onPointerMove={(event) => {
          if (event.index !== undefined && event.index !== null) {
            const position = animatedPositions[event.index];
            setHoveredIndex(event.index);
            setHoverPosition([position.x, position.y, position.z]);
          }
        }}
        onPointerOut={() => setHoveredIndex(null)}
      />

      {/* Connection lines */}
      <lineSegments ref={linesRef} geometry={lineGeometry} material={lineMaterial} />

      {hoveredIndex !== null && (
        <Html position={hoverPosition} distanceFactor={10} transform>
          <div
            style={{
              padding: '4px 8px',
              borderRadius: '6px',
              background: 'rgba(26, 26, 26, 0.85)',
              color: '#f7f3e8',
              fontSize: '10px',
              letterSpacing: '0.05em',
              textTransform: 'uppercase'
            }}
          >
            {domainGraph.nodes[hoveredIndex]?.label || `Node ${hoveredIndex + 1}`}
          </div>
        </Html>
      )}
    </group>
  );
}

