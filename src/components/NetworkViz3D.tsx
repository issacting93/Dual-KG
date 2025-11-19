/**
 * 3D Network Visualization Component
 * Uses React Three Fiber to visualize domain graph with user trajectory
 */

import { useMemo, useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Text, Billboard } from '@react-three/drei';
import * as THREE from 'three';
import type { ConversationGraph } from '../types/userGraph';
import type { DomainGraph, DomainDimension } from '../types/domainGraph';
import { AnimatedConnectionLines } from './visualization/AnimatedConnectionLines';
import { TypedEdgeLines } from './visualization/TypedEdgeLines';
import { ParametricRing } from './visualization/ParametricRing';
import { PantheonDome } from './visualization/PantheonDome';
import { generateLayout, type LayoutType } from '../utils/graphLayouts';
import { logger } from '../utils/logger';

import type { GraphLayerVisibility } from '../types/layers';

interface NetworkViz3DProps {
  conversationGraph: ConversationGraph;
  domainGraph: DomainGraph;
  layoutType?: LayoutType;
  layerVisibility?: GraphLayerVisibility;
  selectedNodeId?: string | null;
  onNodeClick?: (nodeId: string) => void;
}

interface NodePosition {
  [nodeId: string]: [number, number, number];
}

// Layout domain graph nodes using specified layout type
function layoutDomainGraph(
  domainGraph: DomainGraph,
  layoutType: LayoutType = 'rings'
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
  return generateLayout(domainGraph, {
    type: layoutType,
    centerRadius: 2,
    spacing: 3,
    verticalSpacing: 4,
    forceStrength: 0.1,
    iterations: 100
  });
}

// Get dimension-specific base scale for visual hierarchy
function getDimensionScale(dimension: DomainDimension): number {
  switch (dimension) {
    case 'Role': return 0.4;
    case 'Stance': return 0.35;
    case 'SocialMove': return 0.3;
    case 'Emotion': return 0.28;
    case 'Pattern': return 0.38; // Patterns as bigger outer stones
    default: return 0.3;
  }
}

function DomainNodeSphere({ 
  position, 
  node, 
  heat,
  isSelected,
  onClick
}: { 
  position: [number, number, number];
  node: DomainGraph['nodes'][0];
  heat: number;
  isSelected?: boolean;
  onClick?: () => void;
}) {
  const dimension = node.dimension || node.type;
  const baseScale = getDimensionScale(dimension);
  const scale = Math.max(0.2, baseScale + (heat * 0.2)); // Ensure minimum size, scale based on marker frequency
  const selectedScale = isSelected ? 1.5 : 1.0;
  
  return (
    <group position={position}>
      {/* Outer glow ring for better visibility */}
      <mesh>
        <sphereGeometry args={[(scale + 0.08) * selectedScale, 16, 16]} />
        <meshStandardMaterial 
          color={node.color || '#666'} 
          emissive={node.color || '#666'}
          emissiveIntensity={isSelected ? 1.0 : 0.5}
          transparent
          opacity={isSelected ? 0.6 : 0.4}
        />
      </mesh>
      {/* Main node sphere */}
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onClick?.();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'default';
        }}
      >
        <sphereGeometry args={[scale * selectedScale, 16, 16]} />
        <meshStandardMaterial 
          color={node.color || '#666'} 
          emissive={node.color || '#666'}
          emissiveIntensity={isSelected ? 1.2 : Math.max(0.6, 0.4 + (heat * 0.6))}
          metalness={0.3}
          roughness={0.4}
        />
      </mesh>
      {/* Selection highlight ring */}
      {isSelected && (
        <mesh>
          <torusGeometry args={[scale * selectedScale + 0.3, 0.05, 8, 32]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive="#ffffff"
            emissiveIntensity={0.8}
          />
        </mesh>
      )}
      {/* Experimental status indicator */}
      {node.status === 'experimental' && (
        <mesh>
          <torusGeometry args={[scale * selectedScale + 0.2, 0.03, 8, 32]} />
          <meshStandardMaterial
            color="#ffaa00"
            emissive="#ffaa00"
            emissiveIntensity={0.6}
            transparent
            opacity={0.6}
          />
        </mesh>
      )}
      <Billboard position={[0, (scale + 0.5) * selectedScale, 0]}>
        <Text
          fontSize={0.35 * selectedScale}
          color={isSelected ? "#ffffff" : "white"}
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.02}
          outlineColor="#000000"
        >
          {node.label}
        </Text>
      </Billboard>
    </group>
  );
}

