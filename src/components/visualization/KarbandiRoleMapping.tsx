/**
 * Karbandi Role Mapping Visualization
 * Concentric rings representing role stability/acceptability
 * Radial segments for role families
 */

import React, { useState, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Text, Line } from '@react-three/drei';
import * as THREE from 'three';
import type { KarbandiRoleMapping, RoleEmergenceData } from '../../types/roleEmergence';

interface KarbandiRoleMappingProps {
  mapping: KarbandiRoleMapping;
  roles: RoleEmergenceData[];
  selectedRoleId?: string | null;
  onRoleSelect?: (role: RoleEmergenceData) => void;
}

const RING_MEANINGS = {
  'core': { label: 'Core Assigned', color: '#10B981' },
  'supported': { label: 'Supported', color: '#3B82F6' },
  'tolerated': { label: 'Tolerated Emergent', color: '#F59E0B' },
  'problematic': { label: 'Problematic', color: '#EF4444' },
  'forbidden': { label: 'Forbidden', color: '#6B7280' }
};

const SEGMENT_COLORS = [
  '#3B82F6', // Informational
  '#8B5CF6', // Educational
  '#EC4899', // Creative
  '#F59E0B', // Emotional
  '#EF4444', // Intimate
  '#10B981', // Authority
  '#06B6D4', // Service
  '#6366F1'  // Novel
];

function RingSegment({
  ringIndex,
  segmentIndex,
  mapping,
  roles,
  selectedRoleId,
  onRoleSelect
}: {
  ringIndex: number;
  segmentIndex: number;
  mapping: KarbandiRoleMapping;
  roles: RoleEmergenceData[];
  selectedRoleId?: string | null;
  onRoleSelect?: (role: RoleEmergenceData) => void;
}) {
  const ring = mapping.rings[ringIndex];
  const segment = mapping.segments[segmentIndex];
  const cell = mapping.roleCells.find(
    c => c.ringIndex === ringIndex && c.segmentIndex === segmentIndex
  );

  if (!ring || !segment) return null;

  const role = cell ? roles.find(r => r.roleId === cell.roleId) : null;
  const isSelected = role && selectedRoleId === role.roleId;

  const startAngle = (segment.startAngle * Math.PI) / 180;
  const endAngle = (segment.endAngle * Math.PI) / 180;
  const innerRadius = ring.innerRadius;
  const outerRadius = ring.outerRadius;
  const segments = 32;

  // Create arc geometry
  const points: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i++) {
    const angle = startAngle + (endAngle - startAngle) * (i / segments);
    points.push(new THREE.Vector3(
      innerRadius * Math.cos(angle),
      0,
      innerRadius * Math.sin(angle)
    ));
  }
  for (let i = segments; i >= 0; i--) {
    const angle = startAngle + (endAngle - startAngle) * (i / segments);
    points.push(new THREE.Vector3(
      outerRadius * Math.cos(angle),
      0,
      outerRadius * Math.sin(angle)
    ));
  }
  points.push(points[0]); // Close the shape

  const color = cell 
    ? (isSelected ? '#fff' : segment.color)
    : ring.color;
  const opacity = cell ? (0.3 + cell.brightness * 0.5) : 0.1;

  return (
    <group>
      {/* Segment shape */}
      <mesh
        onClick={() => role && onRoleSelect?.(role)}
        onPointerOver={() => document.body.style.cursor = role ? 'pointer' : 'default'}
        onPointerOut={() => document.body.style.cursor = 'default'}
      >
        <shapeGeometry args={[new THREE.Shape(points.map(p => new THREE.Vector2(p.x, p.z)))]} />
        <meshStandardMaterial
          color={color}
          opacity={opacity}
          transparent
          emissive={isSelected ? color : '#000'}
          emissiveIntensity={isSelected ? 0.5 : 0}
        />
      </mesh>

      {/* Pattern overlay for stability */}
      {cell && cell.pattern === 'crosshatched' && (
        <mesh>
          <shapeGeometry args={[new THREE.Shape(points.map(p => new THREE.Vector2(p.x, p.z)))]} />
          <meshStandardMaterial
            color={color}
            opacity={0.2}
            transparent
            wireframe
          />
        </mesh>
      )}

      {/* Label */}
      {role && (
        <Text
          position={[
            ((innerRadius + outerRadius) / 2) * Math.cos((startAngle + endAngle) / 2),
            0.1,
            ((innerRadius + outerRadius) / 2) * Math.sin((startAngle + endAngle) / 2)
          ]}
          fontSize={0.3}
          color={isSelected ? '#fff' : color}
          anchorX="center"
          anchorY="middle"
          maxWidth={outerRadius - innerRadius}
        >
          {role.label}
        </Text>
      )}
    </group>
  );
}

