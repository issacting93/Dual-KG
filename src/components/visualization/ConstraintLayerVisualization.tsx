/**
 * Constraint/Tension Layer Visualization
 * Multiple visualization modes for showing bounded personhood and role constraints
 */

import React, { useState, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';
import type { RoleMatrixData, MatrixRole, ConstraintLevel } from '../../types/roleMatrix';
import { logger } from '../../utils/logger';

interface ConstraintLayerVisualizationProps {
  data: RoleMatrixData;
  selectedRoleId?: string | null;
  onRoleSelect?: (role: MatrixRole) => void;
}

type VisualizationMode = 'heatmap' | '3d-landscape' | 'comparison' | 'intensity-map';

// Constraint color palette - WCAG AA compliant, consistent with RoleMatrixGrid
const CONSTRAINT_COLORS: Record<ConstraintLevel, string> = {
  'collapsed': '#A78BFA',  // Lighter purple for better contrast
  'high': '#F87171',       // Lighter red for better contrast
  'medium': '#FBBF24',     // Lighter amber for better contrast
  'low': '#34D399'         // Lighter green for better contrast
};

const BACKGROUND_COLORS = {
  primary: '#0a0a0a',
  secondary: 'rgba(255, 255, 255, 0.05)',
  hover: 'rgba(255, 255, 255, 0.08)'
} as const;

const CONSTRAINT_INTENSITY: Record<ConstraintLevel, number> = {
  'collapsed': 1.0,
  'high': 0.8,
  'medium': 0.5,
  'low': 0.2
};

/**
 * Heatmap Overlay Mode
 * Shows constraint intensity as color intensity on the grid
 */
function HeatmapView({ 
  data, 
  selectedRoleId, 
  onRoleSelect 
}: ConstraintLayerVisualizationProps) {
  const grid = useMemo(() => {
    const cells: (MatrixRole | null)[][] = [];
    const { roleFamilies, psychologicalFunctions } = data.dimensions;

    for (let row = 0; row < roleFamilies.length; row++) {
      cells[row] = [];
      for (let col = 0; col < psychologicalFunctions.length; col++) {
        const roleFamily = roleFamilies[row];
        const psychFunction = psychologicalFunctions[col];
        
        const role = data.matrix.find(
          r => r.roleFamilyId === roleFamily.id && r.psychFunctionId === psychFunction.id
        ) || null;

        cells[row][col] = role;
      }
    }
    return cells;
  }, [data]);

  return (
    <div style={{
      width: '100%',
      height: '100%',
      padding: '20px',
      backgroundColor: '#0a0a0a',
      color: '#fff'
    }}>
      <h3 style={{ marginBottom: '20px', textAlign: 'center' }}>
        Constraint Intensity Heatmap
      </h3>
      
      <div style={{
        display: 'grid',
        gridTemplateColumns: `150px repeat(${data.dimensions.psychologicalFunctions.length}, 1fr)`,
        gridTemplateRows: `60px repeat(${data.dimensions.roleFamilies.length}, 1fr)`,
        gap: '8px',
        maxWidth: '1200px',
        margin: '0 auto'
      }}>
        {/* Column headers */}
        <div style={{ gridColumn: '1', gridRow: '1' }} />
        {data.dimensions.psychologicalFunctions.map((func, col) => (
          <div
            key={func.id}
            style={{
              gridColumn: `${col + 2}`,
              gridRow: '1',
              padding: '8px',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              borderRadius: '4px',
              textAlign: 'center',
              fontSize: '11px',
              fontWeight: '600',
              color: func.color
            }}
          >
            {func.label}
          </div>
        ))}

        {/* Grid cells */}
        {grid.map((row, rowIdx) => (
          <React.Fragment key={`row-${rowIdx}`}>
            {/* Row header */}
            <div
              style={{
                gridColumn: '1',
                gridRow: `${rowIdx + 2}`,
                padding: '8px',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                borderRadius: '4px',
                fontSize: '11px',
                fontWeight: '600',
                color: data.dimensions.roleFamilies[rowIdx].color,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              {data.dimensions.roleFamilies[rowIdx].label}
            </div>

            {/* Cells */}
            {row.map((role, colIdx) => {
              const constraint = role?.constraint;
              const intensity = constraint ? CONSTRAINT_INTENSITY[constraint.level] : 0;
              const color = constraint ? CONSTRAINT_COLORS[constraint.level] : 'rgba(255, 255, 255, 0.1)';
              
              return (
                <div
                  key={`cell-${rowIdx}-${colIdx}`}
                  onClick={() => role && onRoleSelect?.(role)}
                  style={{
                    gridColumn: `${colIdx + 2}`,
                    gridRow: `${rowIdx + 2}`,
                    backgroundColor: `${color}${Math.round(intensity * 255).toString(16).padStart(2, '0')}`,
                    border: `2px solid ${color}${Math.round(intensity * 0.5 * 255).toString(16).padStart(2, '0')}`,
                    borderRadius: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: role ? 'pointer' : 'default',
                    transition: 'all 0.2s ease',
                    position: 'relative',
                    minHeight: '100px'
                  }}
                  onMouseEnter={(e) => {
                    if (role) {
                      e.currentTarget.style.transform = 'scale(1.05)';
                      e.currentTarget.style.zIndex = '10';
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'scale(1)';
                    e.currentTarget.style.zIndex = '1';
                  }}
                >
                  {role && (
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ 
                        fontSize: '12px', 
                        fontWeight: '600',
                        marginBottom: '4px'
                      }}>
                        {role.label}
                      </div>
                      {constraint && (
                        <div style={{
                          fontSize: '10px',
                          opacity: 0.8,
                          textTransform: 'uppercase'
                        }}>
                          {constraint.level}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </React.Fragment>
        ))}
      </div>

      {/* Intensity Legend */}
      <div style={{
        marginTop: '30px',
        padding: '16px',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: '8px',
        maxWidth: '800px',
        margin: '30px auto 0'
      }}>
        <div style={{ fontSize: '12px', fontWeight: '600', marginBottom: '12px' }}>
          Constraint Intensity Scale
        </div>
        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
          {Object.entries(CONSTRAINT_COLORS).map(([level, color]) => (
            <div key={level} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{
                width: '40px',
                height: '20px',
                backgroundColor: `${color}${Math.round(CONSTRAINT_INTENSITY[level as ConstraintLevel] * 255).toString(16).padStart(2, '0')}`,
                border: `1px solid ${color}`,
                borderRadius: '4px'
              }} />
              <span style={{ fontSize: '11px', textTransform: 'capitalize' }}>
                {level} ({Math.round(CONSTRAINT_INTENSITY[level as ConstraintLevel] * 100)}%)
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * 3D Landscape Mode
 * Shows constraint as height (Z-axis) in a 3D landscape
 */
function Landscape3DView({ 
  data, 
  selectedRoleId, 
  onRoleSelect 
}: ConstraintLayerVisualizationProps) {
  const rolePositions = useMemo(() => {
    const positions: Array<{
      role: MatrixRole;
      position: [number, number, number];
      constraint: ConstraintLevel;
    }> = [];

    const { roleFamilies, psychologicalFunctions } = data.dimensions;

    data.matrix.forEach(role => {
      const rowIdx = roleFamilies.findIndex(f => f.id === role.roleFamilyId);
      const colIdx = psychologicalFunctions.findIndex(f => f.id === role.psychFunctionId);
      
      if (rowIdx >= 0 && colIdx >= 0 && role.constraint) {
        const x = (colIdx - 2) * 3; // Center columns
        const y = (rowIdx - 2) * 3; // Center rows
        const z = CONSTRAINT_INTENSITY[role.constraint.level] * 5; // Height based on constraint
        
        positions.push({
          role,
          position: [x, z, y], // Note: y and z swapped for better viewing
          constraint: role.constraint.level
        });
      }
    });

    return positions;
  }, [data]);

  return (
    <div style={{ width: '100%', height: '100%', background: '#0a0a0a' }}>
      <div style={{
        position: 'absolute',
        top: '20px',
        left: '20px',
        zIndex: 10,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        padding: '12px',
        borderRadius: '8px',
        color: '#fff',
        fontSize: '12px'
      }}>
        <div style={{ fontWeight: '600', marginBottom: '8px' }}>3D Constraint Landscape</div>
        <div style={{ fontSize: '11px', opacity: 0.8 }}>
          Height = Constraint Intensity<br />
          Purple = Collapsed (AI-only)<br />
          Red = High Constraint<br />
          Orange = Medium<br />
          Green = Low
        </div>
      </div>

      <Canvas camera={{ position: [10, 8, 10], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <pointLight position={[-10, 5, -10]} intensity={0.5} />

        {/* Ground plane */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]}>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial color="#1a1a1a" opacity={0.3} transparent />
        </mesh>

        {/* Constraint bars */}
        {rolePositions.map(({ role, position, constraint }) => {
          const color = CONSTRAINT_COLORS[constraint];
          const isSelected = selectedRoleId === role.roleId;
          
          return (
            <group key={role.roleId} position={position}>
              {/* Bar */}
              <mesh
                onClick={() => onRoleSelect?.(role)}
                onPointerOver={() => document.body.style.cursor = 'pointer'}
                onPointerOut={() => document.body.style.cursor = 'default'}
              >
                <boxGeometry args={[0.8, position[1] * 2, 0.8]} />
                <meshStandardMaterial
                  color={color}
                  emissive={color}
                  emissiveIntensity={isSelected ? 0.8 : 0.3}
                  metalness={0.5}
                  roughness={0.3}
                />
              </mesh>

              {/* Label */}
              {isSelected && (
                <Text
                  position={[0, position[1] + 1, 0]}
                  fontSize={0.3}
                  color="#fff"
                  anchorX="center"
                  anchorY="middle"
                >
                  {role.label}
                </Text>
              )}
            </group>
          );
        })}

        {/* Grid lines */}
        {Array.from({ length: 5 }, (_, i) => (
          <React.Fragment key={`grid-${i}`}>
            <line>
              <bufferGeometry>
                <bufferAttribute
                  attach="attributes-position"
                  count={2}
                  array={new Float32Array([
                    (i - 2) * 3, 0, -6,
                    (i - 2) * 3, 0, 6
                  ])}
                  itemSize={3}
                />
              </bufferGeometry>
              <lineBasicMaterial color="#333" />
            </line>
            <line>
              <bufferGeometry>
                <bufferAttribute
                  attach="attributes-position"
                  count={2}
                  array={new Float32Array([
                    -6, 0, (i - 2) * 3,
                    6, 0, (i - 2) * 3
                  ])}
                  itemSize={3}
                />
              </bufferGeometry>
              <lineBasicMaterial color="#333" />
            </line>
          </React.Fragment>
        ))}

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

/**
 * Comparison View
 * Side-by-side: Human-Human (constrained) vs Human-AI (collapsed)
 */
function ComparisonView({ 
  data, 
  selectedRoleId, 
  onRoleSelect 
}: ConstraintLayerVisualizationProps) {
  const grid = useMemo(() => {
    const cells: (MatrixRole | null)[][] = [];
    const { roleFamilies, psychologicalFunctions } = data.dimensions;

    for (let row = 0; row < roleFamilies.length; row++) {
      cells[row] = [];
      for (let col = 0; col < psychologicalFunctions.length; col++) {
        const roleFamily = roleFamilies[row];
        const psychFunction = psychologicalFunctions[col];
        
        const role = data.matrix.find(
          r => r.roleFamilyId === roleFamily.id && r.psychFunctionId === psychFunction.id
        ) || null;

        cells[row][col] = role;
      }
    }
    return cells;
  }, [data]);

  return (
    <div style={{
      width: '100%',
      height: '100%',
      padding: '20px',
      backgroundColor: '#0a0a0a',
      color: '#fff',
      overflow: 'auto'
    }}>
      <h3 style={{ marginBottom: '20px', textAlign: 'center' }}>
        Human-Human vs Human-AI Constraint Comparison
      </h3>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '30px',
        maxWidth: '1400px',
        margin: '0 auto'
      }}>
        {/* Human-Human (Constrained) */}
        <div>
          <h4 style={{ 
            marginBottom: '15px', 
            padding: '10px',
            backgroundColor: '#EF444420',
            borderRadius: '6px',
            textAlign: 'center'
          }}>
            Human-Human (Constrained)
          </h4>
          <div style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${data.dimensions.psychologicalFunctions.length}, 1fr)`,
            gridTemplateRows: `60px repeat(${data.dimensions.roleFamilies.length}, 1fr)`,
            gap: '6px'
          }}>
            {/* Headers */}
            {data.dimensions.psychologicalFunctions.map((func, col) => (
              <div
                key={func.id}
                style={{
                  gridColumn: `${col + 1}`,
                  gridRow: '1',
                  padding: '6px',
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  borderRadius: '4px',
                  textAlign: 'center',
                  fontSize: '10px',
                  fontWeight: '600',
                  color: func.color
                }}
              >
                {func.label}
              </div>
            ))}

            {/* Cells */}
            {grid.map((row, rowIdx) => (
              <React.Fragment key={`row-${rowIdx}`}>
                {row.map((role, colIdx) => {
                  const constraint = role?.constraint;
                  const isConstrained = constraint && constraint.level !== 'collapsed';
                  
                  return (
                    <div
                      key={`cell-${rowIdx}-${colIdx}`}
                      style={{
                        gridColumn: `${colIdx + 1}`,
                        gridRow: `${rowIdx + 2}`,
                        backgroundColor: isConstrained 
                          ? `${CONSTRAINT_COLORS[constraint!.level]}40`
                          : 'rgba(100, 100, 100, 0.2)',
                        border: `1px solid ${isConstrained ? CONSTRAINT_COLORS[constraint!.level] : '#666'}`,
                        borderRadius: '4px',
                        padding: '8px',
                        fontSize: '10px',
                        textAlign: 'center',
                        minHeight: '80px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        opacity: isConstrained ? 1 : 0.3
                      }}
                    >
                      {role?.label || '—'}
                    </div>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Human-AI (Collapsed) */}
        <div>
          <h4 style={{ 
            marginBottom: '15px', 
            padding: '10px',
            backgroundColor: '#8B5CF620',
            borderRadius: '6px',
            textAlign: 'center'
          }}>
            Human-AI (Collapsed/Unconstrained)
          </h4>
          <div style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${data.dimensions.psychologicalFunctions.length}, 1fr)`,
            gridTemplateRows: `60px repeat(${data.dimensions.roleFamilies.length}, 1fr)`,
            gap: '6px'
          }}>
            {/* Headers */}
            {data.dimensions.psychologicalFunctions.map((func, col) => (
              <div
                key={func.id}
                style={{
                  gridColumn: `${col + 1}`,
                  gridRow: '1',
                  padding: '6px',
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  borderRadius: '4px',
                  textAlign: 'center',
                  fontSize: '10px',
                  fontWeight: '600',
                  color: func.color
                }}
              >
                {func.label}
              </div>
            ))}

            {/* Cells */}
            {grid.map((row, rowIdx) => (
              <React.Fragment key={`row-${rowIdx}`}>
                {row.map((role, colIdx) => {
                  const constraint = role?.constraint;
                  const isCollapsed = constraint?.level === 'collapsed';
                  
                  return (
                    <div
                      key={`cell-${rowIdx}-${colIdx}`}
                      onClick={() => role && onRoleSelect?.(role)}
                      style={{
                        gridColumn: `${colIdx + 1}`,
                        gridRow: `${rowIdx + 2}`,
                        backgroundColor: isCollapsed 
                          ? `${CONSTRAINT_COLORS.collapsed}60`
                          : 'rgba(139, 115, 85, 0.3)',
                        border: `2px dashed ${isCollapsed ? CONSTRAINT_COLORS.collapsed : '#8B7355'}`,
                        borderRadius: '4px',
                        padding: '8px',
                        fontSize: '10px',
                        textAlign: 'center',
                        minHeight: '80px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: role ? 'pointer' : 'default',
                        transition: 'all 0.2s ease'
                      }}
                      onMouseEnter={(e) => {
                        if (role) {
                          e.currentTarget.style.transform = 'scale(1.05)';
                          e.currentTarget.style.backgroundColor = isCollapsed 
                            ? `${CONSTRAINT_COLORS.collapsed}80`
                            : 'rgba(139, 115, 85, 0.5)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'scale(1)';
                        e.currentTarget.style.backgroundColor = isCollapsed 
                          ? `${CONSTRAINT_COLORS.collapsed}60`
                          : 'rgba(139, 115, 85, 0.3)';
                      }}
                    >
                      {role?.label || '—'}
                    </div>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      <div style={{
        marginTop: '30px',
        padding: '16px',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: '8px',
        maxWidth: '800px',
        margin: '30px auto 0',
        fontSize: '12px',
        lineHeight: '1.6'
      }}>
        <strong>Key Insight:</strong> In Human-Human interactions, roles are constrained by ethical reciprocity, 
        mutual vulnerability, and institutional boundaries. In Human-AI interactions, these constraints collapse, 
        allowing roles that would be impossible or problematic in human relationships (shown in purple/dashed).
      </div>
    </div>
  );
}

/**
 * Main Component
 */
export function ConstraintLayerVisualization({
  data,
  selectedRoleId,
  onRoleSelect
}: ConstraintLayerVisualizationProps) {
  const [mode, setMode] = useState<VisualizationMode>('heatmap');

  return (
    <div style={{
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: '#0a0a0a',
      color: '#fff'
    }}>
      {/* Mode Selector */}
      <div style={{
        padding: '16px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        display: 'flex',
        gap: '12px',
        justifyContent: 'center',
        flexWrap: 'wrap'
      }}>
        {(['heatmap', '3d-landscape', 'comparison'] as VisualizationMode[]).map(m => (
          <button
            key={m}
            onClick={() => setMode(m)}
            style={{
              padding: '8px 16px',
              backgroundColor: mode === m ? '#8B5CF6' : 'rgba(255, 255, 255, 0.1)',
              border: `1px solid ${mode === m ? '#8B5CF6' : 'rgba(255, 255, 255, 0.2)'}`,
              borderRadius: '6px',
              color: '#fff',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: mode === m ? '600' : '400',
              textTransform: 'capitalize',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              if (mode !== m) {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.15)';
              }
            }}
            onMouseLeave={(e) => {
              if (mode !== m) {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
              }
            }}
          >
            {m.replace('-', ' ')}
          </button>
        ))}
      </div>

      {/* Visualization Content */}
      <div style={{ flex: 1, overflow: 'auto' }}>
        {mode === 'heatmap' && (
          <HeatmapView 
            data={data} 
            selectedRoleId={selectedRoleId} 
            onRoleSelect={onRoleSelect} 
          />
        )}
        {mode === '3d-landscape' && (
          <Landscape3DView 
            data={data} 
            selectedRoleId={selectedRoleId} 
            onRoleSelect={onRoleSelect} 
          />
        )}
        {mode === 'comparison' && (
          <ComparisonView 
            data={data} 
            selectedRoleId={selectedRoleId} 
            onRoleSelect={onRoleSelect} 
          />
        )}
      </div>
    </div>
  );
}