function EdgeLine({ 
  from, 
  to, 
  positions,
  edgeType,
  weight = 1.0
}: { 
  from: string;
  to: string;
  positions: NodePosition;
  edgeType?: string;
  weight?: number;
}) {
  const fromPos = positions[from];
  const toPos = positions[to];
  
  if (!fromPos || !toPos) return null;

  const points = [new THREE.Vector3(...fromPos), new THREE.Vector3(...toPos)];
  const geometry = new THREE.BufferGeometry().setFromPoints(points);

  // Color-code by edge type for better visibility
  let color = '#888';
  let opacity = 0.6;
  let lineWidth = 2;

  if (edgeType) {
    switch (edgeType) {
      case 'LEADS_TO':
        color = '#4ade80'; // Green - positive relationship
        opacity = 0.8;
        lineWidth = 2 + (weight || 1) * 1.5;
        break;
      case 'CONFLICTS_WITH':
        color = '#f87171'; // Red - conflict
        opacity = 0.8;
        lineWidth = 2 + (weight || 1) * 1.5;
        break;
      case 'CO_OCCURS_WITH':
        color = '#60a5fa'; // Blue - co-occurrence
        opacity = 0.7;
        lineWidth = 1.5 + (weight || 1) * 1;
        break;
      case 'IS_TYPE_OF':
        color = '#a78bfa'; // Purple - hierarchy
        opacity = 0.7;
        lineWidth = 2 + (weight || 1) * 1;
        break;
      default:
        color = '#cbd5e1'; // Light gray - default
        opacity = 0.6;
    }
  } else {
    // Default visible gray
    color = '#cbd5e1';
    opacity = 0.6;
    lineWidth = 2;
  }

  return (
    // @ts-expect-error - R3F line element, not SVG
    <line geometry={geometry} castShadow receiveShadow>
      <lineBasicMaterial
        color={color}
        opacity={opacity}
        transparent
        linewidth={lineWidth}
      />
    </line>
  );
}

function UserTrajectory({
  conversationGraph,
  positions
}: {
  conversationGraph: ConversationGraph;
  positions: NodePosition;
}) {
  // Get trajectory of activated nodes over time
  const trajectory = useMemo(() => {
    const points: THREE.Vector3[] = [];
    
    conversationGraph.utterances.forEach(utt => {
      if (utt.speaker === 'human') {
        const markers = conversationGraph.markers.filter(m => m.utteranceId === utt.id);
        if (markers.length > 0) {
          const primaryMarker = markers.reduce((prev, curr) => 
            curr.confidence > prev.confidence ? curr : prev
          );
          const pos = positions[primaryMarker.domainNodeId];
          if (pos) {
            points.push(new THREE.Vector3(...pos));
          }
        }
      }
    });

    return points;
  }, [conversationGraph, positions]);

  if (trajectory.length < 2) return null;

  const geometry = new THREE.BufferGeometry().setFromPoints(trajectory);

  return (
    // @ts-expect-error - R3F line element, not SVG
    <line geometry={geometry} castShadow receiveShadow>
      <lineBasicMaterial
        color="#00ff88"
        linewidth={4}
        opacity={0.9}
        transparent
      />
    </line>
  );
}

// Check if WebGL is supported
function isWebGLSupported(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    return !!gl;
  } catch (e) {
    return false;
  }
}

