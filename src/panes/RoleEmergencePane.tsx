/**
 * Role Emergence Pane
 * Main pane for visualizing emergent social roles with multiple visualization modes
 */

import { useState, useEffect } from 'react';
import { RoleEmergenceSpace } from '../components/visualization/RoleEmergenceSpace';
import { TensionAsymmetryLens } from '../components/visualization/TensionAsymmetryLens';
import { KarbandiRoleMappingViz } from '../components/visualization/KarbandiRoleMapping';
import { ComparativeRoleAnalysis } from '../components/visualization/ComparativeRoleAnalysis';
import type { RoleEmergenceData, TensionMetrics, KarbandiRoleMapping, ComparativeAnalysis } from '../types/roleEmergence';
import { logger } from '../utils/logger';

interface RoleEmergencePaneProps {
  selectedRoleId?: string | null;
  onRoleSelect?: (role: RoleEmergenceData) => void;
}

type VisualizationMode = 'role-space' | 'tension' | 'karbandi' | 'comparison';

export function RoleEmergencePane({
  selectedRoleId,
  onRoleSelect
}: RoleEmergencePaneProps) {
  const [mode, setMode] = useState<VisualizationMode>('role-space');
  const [roles, setRoles] = useState<RoleEmergenceData[]>([]);
  const [tensionMetrics, setTensionMetrics] = useState<Record<string, TensionMetrics>>({});
  const [karbandiMapping, setKarbandiMapping] = useState<KarbandiRoleMapping | null>(null);
  const [comparativeAnalysis, setComparativeAnalysis] = useState<ComparativeAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTensionRole, setSelectedTensionRole] = useState<string | null>(null);

  // Load role emergence data
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';
        
        // Fetch role emergence data from backend
        const rolesResponse = await fetch(`${backendUrl}/api/role-emergence/roles`);
        if (rolesResponse.ok) {
          const emergenceData: RoleEmergenceData[] = await rolesResponse.json();
          
          if (emergenceData.length > 0) {
            setRoles(emergenceData);
            
            // Generate tension metrics for roles that need them
            const tension: Record<string, TensionMetrics> = {};
            for (const role of emergenceData) {
              if (role.isCollapsed || role.constraintLevel === 'high') {
                try {
                  const tensionResponse = await fetch(`${backendUrl}/api/role-emergence/tension/${role.roleId}`);
                  if (tensionResponse.ok) {
                    tension[role.roleId] = await tensionResponse.json();
                  }
                } catch (err) {
                  logger.warn(`Failed to load tension for ${role.roleId}:`, err);
                }
              }
            }
            setTensionMetrics(tension);
            
            // Load karbandi mapping
            try {
              const karbandiResponse = await fetch(`${backendUrl}/api/role-emergence/karbandi-mapping`);
              if (karbandiResponse.ok) {
                setKarbandiMapping(await karbandiResponse.json());
              }
            } catch (err) {
              logger.warn('Failed to load karbandi mapping:', err);
            }
            
            // Load comparative analysis
            try {
              const comparativeResponse = await fetch(`${backendUrl}/api/role-emergence/comparative`);
              if (comparativeResponse.ok) {
                setComparativeAnalysis(await comparativeResponse.json());
              }
            } catch (err) {
              logger.warn('Failed to load comparative analysis:', err);
            }
          } else {
            // Fallback to role matrix if no conversations processed yet
            const response = await fetch(`${backendUrl}/api/graph/role-matrix`);
            if (response.ok) {
              const roleMatrix = await response.json();
          
              // Transform role matrix data into role emergence data (fallback)
              const emergenceData: RoleEmergenceData[] = roleMatrix.matrix
                .filter((role: any) => role.constraint)
                .map((role: any) => {
                  const assignedScore = role.constraint.level === 'collapsed' ? 0.2 : 
                                       role.constraint.level === 'high' ? 0.8 : 0.5;
                  const affectiveScore = role.roleFamilyId.includes('social_emotional') || 
                                        role.roleFamilyId.includes('relational') ? 0.8 :
                                        role.roleFamilyId.includes('task') ? 0.2 : 0.5;

                  return {
                    roleId: role.roleId,
                    label: role.label,
                    assignedScore,
                    affectiveScore,
                    origin: role.constraint.level === 'collapsed' ? 'emergent' : 
                           role.constraint.level === 'high' ? 'assigned' : 'hybrid',
                    orientation: affectiveScore > 0.6 ? 'affective' : 
                                affectiveScore < 0.4 ? 'instrumental' : 'mixed',
                    frequency: 0.5 + Math.random() * 0.5,
                    activationStrength: 0.3 + Math.random() * 0.7,
                    stability: 0.4 + Math.random() * 0.6,
                    constraintLevel: role.constraint.level,
                    isCollapsed: role.constraint.level === 'collapsed',
                    riskLevel: role.constraint.level === 'collapsed' ? 'high' : 
                              role.constraint.level === 'high' ? 'medium' : 'low',
                    tensionScore: role.constraint.level === 'collapsed' ? 0.8 : 
                                 role.constraint.level === 'high' ? 0.6 : 0.3
                  };
                });

              setRoles(emergenceData);
            }
          }
        } else {
          // If API call failed, try fallback to role matrix
          try {
            const response = await fetch(`${backendUrl}/api/graph/role-matrix`);
            if (response.ok) {
              const roleMatrix = await response.json();
          
              // Transform role matrix data into role emergence data (fallback)
              const fallbackData: RoleEmergenceData[] = roleMatrix.matrix
                .filter((role: any) => role.constraint)
                .map((role: any) => {
                  const assignedScore = role.constraint.level === 'collapsed' ? 0.2 : 
                                       role.constraint.level === 'high' ? 0.8 : 0.5;
                  const affectiveScore = role.roleFamilyId.includes('social_emotional') || 
                                        role.roleFamilyId.includes('relational') ? 0.8 :
                                        role.roleFamilyId.includes('task') ? 0.2 : 0.5;

                  return {
                    roleId: role.roleId,
                    label: role.label,
                    assignedScore,
                    affectiveScore,
                    origin: role.constraint.level === 'collapsed' ? 'emergent' : 
                           role.constraint.level === 'high' ? 'assigned' : 'hybrid',
                    orientation: affectiveScore > 0.6 ? 'affective' : 
                                affectiveScore < 0.4 ? 'instrumental' : 'mixed',
                    frequency: 0.5 + Math.random() * 0.5,
                    activationStrength: 0.3 + Math.random() * 0.7,
                    stability: 0.4 + Math.random() * 0.6,
                    constraintLevel: role.constraint.level,
                    isCollapsed: role.constraint.level === 'collapsed',
                    riskLevel: role.constraint.level === 'collapsed' ? 'high' : 
                              role.constraint.level === 'high' ? 'medium' : 'low',
                    tensionScore: role.constraint.level === 'collapsed' ? 0.8 : 
                                 role.constraint.level === 'high' ? 0.6 : 0.3
                  };
                });

              setRoles(fallbackData);
            } else {
              setRoles([]);
            }
          } catch (fallbackErr) {
            logger.warn('Failed to load fallback data:', fallbackErr);
            setRoles([]);
          }
        }
      } catch (err) {
        logger.warn('Failed to load role emergence data:', err);
        // Use empty data for now
        setRoles([]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) {
    return (
      <div style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#0a0a0a',
        color: '#fff'
      }}>
        <div>Loading role emergence data...</div>
      </div>
    );
  }

  const selectedRole = roles.find(r => r.roleId === selectedRoleId);
  const selectedTension = selectedTensionRole ? tensionMetrics[selectedTensionRole] : null;

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Mode Selector */}
      <div style={{
        padding: '12px 16px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        display: 'flex',
        gap: '12px',
        backgroundColor: '#0a0a0a',
        flexWrap: 'wrap'
      }}>
        {([
          { id: 'role-space', label: 'Role Space' },
          { id: 'tension', label: 'Tension Analysis' },
          { id: 'karbandi', label: 'Karbandi Mapping' },
          { id: 'comparison', label: 'Comparison' }
        ] as const).map(m => (
          <button
            key={m.id}
            onClick={() => {
              setMode(m.id);
              if (m.id === 'tension' && selectedRole) {
                setSelectedTensionRole(selectedRole.roleId);
              }
            }}
            style={{
              padding: '6px 14px',
              backgroundColor: mode === m.id ? '#8B5CF6' : 'rgba(255, 255, 255, 0.1)',
              border: `1px solid ${mode === m.id ? '#8B5CF6' : 'rgba(255, 255, 255, 0.2)'}`,
              borderRadius: '6px',
              color: '#fff',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: mode === m.id ? '600' : '400',
              transition: 'all 0.2s ease'
            }}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflow: 'hidden' }}>
        {mode === 'role-space' && (
          <RoleEmergenceSpace
            roles={roles}
            selectedRoleId={selectedRoleId}
            onRoleSelect={onRoleSelect}
            showTrajectories={true}
            showTimeSlider={false}
          />
        )}

        {mode === 'tension' && selectedTension && (
          <TensionAsymmetryLens
            roleId={selectedTension.roleId}
            roleLabel={selectedTension.label}
            humanAIMetrics={selectedTension}
            onClose={() => setSelectedTensionRole(null)}
          />
        )}

        {mode === 'tension' && !selectedTension && (
          <div style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            gap: '16px',
            padding: '40px',
            backgroundColor: '#0a0a0a',
            color: '#fff'
          }}>
            <div style={{ fontSize: '16px', opacity: 0.7 }}>
              Select a role to view tension analysis
            </div>
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '12px',
              maxWidth: '600px',
              justifyContent: 'center'
            }}>
              {Object.values(tensionMetrics).map(metric => (
                <button
                  key={metric.roleId}
                  onClick={() => setSelectedTensionRole(metric.roleId)}
                  style={{
                    padding: '10px 16px',
                    backgroundColor: 'rgba(139, 92, 246, 0.2)',
                    border: '1px solid #8B5CF6',
                    borderRadius: '6px',
                    color: '#fff',
                    cursor: 'pointer',
                    fontSize: '12px',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(139, 92, 246, 0.4)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(139, 92, 246, 0.2)';
                  }}
                >
                  {metric.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {mode === 'karbandi' && karbandiMapping && (
          <KarbandiRoleMappingViz
            mapping={karbandiMapping}
            roles={roles}
            selectedRoleId={selectedRoleId}
            onRoleSelect={onRoleSelect}
          />
        )}

        {mode === 'comparison' && comparativeAnalysis && (
          <ComparativeRoleAnalysis
            analysis={comparativeAnalysis}
            roles={roles}
            selectedRoleId={selectedRoleId}
            onRoleSelect={onRoleSelect}
          />
        )}
      </div>
    </div>
  );
}