export function KarbandiRoleMappingViz({
  mapping,
  roles,
  selectedRoleId,
  onRoleSelect
}: KarbandiRoleMappingProps) {
  const [hoveredRing, setHoveredRing] = useState<number | null>(null);

  return (
    <div style={{ width: '100%', height: '100%', background: '#0a0a0a' }}>
      {/* Legend */}
      <div style={{
        position: 'absolute',
        top: '20px',
        left: '20px',
        zIndex: 10,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: '16px',
        borderRadius: '8px',
        color: '#fff',
        fontSize: '12px',
        maxWidth: '250px'
      }}>
        <div style={{ fontWeight: '600', marginBottom: '12px' }}>Ring Meanings</div>
        {mapping.rings.map((ring, idx) => (
          <div
            key={idx}
            onMouseEnter={() => setHoveredRing(idx)}
            onMouseLeave={() => setHoveredRing(null)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '6px',
              padding: '4px',
              backgroundColor: hoveredRing === idx ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            <div style={{
              width: '16px',
              height: '16px',
              borderRadius: '50%',
              backgroundColor: ring.color,
              border: '1px solid rgba(255, 255, 255, 0.3)'
            }} />
            <span>{ring.label}</span>
          </div>
        ))}
      </div>

      <Canvas camera={{ position: [0, 10, 10], fov: 50 }}>
        <ambientLight intensity={0.6} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <pointLight position={[-10, 5, -10]} intensity={0.5} />

        {/* Ground plane */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}>
          <circleGeometry args={[mapping.rings[mapping.rings.length - 1].outerRadius + 2, 64]} />
          <meshStandardMaterial color="#1a1a1a" opacity={0.3} transparent />
        </mesh>

        {/* Render rings and segments */}
        {mapping.rings.map((ring, ringIdx) => (
          <React.Fragment key={`ring-${ringIdx}`}>
            {/* Ring outline */}
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[ring.innerRadius, ring.outerRadius, 64]} />
              <meshStandardMaterial
                color={ring.color}
                opacity={0.3}
                transparent
                side={THREE.DoubleSide}
              />
            </mesh>

            {/* Segments */}
            {mapping.segments.map((segment, segIdx) => (
              <RingSegment
                key={`segment-${ringIdx}-${segIdx}`}
                ringIndex={ringIdx}
                segmentIndex={segIdx}
                mapping={mapping}
                roles={roles}
                selectedRoleId={selectedRoleId}
                onRoleSelect={onRoleSelect}
              />
            ))}
          </React.Fragment>
        ))}

        {/* Center node */}
        <mesh position={[0, 0.2, 0]}>
          <sphereGeometry args={[0.5, 16, 16]} />
          <meshStandardMaterial
            color="#10B981"
            emissive="#10B981"
            emissiveIntensity={0.8}
          />
        </mesh>
        <Text
          position={[0, 1, 0]}
          fontSize={0.4}
          color="#fff"
          anchorX="center"
          anchorY="middle"
        >
          Core
        </Text>

        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={5}
          maxDistance={30}
        />
      </Canvas>
    </div>
  );
}

