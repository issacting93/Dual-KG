/**
 * Emergent Role Cluster Visualization
 * 3D visualization of discovered roles
 */

import { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Text, Billboard } from '@react-three/drei';
import * as THREE from 'three';
import type { EmergentRole, RoleRelationship } from '../../types/emergentRoles';

interface EmergentRoleClusterProps {
  roles: EmergentRole[];
  relationships: RoleRelationship[];
  selectedRoleId?: string | null;
  onRoleClick?: (roleId: string) => void;
}

interface RolePosition {
  role: EmergentRole;
  position: [number, number, number];
  size: number;
  color: string;
}

// Calculate 3D position based on marker profile
function calculateRolePosition(role: EmergentRole): [number, number, number] {
  // Use marker composition as coordinates
  const roleWeight = role.markerProfile.roles.reduce((sum, m) => sum + m.weight, 0) / Math.max(role.markerProfile.roles.length, 1);
  const stanceWeight = role.markerProfile.stances.reduce((sum, m) => sum + m.weight, 0) / Math.max(role.markerProfile.stances.length, 1);
  const moveWeight = role.markerProfile.moves.reduce((sum, m) => sum + m.weight, 0) / Math.max(role.markerProfile.moves.length, 1);

  // Map to 3D space (scale appropriately)
  const x = (roleWeight - 0.5) * 10;
  const y = (stanceWeight - 0.5) * 10;
  const z = (moveWeight - 0.5) * 10;

  return [x, y, z];
}

// Get color based on primary marker dimension
function getRoleColor(role: EmergentRole): string {
  // Determine primary dimension
  const dimensions = {
    roles: role.markerProfile.roles.length,
    stances: role.markerProfile.stances.length,
    moves: role.markerProfile.moves.length,
    emotions: role.markerProfile.emotions.length,
    patterns: role.markerProfile.patterns.length
  };

  const maxDim = Object.entries(dimensions).reduce((a, b) => 
    dimensions[a[0] as keyof typeof dimensions] > dimensions[b[0] as keyof typeof dimensions] ? a : b
  )[0];

  // Color scheme based on dimension (matching updated Tailwind-like palette)
  const colors: Record<string, string> = {
    roles: '#2563EB',      // blue-600 - representative of Role dimension
    stances: '#DC2626',    // red-600 - representative of Stance dimension
    moves: '#F59E0B',     // amber-500 - representative of SocialMove dimension
    emotions: '#3B82F6',  // blue-500 - representative of Emotion dimension
    patterns: '#1E293B'   // slate-800 - representative of Pattern dimension
  };

  return colors[maxDim] || '#888888';
}

// Calculate size based on support (how common the role is)
function calculateRoleSize(role: EmergentRole, maxSupport: number): number {
  const normalizedSupport = role.discovery.support / maxSupport;
  return 0.3 + (normalizedSupport * 0.5); // Base size + scaled by support
}

function RoleSphere({
  position,
  role,
  isSelected,
  onClick
}: {
  position: [number, number, number];
  role: EmergentRole;
  isSelected: boolean;
  onClick?: () => void;
}) {
  const size = useMemo(() => {
    const baseSize = 0.4;
    const supportSize = Math.sqrt(role.discovery.support) * 0.1;
    return baseSize + supportSize;
  }, [role.discovery.support]);

  const color = getRoleColor(role);
  const scale = isSelected ? 1.5 : 1.0;
  const glowIntensity = isSelected ? 0.8 : (0.3 + role.discovery.confidence * 0.5);

  return (
    <group position={position}>
      {/* Outer glow */}
      <mesh>
        <sphereGeometry args={[size * scale + 0.1, 16, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={glowIntensity}
          transparent
          opacity={isSelected ? 0.4 : 0.2}
        />
      </mesh>
      
      {/* Main sphere */}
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
        <sphereGeometry args={[size * scale, 16, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={glowIntensity}
          metalness={0.3}
          roughness={0.4}
        />
      </mesh>

      {/* Selection ring */}
      {isSelected && (
        <mesh>
          <torusGeometry args={[size * scale + 0.2, 0.05, 8, 32]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive="#ffffff"
            emissiveIntensity={0.8}
          />
        </mesh>
      )}

      {/* Label */}
      <Billboard position={[0, size * scale + 0.5, 0]}>
        <Text
          fontSize={0.3}
          color={isSelected ? '#ffffff' : '#cccccc'}
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.02}
          outlineColor="#000000"
        >
          {role.label}
        </Text>
      </Billboard>

      {/* Confidence indicator */}
      <Billboard position={[0, size * scale + 0.8, 0]}>
        <Text
          fontSize={0.15}
          color="#aaaaaa"
          anchorX="center"
          anchorY="middle"
        >
          {(role.discovery.confidence * 100).toFixed(0)}% • {role.discovery.support} convs
        </Text>
      </Billboard>
    </group>
  );
}

function RelationshipLine({
  source,
  target,
  relationship
}: {
  source: [number, number, number];
  target: [number, number, number];
  relationship: RoleRelationship;
}) {
  const color = relationship.type === 'TRANSITIONS_TO' 
    ? '#FFD93D' 
    : relationship.type === 'CO_OCCURS_WITH'
    ? '#6BCF7F'
    : '#FF6B6B';

  const opacity = relationship.strength;

  return (
    <line>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={2}
          array={new Float32Array([...source, ...target])}
          itemSize={3}
        />
      </bufferGeometry>
      <lineBasicMaterial
        color={color}
        transparent
        opacity={opacity}
        linewidth={2}
      />
    </line>
  );
}

export function EmergentRoleCluster({
  roles,
  relationships,
  selectedRoleId,
  onRoleClick
}: EmergentRoleClusterProps) {
  const rolePositions = useMemo(() => {
    const maxSupport = Math.max(...roles.map(r => r.discovery.support), 1);

    return roles.map(role => {
      const position = calculateRolePosition(role);
      const size = calculateRoleSize(role, maxSupport);
      const color = getRoleColor(role);

      return {
        role,
        position,
        size,
        color
      };
    });
  }, [roles]);

  // Build relationship map
  const relationshipMap = useMemo(() => {
    const map = new Map<string, RoleRelationship[]>();
    relationships.forEach(rel => {
      if (!map.has(rel.source)) {
        map.set(rel.source, []);
      }
      map.get(rel.source)!.push(rel);
    });
    return map;
  }, [relationships]);

  // Find position for role ID
  const getRolePosition = (roleId: string): [number, number, number] | null => {
    const pos = rolePositions.find(rp => rp.role.id === roleId);
    return pos ? pos.position : null;
  };

  return (
    <div style={{ width: '100%', height: '100%', background: '#0a0a0a' }}>
      <Canvas camera={{ position: [0, 0, 15], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} />

        {/* Render role spheres */}
        {rolePositions.map(({ role, position }) => (
          <RoleSphere
            key={role.id}
            position={position}
            role={role}
            isSelected={selectedRoleId === role.id}
            onClick={() => onRoleClick?.(role.id)}
          />
        ))}

        {/* Render relationships */}
        {relationships.map((relationship, idx) => {
          const sourcePos = getRolePosition(relationship.source);
          const targetPos = getRolePosition(relationship.target);
          
          if (!sourcePos || !targetPos) return null;

          return (
            <RelationshipLine
              key={`${relationship.source}-${relationship.target}-${idx}`}
              source={sourcePos}
              target={targetPos}
              relationship={relationship}
            />
          );
        })}

        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={5}
          maxDistance={50}
        />
      </Canvas>
    </div>
  );
}