// Fallback 2D visualization component
function FallbackViz2D({
  conversationGraph,
  domainGraph,
  nodesToDisplay
}: {
  conversationGraph: ConversationGraph;
  domainGraph: DomainGraph;
  nodesToDisplay?: typeof domainGraph.nodes;
}) {
  const markerCounts = useMemo(() => {
    const counts = new Map<string, number>();
    conversationGraph.markers.forEach(m => {
      counts.set(m.domainNodeId, (counts.get(m.domainNodeId) || 0) + 1);
    });
    return counts;
  }, [conversationGraph]);

  const maxCount = Math.max(...Array.from(markerCounts.values()), 1);

  return (
    <div style={{ 
      width: '100%', 
      height: '100%', 
      background: '#fefefe',
      padding: '20px',
      color: '#1a1a1a',
      overflow: 'auto'
    }}>
      <h3 style={{ marginTop: 0, color: '#fff' }}>Network Visualization (2D Fallback)</h3>
      <p style={{ color: '#aaa', marginBottom: '20px' }}>
        WebGL is not available. Showing 2D representation.
      </p>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '10px' }}>
        {(nodesToDisplay || domainGraph.nodes).map(node => {
          const count = markerCounts.get(node.id) || 0;
          const intensity = count / maxCount;
          
          // Parse color safely
          let bgColor = '#444';
          let borderColor = '#666';
          if (node.color) {
            if (node.color.startsWith('#')) {
              // Hex color
              borderColor = node.color;
              const r = parseInt(node.color.slice(1, 3), 16);
              const g = parseInt(node.color.slice(3, 5), 16);
              const b = parseInt(node.color.slice(5, 7), 16);
              bgColor = `rgba(${r}, ${g}, ${b}, ${0.3 + intensity * 0.7})`;
            } else {
              // Named color or other format
              borderColor = node.color;
              bgColor = node.color;
            }
          }
          
          return (
            <div
              key={node.id}
              style={{
                background: bgColor,
                padding: '10px',
                borderRadius: '8px',
                border: `2px solid ${borderColor}`,
                opacity: count > 0 ? 1 : 0.5
              }}
            >
              <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>
                {node.label}
                {node.status === 'experimental' && (
                  <span style={{ fontSize: '0.7em', marginLeft: '5px', color: '#ffaa00' }}> ⚠️</span>
                )}
              </div>
              <div style={{ fontSize: '0.9em', color: '#ccc' }}>{node.dimension || node.type}</div>
              {count > 0 && (
                <div style={{ fontSize: '0.8em', marginTop: '5px', color: '#aaa' }}>
                  Markers: {count}
                </div>
              )}
            </div>
          );
        })}
      </div>
      
      {conversationGraph.markers.length > 0 && (
        <div style={{ marginTop: '20px', padding: '15px', background: '#fefefe', borderRadius: '8px' }}>
          <h4 style={{ marginTop: 0 }}>Marker Summary</h4>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {Array.from(markerCounts.entries())
              .sort((a, b) => b[1] - a[1])
              .slice(0, 10)
              .map(([nodeId, count]) => {
                const node = domainGraph.nodes.find(n => n.id === nodeId);
                return node ? (
                  <span
                    key={nodeId}
                    style={{
                      background: '#fefefe',
                      padding: '5px 10px',
                      borderRadius: '4px',
                      fontSize: '0.9em'
                    }}
                  >
                    {node.label}: {count}
                  </span>
                ) : null;
              })}
          </div>
        </div>
      )}
    </div>
  );
}

