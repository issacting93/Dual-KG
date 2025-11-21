/**
 * Comparative Role Analysis
 * Side-by-side comparison of Human-Human vs Human-AI role dynamics
 */

import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { ComparativeAnalysis, RoleEmergenceData } from '../../types/roleEmergence';

interface ComparativeRoleAnalysisProps {
  analysis: ComparativeAnalysis;
  roles: RoleEmergenceData[];
  selectedRoleId?: string | null;
  onRoleSelect?: (role: RoleEmergenceData) => void;
}

export function ComparativeRoleAnalysis({
  analysis,
  roles,
  selectedRoleId,
  onRoleSelect
}: ComparativeRoleAnalysisProps) {
  const [viewMode, setViewMode] = useState<'side-by-side' | 'overlay' | 'divergence'>('side-by-side');

  // Render karbandi structure for a role distribution
  const renderKarbandi = (
    roleDistribution: Record<string, number>,
    color: string,
    position: [number, number, number]
  ) => {
    const maxRadius = 8;
    const rings = 5;
    
    return (
      <group position={position}>
        {/* Rings */}
        {Array.from({ length: rings }, (_, i) => {
          const radius = (i + 1) * (maxRadius / rings);
          return (
            <mesh key={`ring-${i}`} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[radius - 0.2, radius + 0.2, 64]} />
              <meshStandardMaterial
                color={color}
                opacity={0.2}
                transparent
                side={THREE.DoubleSide}
              />
            </mesh>
          );
        })}

        {/* Role nodes */}
        {Object.entries(roleDistribution).map(([roleId, frequency], idx) => {
          const role = roles.find(r => r.roleId === roleId);
          if (!role) return null;

          const angle = (idx / Object.keys(roleDistribution).length) * Math.PI * 2;
          const radius = 3 + (frequency * 4);
          const x = radius * Math.cos(angle);
          const z = radius * Math.sin(angle);

          return (
            <mesh
              key={roleId}
              position={[x, 0.1, z]}
              onClick={() => onRoleSelect?.(role)}
            >
              <sphereGeometry args={[0.3 + frequency * 0.5, 16, 16]} />
              <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={frequency * 0.5}
              />
            </mesh>
          );
        })}
      </group>
    );
  };

  return (
    <div style={{
      width: '100%',
      height: '100%',
      padding: '20px',
      backgroundColor: '#0a0a0a',
      color: '#fff',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Header */}
      <div style={{ marginBottom: '20px' }}>
        <h2 style={{ margin: '0 0 8px 0', fontSize: '20px', fontWeight: '600' }}>
          Comparative Role Analysis
        </h2>
        <p style={{ margin: 0, fontSize: '12px', opacity: 0.7 }}>
          Human-Human vs Human-AI Role Dynamics
        </p>
      </div>

      {/* View Mode Toggle */}
      <div style={{
        display: 'flex',
        gap: '12px',
        marginBottom: '20px',
        padding: '12px',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: '6px'
      }}>
        {(['side-by-side', 'overlay', 'divergence'] as const).map(mode => (
          <button
            key={mode}
            onClick={() => setViewMode(mode)}
            style={{
              padding: '6px 14px',
              backgroundColor: viewMode === mode ? '#8B5CF6' : 'rgba(255, 255, 255, 0.1)',
              border: `1px solid ${viewMode === mode ? '#8B5CF6' : 'rgba(255, 255, 255, 0.2)'}`,
              borderRadius: '6px',
              color: '#fff',
              cursor: 'pointer',
              fontSize: '12px',
              textTransform: 'capitalize'
            }}
          >
            {mode.replace('-', ' ')}
          </button>
        ))}
      </div>

      {/* Visualization */}
      <div style={{ flex: 1, position: 'relative' }}>
        {viewMode === 'side-by-side' && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '20px',
            height: '100%'
          }}>
            {/* Human-Human */}
            <div style={{
              border: '2px solid #3B82F6',
              borderRadius: '8px',
              padding: '12px',
              backgroundColor: 'rgba(59, 130, 246, 0.05)'
            }}>
              <h3 style={{
                margin: '0 0 12px 0',
                fontSize: '14px',
                fontWeight: '600',
                textAlign: 'center',
                color: '#3B82F6'
              }}>
                Human-Human Relationships
              </h3>
              <div style={{ height: 'calc(100% - 40px)', position: 'relative' }}>
                <Canvas camera={{ position: [0, 8, 8], fov: 50 }}>
                  <ambientLight intensity={0.5} />
                  <pointLight position={[10, 10, 10]} intensity={1} />
                  {renderKarbandi(analysis.humanHuman.roleDistribution, '#3B82F6', [0, 0, 0])}
                  <OrbitControls enablePan={false} enableZoom={true} enableRotate={true} />
                </Canvas>
              </div>
              <div style={{
                marginTop: '12px',
                padding: '8px',
                backgroundColor: 'rgba(0, 0, 0, 0.3)',
                borderRadius: '4px',
                fontSize: '10px'
              }}>
                <div>Reciprocity: {Math.round(analysis.humanHuman.averageReciprocity * 100)}%</div>
                <div>Boundary Strength: {Math.round(analysis.humanHuman.boundaryStrength * 100)}%</div>
                <div>Role Velocity: {analysis.humanHuman.roleVelocity.toFixed(2)}</div>
              </div>
            </div>

            {/* Human-AI */}
            <div style={{
              border: '2px dashed #8B5CF6',
              borderRadius: '8px',
              padding: '12px',
              backgroundColor: 'rgba(139, 92, 246, 0.05)'
            }}>
              <h3 style={{
                margin: '0 0 12px 0',
                fontSize: '14px',
                fontWeight: '600',
                textAlign: 'center',
                color: '#8B5CF6'
              }}>
                Human-AI Relationships
              </h3>
              <div style={{ height: 'calc(100% - 40px)', position: 'relative' }}>
                <Canvas camera={{ position: [0, 8, 8], fov: 50 }}>
                  <ambientLight intensity={0.5} />
                  <pointLight position={[10, 10, 10]} intensity={1} />
                  {renderKarbandi(analysis.humanAI.roleDistribution, '#8B5CF6', [0, 0, 0])}
                  <OrbitControls enablePan={false} enableZoom={true} enableRotate={true} />
                </Canvas>
              </div>
              <div style={{
                marginTop: '12px',
                padding: '8px',
                backgroundColor: 'rgba(0, 0, 0, 0.3)',
                borderRadius: '4px',
                fontSize: '10px'
              }}>
                <div>Reciprocity: {Math.round(analysis.humanAI.averageReciprocity * 100)}%</div>
                <div>Boundary Strength: {Math.round(analysis.humanAI.boundaryStrength * 100)}%</div>
                <div>Role Velocity: {analysis.humanAI.roleVelocity.toFixed(2)}</div>
              </div>
            </div>
          </div>
        )}

        {viewMode === 'overlay' && (
          <div style={{
            border: '2px solid #8B5CF6',
            borderRadius: '8px',
            height: '100%',
            position: 'relative'
          }}>
            <Canvas camera={{ position: [0, 8, 8], fov: 50 }}>
              <ambientLight intensity={0.5} />
              <pointLight position={[10, 10, 10]} intensity={1} />
              
              {/* Human-Human (ghosted) */}
              <group opacity={0.3}>
                {renderKarbandi(analysis.humanHuman.roleDistribution, '#3B82F6', [0, 0, 0])}
              </group>
              
              {/* Human-AI (foreground) */}
              <group>
                {renderKarbandi(analysis.humanAI.roleDistribution, '#8B5CF6', [0, 0, 0])}
              </group>

              <OrbitControls enablePan={false} enableZoom={true} enableRotate={true} />
            </Canvas>
          </div>
        )}

        {viewMode === 'divergence' && (
          <div style={{
            padding: '20px',
            height: '100%',
            overflow: 'auto'
          }}>
            <h3 style={{ margin: '0 0 20px 0', fontSize: '16px', fontWeight: '600' }}>
              Divergence Analysis
            </h3>

            {/* Divergence Score */}
            <div style={{
              marginBottom: '30px',
              padding: '20px',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              borderRadius: '8px'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '12px'
              }}>
                <span style={{ fontSize: '14px', fontWeight: '600' }}>Overall Divergence Score</span>
                <span style={{
                  fontSize: '24px',
                  fontWeight: '700',
                  color: analysis.divergence.overallDivergenceScore > 0.6 ? '#EF4444' : '#F59E0B'
                }}>
                  {Math.round(analysis.divergence.overallDivergenceScore * 100)}%
                </span>
              </div>
              <div style={{
                width: '100%',
                height: '16px',
                backgroundColor: 'rgba(0, 0, 0, 0.3)',
                borderRadius: '8px',
                overflow: 'hidden'
              }}>
                <div style={{
                  width: `${analysis.divergence.overallDivergenceScore * 100}%`,
                  height: '100%',
                  backgroundColor: analysis.divergence.overallDivergenceScore > 0.6 ? '#EF4444' : '#F59E0B',
                  transition: 'width 0.3s ease'
                }} />
              </div>
            </div>

            {/* Roles Only in AI */}
            {analysis.divergence.rolesOnlyInAI.length > 0 && (
              <div style={{
                marginBottom: '20px',
                padding: '16px',
                backgroundColor: 'rgba(139, 92, 246, 0.1)',
                border: '1px solid #8B5CF6',
                borderRadius: '6px'
              }}>
                <h4 style={{ margin: '0 0 12px 0', fontSize: '13px', fontWeight: '600', color: '#8B5CF6' }}>
                  Roles Only in AI (Collapsed Roles)
                </h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {analysis.divergence.rolesOnlyInAI.map(roleId => {
                    const role = roles.find(r => r.roleId === roleId);
                    return (
                      <div
                        key={roleId}
                        onClick={() => role && onRoleSelect?.(role)}
                        style={{
                          padding: '6px 12px',
                          backgroundColor: '#8B5CF6',
                          borderRadius: '4px',
                          fontSize: '11px',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = '#9F7AEA';
                          e.currentTarget.style.transform = 'scale(1.05)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = '#8B5CF6';
                          e.currentTarget.style.transform = 'scale(1)';
                        }}
                      >
                        {role?.label || roleId}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Convergence Areas */}
            {analysis.divergence.convergenceAreas.length > 0 && (
              <div style={{
                marginBottom: '20px',
                padding: '16px',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                border: '1px solid #10B981',
                borderRadius: '6px'
              }}>
                <h4 style={{ margin: '0 0 12px 0', fontSize: '13px', fontWeight: '600', color: '#10B981' }}>
                  Convergence Areas (Similar Dynamics)
                </h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {analysis.divergence.convergenceAreas.map(area => (
                    <div
                      key={area}
                      style={{
                        padding: '6px 12px',
                        backgroundColor: '#10B981',
                        borderRadius: '4px',
                        fontSize: '11px'
                      }}
                    >
                      {area}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Metrics Comparison */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '20px'
            }}>
              <div>
                <h4 style={{ margin: '0 0 12px 0', fontSize: '13px', fontWeight: '600' }}>
                  Human-Human Metrics
                </h4>
                <div style={{
                  padding: '12px',
                  backgroundColor: 'rgba(59, 130, 246, 0.1)',
                  borderRadius: '6px',
                  fontSize: '11px',
                  lineHeight: '1.8'
                }}>
                  <div>Avg Reciprocity: {Math.round(analysis.humanHuman.averageReciprocity * 100)}%</div>
                  <div>Boundary Strength: {Math.round(analysis.humanHuman.boundaryStrength * 100)}%</div>
                  <div>Role Velocity: {analysis.humanHuman.roleVelocity.toFixed(2)}</div>
                  <div style={{ marginTop: '8px', fontSize: '10px', opacity: 0.7 }}>
                    Gradual, negotiated transitions
                  </div>
                </div>
              </div>

              <div>
                <h4 style={{ margin: '0 0 12px 0', fontSize: '13px', fontWeight: '600' }}>
                  Human-AI Metrics
                </h4>
                <div style={{
                  padding: '12px',
                  backgroundColor: 'rgba(139, 92, 246, 0.1)',
                  borderRadius: '6px',
                  fontSize: '11px',
                  lineHeight: '1.8'
                }}>
                  <div>Avg Reciprocity: {Math.round(analysis.humanAI.averageReciprocity * 100)}%</div>
                  <div>Boundary Strength: {Math.round(analysis.humanAI.boundaryStrength * 100)}%</div>
                  <div>Role Velocity: {analysis.humanAI.roleVelocity.toFixed(2)}</div>
                  <div style={{ marginTop: '8px', fontSize: '10px', opacity: 0.7 }}>
                    Sudden, user-driven transitions
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