export function NetworkViz3D({
  conversationGraph,
  domainGraph,
  layoutType = 'rings',
  layerVisibility,
  selectedNodeId = null,
  onNodeClick
}: NetworkViz3DProps) {
  const [webglError, setWebglError] = useState<string | null>(null);
  const [webglSupported, setWebglSupported] = useState<boolean>(true);

  useEffect(() => {
    // Check WebGL support on mount
    if (!isWebGLSupported()) {
      setWebglSupported(false);
      setWebglError('WebGL is not supported in this browser');
    }
  }, []);

  const layout = useMemo(() => {
    const result = layoutDomainGraph(domainGraph, layoutType);
    // Only log in development to avoid performance impact
    if (import.meta.env.DEV) {
      logger.debug('Layout generated:', {
        layoutType,
        nodeCount: domainGraph.nodes.length,
        positionsCount: Object.keys(result.positions).length,
        samplePositions: Object.entries(result.positions).slice(0, 3)
      });
    }
    return result;
  }, [domainGraph, layoutType]);
  const positions = layout.positions;
  const rings = layout.rings;
  const dome = (layout as any).dome; // Dome config for pantheonLayers layout

  // Calculate marker frequency (heat) for each node
  const markerCounts = useMemo(() => {
    const counts = new Map<string, number>();
    const domainNodeIds = new Set(domainGraph.nodes.map(n => n.id));
    
    conversationGraph.markers.forEach(m => {
      // Only count markers that exist in the current domain graph
      if (domainNodeIds.has(m.domainNodeId)) {
        counts.set(m.domainNodeId, (counts.get(m.domainNodeId) || 0) + 1);
      }
    });
    
    // Log mismatches for debugging
    const mismatched = conversationGraph.markers.filter(m => !domainNodeIds.has(m.domainNodeId));
    if (mismatched.length > 0 && conversationGraph.markers.length > 0) {
      logger.warn(`${mismatched.length} markers don't match current domain:`, 
        mismatched.map(m => m.domainNodeId).slice(0, 5));
      logger.info('This conversation was processed with a different domain. Process it again with the current domain to see markers.');
    }
    
    return counts;
  }, [conversationGraph, domainGraph]);

  const maxCount = Math.max(...Array.from(markerCounts.values()), 1);

  // Filter nodes to display based on layerVisibility (includes activeOnly and individual layer toggles)
  const nodesToDisplay = useMemo(() => {
    let nodes = domainGraph.nodes;

    // Filter by layer visibility
    if (layerVisibility) {
      nodes = nodes.filter(node => {
        const nodeType = (node.dimension || node.type).toLowerCase();

        // Map node types to layer IDs (support both interaction and social roles domains)
        if (nodeType === 'pattern' && !layerVisibility.patterns) return false;
        if (nodeType === 'role' && !layerVisibility.roles) return false;
        if (nodeType === 'stance' && !layerVisibility.stances) return false;
        if (nodeType === 'socialmove' && !layerVisibility.moves) return false;
        if (nodeType === 'emotion' && !layerVisibility.emotions) return false;
        
        // Social roles domain dimensions
        if (nodeType === 'socialrole' && !layerVisibility.roles) return false;
        if (nodeType === 'communicationstyle' && !layerVisibility.stances) return false;
        if (nodeType === 'groupdynamic' && !layerVisibility.patterns) return false;
        if (nodeType === 'influencepattern' && !layerVisibility.moves) return false;
        if (nodeType === 'relationshiptype' && !layerVisibility.emotions) return false;

        return true;
      });
    }

    // Filter by active only (check layerVisibility.activeOnly instead of showActiveOnly prop)
    if (layerVisibility?.activeOnly) {
      const activeNodeIds = new Set(conversationGraph.markers.map(m => m.domainNodeId));
      const filtered = nodes.filter(node => activeNodeIds.has(node.id));
      // If activeOnly is enabled but no markers, show all nodes anyway to avoid empty graph
      if (filtered.length === 0 && conversationGraph.markers.length === 0) {
        logger.warn('ActiveOnly enabled but no markers - showing all nodes');
        return nodes; // Return the already filtered-by-layer nodes
      }
      return filtered;
    }

    return nodes;
  }, [domainGraph.nodes, conversationGraph.markers, layerVisibility]);

  // Filter edges to only show edges between visible nodes
  const edgesToDisplay = useMemo(() => {
    // Only show edges if both nodes are visible
    const visibleNodeIds = new Set(nodesToDisplay.map(n => n.id));
    return domainGraph.edges.filter(edge =>
      visibleNodeIds.has(edge.from) && visibleNodeIds.has(edge.to)
    );
  }, [domainGraph.edges, nodesToDisplay]);

  // Show fallback if WebGL is not supported or error occurred
  if (!webglSupported || webglError) {
    return <FallbackViz2D
      conversationGraph={conversationGraph}
      domainGraph={domainGraph}
      nodesToDisplay={nodesToDisplay}
    />;
  }

  // Debug info
  const debugInfo = useMemo(() => {
    const positionKeys = Object.keys(positions);
    const nodesWithPositions = nodesToDisplay.filter(n => positions[n.id]);
    return {
      domainNodes: domainGraph.nodes.length,
      domainEdges: domainGraph.edges.length,
      conversationMarkers: conversationGraph.markers.length,
      conversationUtterances: conversationGraph.utterances.length,
      nodesToDisplay: nodesToDisplay.length,
      nodesWithPositions: nodesWithPositions.length,
      positionKeys: positionKeys.length,
      markerCounts: markerCounts.size,
      maxCount,
      layoutType,
      samplePositions: positionKeys.slice(0, 3).map(k => ({ id: k, pos: positions[k] }))
    };
  }, [domainGraph, conversationGraph, nodesToDisplay, markerCounts, maxCount, positions, layoutType]);

  return (
    <div style={{ width: '100%', height: '100%', background: '#0a0a0a', position: 'relative' }}>
      {/* Debug overlay */}
      {process.env.NODE_ENV === 'development' && (
        <div style={{
          position: 'absolute',
          top: '10px',
          left: '10px',
          background: 'rgba(0, 0, 0, 0.7)',
          color: 'white',
          padding: '8px',
          borderRadius: '4px',
          fontSize: '11px',
          zIndex: 1000,
          fontFamily: 'monospace'
        }}>
          <div>Domain Nodes: {debugInfo.domainNodes}</div>
          <div>Domain Edges: {debugInfo.domainEdges}</div>
          <div>Markers: {debugInfo.conversationMarkers}</div>
          <div>Utterances: {debugInfo.conversationUtterances}</div>
          <div>Nodes to Display: {debugInfo.nodesToDisplay}</div>
          <div>Nodes with Positions: {debugInfo.nodesWithPositions}</div>
          <div>Position Keys: {debugInfo.positionKeys}</div>
          <div>Layout: {debugInfo.layoutType}</div>
          <div>Active Nodes: {debugInfo.markerCounts}</div>
          <div>Max Count: {debugInfo.maxCount}</div>
          {debugInfo.conversationMarkers > 0 && debugInfo.markerCounts === 0 && (
            <div style={{ color: '#ff6b6b', marginTop: '4px', paddingTop: '4px', borderTop: '1px solid #444' }}>
              ⚠️ Markers don't match domain
            </div>
          )}
        </div>
      )}
      
      {/* Warning if markers don't match domain */}
      {conversationGraph.markers.length > 0 && markerCounts.size === 0 && (
        <div style={{
          position: 'absolute',
          top: '10px',
          right: '10px',
          background: 'rgba(239, 68, 68, 0.95)',
          color: 'white',
          padding: '14px 18px',
          borderRadius: '8px',
          fontSize: '13px',
          zIndex: 1000,
          maxWidth: '380px',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.4)',
          border: '1px solid rgba(255, 255, 255, 0.2)'
        }}>
          <div style={{ fontWeight: 'bold', marginBottom: '6px', fontSize: '14px' }}>
            ⚠️ Domain Mismatch
          </div>
          <div style={{ fontSize: '12px', lineHeight: '1.5', marginBottom: '10px' }}>
            This conversation has <strong>{conversationGraph.markers.length} markers</strong> from a different domain.
          </div>
          <div style={{ 
            fontSize: '12px', 
            marginTop: '10px', 
            padding: '8px 12px',
            background: 'rgba(255, 255, 255, 0.15)',
            borderRadius: '6px',
            lineHeight: '1.5'
          }}>
            <div style={{ marginBottom: '6px', fontWeight: '500' }}>
              📍 How to fix:
            </div>
            <div style={{ fontSize: '11px', opacity: 0.95 }}>
              1. Look in the <strong>left sidebar</strong><br/>
              2. Find this conversation in the list<br/>
              3. Click the <strong>⚡ button</strong> next to it<br/>
              4. Wait for processing to complete
            </div>
          </div>
          <div style={{ fontSize: '11px', marginTop: '10px', opacity: 0.85, fontStyle: 'italic' }}>
            💡 The graph shows all domain nodes. Uncheck "Active Only" to see them all.
          </div>
        </div>
      )}
      <Canvas 
        camera={{ position: [0, 5, 20], fov: 50 }}
        style={{ background: '#0a0a0a' }}
        onCreated={({ gl }) => {
          // Check if WebGL context was created successfully
          if (!gl.getContext()) {
            setWebglError('Failed to create WebGL context');
            setWebglSupported(false);
          }
        }}
        onError={(error: unknown) => {
          logger.error('Canvas error:', error);
          const errorMessage = error instanceof Error ? error.message : 'WebGL rendering error';
          setWebglError(errorMessage);
          setWebglSupported(false);
        }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          failIfMajorPerformanceCaveat: false // Allow fallback to software rendering
        }}
      >
        <ambientLight intensity={0.6} />
        <pointLight position={[10, 10, 10]} intensity={1.2} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} />
        <pointLight position={[0, 10, 0]} intensity={0.8} />
        
        <OrbitControls 
          enableDamping 
          dampingFactor={0.05}
          minDistance={5}
          maxDistance={50}
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
        />

        {/* Pantheon Dome Structure - only render if dome has radius */}
        {layoutType === 'pantheonLayers' && dome && dome.radius > 0 && (
          <PantheonDome
            radius={dome.radius}
            height={dome.height}
            cofferRows={5}
            cofferColumns={16}
            color="#8b7355"
            opacity={0.12}
            oculusRadius={2.5}
            oculusGlowIntensity={1.5}
            oculusColor="#ffd700"
            animationSpeed={0.3}
          />
        )}

        {/* Central sphere for flat ring layout */}
        {layoutType === 'pantheonLayers' && dome && dome.radius === 0 && (
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[2, 32, 32]} />
            <meshStandardMaterial
              color="#4fc3f7"
              emissive="#4fc3f7"
              emissiveIntensity={0.5}
              metalness={0.3}
              roughness={0.4}
            />
          </mesh>
        )}

        {/* Parametric rings for structure (show for rings layout, or as guides for pantheonLayers) */}
        {layoutType === 'rings' && rings && rings.map((ring, idx) => (
          <ParametricRing
            key={ring.type}
            innerRadius={ring.innerRadius}
            outerRadius={ring.outerRadius}
            segments={Math.max(ring.nodeCount, 8)}
            height={ring.height}
            color={ring.color}
            opacity={0.2}
            animationSpeed={0.5 + (idx * 0.1)}
            noiseAmount={0.1}
          />
        ))}

        {/* Ring guides for pantheonLayers - subtle indicators of each layer */}
        {layoutType === 'pantheonLayers' && rings && rings.map((ring, idx) => (
          <ParametricRing
            key={`layer-${ring.type}`}
            innerRadius={ring.innerRadius}
            outerRadius={ring.outerRadius}
            segments={Math.max(ring.nodeCount, 8)}
            height={ring.height}
            color={ring.color}
            opacity={0.08}
            animationSpeed={0.2 + (idx * 0.05)}
            noiseAmount={0.05}
          />
        ))}
        
        {/* Typed edge lines - shows domain graph relationships by type */}
        {(!layerVisibility || layerVisibility.edges) && (
          <TypedEdgeLines
            domainGraph={domainGraph}
            positions={positions}
          />
        )}

        {/* Animated connection lines - adds organic movement (disabled by default) */}
        {false && (
          <AnimatedConnectionLines
            domainGraph={domainGraph}
            conversationGraph={conversationGraph}
            positions={positions}
            markerCounts={markerCounts}
            maxMarkerCount={maxCount}
          />
        )}
        
        {/* Domain nodes (filtered by showActiveOnly) */}
        {nodesToDisplay.length > 0 ? (
          nodesToDisplay.map(node => {
            const position = positions[node.id];
            if (!position) {
              logger.warn(`No position found for node ${node.id} (${node.label})`);
              // Use a default position if missing
              const defaultPos: [number, number, number] = [
                Math.random() * 10 - 5,
                Math.random() * 10 - 5,
                Math.random() * 10 - 5
              ];
              return (
                <DomainNodeSphere
                  key={node.id}
                  position={defaultPos}
                  node={node}
                  heat={(markerCounts.get(node.id) || 0) / maxCount}
                  isSelected={selectedNodeId === node.id}
                  onClick={() => onNodeClick?.(node.id)}
                />
              );
            }
            return (
              <DomainNodeSphere
                key={node.id}
                position={position}
                node={node}
                heat={(markerCounts.get(node.id) || 0) / maxCount}
                isSelected={selectedNodeId === node.id}
                onClick={() => onNodeClick?.(node.id)}
              />
            );
          }).filter(Boolean) // Remove any null entries
        ) : (
          <group>
            {/* Show a warning indicator if no nodes to display */}
            <mesh position={[0, 0, 0]}>
              <boxGeometry args={[2, 2, 2]} />
              <meshStandardMaterial color="#ff0000" wireframe />
            </mesh>
            <Billboard position={[0, 3, 0]}>
              <Text fontSize={0.5} color="#ff0000" anchorX="center">
                No nodes to display
              </Text>
            </Billboard>
          </group>
        )}
        
        {/* Domain edges (filtered to match visible nodes) */}
        {(!layerVisibility || layerVisibility.edges) && edgesToDisplay.map((edge, i) => (
          <EdgeLine
            key={i}
            from={edge.from}
            to={edge.to}
            positions={positions}
            edgeType={edge.type}
            weight={edge.weight}
          />
        ))}

        {/* User trajectory */}
        {(!layerVisibility || layerVisibility.trajectory) && (
          <UserTrajectory
            conversationGraph={conversationGraph}
            positions={positions}
          />
        )}
      </Canvas>
      
      {webglError && (
        <div style={{
          position: 'absolute',
          top: '10px',
          left: '10px',
          right: '10px',
          background: 'rgba(255, 0, 0, 0.8)',
          color: 'white',
          padding: '10px',
          borderRadius: '4px',
          zIndex: 1000
        }}>
          WebGL Error: {webglError}
        </div>
      )}
    </div>
  );
}

