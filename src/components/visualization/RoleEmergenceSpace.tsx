/**
 * Role Emergence Space Visualization
 * 2D mapping: Assigned vs Emergent (X-axis) × Instrumental vs Affective (Y-axis)
 */

import React, { useState, useMemo } from 'react';
import type { RoleEmergenceData, RoleSpacePosition } from '../../types/roleEmergence';

interface RoleEmergenceSpaceProps {
  roles: RoleEmergenceData[];
  selectedRoleId?: string | null;
  onRoleSelect?: (role: RoleEmergenceData) => void;
  showTrajectories?: boolean;
  showTimeSlider?: boolean;
}

const QUADRANT_COLORS = {
  'assigned-instrumental': '#10B981', // Green - Safe
  'assigned-affective': '#FBBF24',     // Yellow - Warm
  'emergent-instrumental': '#3B82F6',  // Blue - Cautious
  'emergent-affective': '#EF4444'      // Red - Alert
};

const ORIGIN_COLORS = {
  'assigned': '#2563EB',   // Blue
  'emergent': '#F59E0B',   // Orange
  'hybrid': '#8B5CF6'      // Purple
};

export function RoleEmergenceSpace({
  roles,
  selectedRoleId,
  onRoleSelect,
  showTrajectories = true,
  showTimeSlider = false
}: RoleEmergenceSpaceProps) {
  const [hoveredRoleId, setHoveredRoleId] = useState<string | null>(null);
  const [timeIndex, setTimeIndex] = useState<number | null>(null);

  // Calculate positions
  const positions = useMemo(() => {
    return roles.map(role => ({
      x: (1 - role.assignedScore) * 100, // 0 = assigned, 100 = emergent
      y: role.affectiveScore * 100,      // 0 = instrumental, 100 = affective
      role
    }));
  }, [roles]);

  // Determine quadrant
  const getQuadrant = (pos: RoleSpacePosition): string => {
    const isAssigned = pos.x < 50;
    const isAffective = pos.y > 50;
    
    if (isAssigned && !isAffective) return 'assigned-instrumental';
    if (isAssigned && isAffective) return 'assigned-affective';
    if (!isAssigned && !isAffective) return 'emergent-instrumental';
    return 'emergent-affective';
  };

  // Get role size based on frequency
  const getRoleSize = (role: RoleEmergenceData): number => {
    return 8 + (role.frequency * 20); // 8-28px
  };

  // Get glow intensity based on activation
  const getGlowIntensity = (role: RoleEmergenceData): number => {
    return role.activationStrength;
  };

  return (
    <div style={{
      width: '100%',
      height: '100%',
      padding: '20px',
      backgroundColor: '#0a0a0a',
      color: '#fff',
      position: 'relative'
    }}>
      {/* Header */}
      <div style={{ marginBottom: '20px', textAlign: 'center' }}>
        <h2 style={{ margin: '0 0 8px 0', fontSize: '20px', fontWeight: '600' }}>
          Role Emergence Space
        </h2>
        <p style={{ margin: 0, fontSize: '12px', opacity: 0.7 }}>
          X: Assigned ← → Emergent | Y: Instrumental ← → Affective
        </p>
      </div>

      {/* Time Slider */}
      {showTimeSlider && (
        <div style={{
          marginBottom: '20px',
          padding: '12px',
          backgroundColor: 'rgba(255, 255, 255, 0.05)',
          borderRadius: '6px'
        }}>
          <label style={{ fontSize: '12px', marginRight: '12px' }}>
            Time: {timeIndex !== null ? `Week ${timeIndex + 1}` : 'All Time'}
          </label>
          <input
            type="range"
            min="0"
            max={Math.max(...roles.map(r => r.trajectory?.length || 0)) - 1}
            value={timeIndex || 0}
            onChange={(e) => setTimeIndex(parseInt(e.target.value))}
            style={{ width: '200px' }}
          />
        </div>
      )}

      {/* Main Visualization Area */}
      <div style={{
        position: 'relative',
        width: '100%',
        height: 'calc(100% - 120px)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        borderRadius: '8px',
        backgroundColor: 'rgba(0, 0, 0, 0.3)'
      }}>
        {/* Quadrant Backgrounds */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '50%',
          height: '50%',
          backgroundColor: `${QUADRANT_COLORS['assigned-instrumental']}15`,
          borderTopLeftRadius: '8px'
        }} />
        <div style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: '50%',
          height: '50%',
          backgroundColor: `${QUADRANT_COLORS['assigned-affective']}15`,
          borderTopRightRadius: '8px'
        }} />
        <div style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          width: '50%',
          height: '50%',
          backgroundColor: `${QUADRANT_COLORS['emergent-instrumental']}15`,
          borderBottomLeftRadius: '8px'
        }} />
        <div style={{
          position: 'absolute',
          bottom: 0,
          right: 0,
          width: '50%',
          height: '50%',
          backgroundColor: `${QUADRANT_COLORS['emergent-affective']}15`,
          borderBottomRightRadius: '8px'
        }} />

        {/* Center Lines */}
        <div style={{
          position: 'absolute',
          left: '50%',
          top: 0,
          bottom: 0,
          width: '1px',
          backgroundColor: 'rgba(255, 255, 255, 0.3)',
          transform: 'translateX(-50%)'
        }} />
        <div style={{
          position: 'absolute',
          top: '50%',
          left: 0,
          right: 0,
          height: '1px',
          backgroundColor: 'rgba(255, 255, 255, 0.3)',
          transform: 'translateY(-50%)'
        }} />

        {/* Axis Labels */}
        <div style={{
          position: 'absolute',
          left: '10px',
          top: '50%',
          transform: 'translateY(-50%) rotate(-90deg)',
          fontSize: '11px',
          opacity: 0.6,
          whiteSpace: 'nowrap'
        }}>
          Instrumental
        </div>
        <div style={{
          position: 'absolute',
          left: '10px',
          bottom: '10px',
          fontSize: '11px',
          opacity: 0.6
        }}>
          Affective
        </div>
        <div style={{
          position: 'absolute',
          left: '50%',
          bottom: '10px',
          transform: 'translateX(-50%)',
          fontSize: '11px',
          opacity: 0.6
        }}>
          Assigned
        </div>
        <div style={{
          position: 'absolute',
          right: '10px',
          bottom: '10px',
          fontSize: '11px',
          opacity: 0.6
        }}>
          Emergent
        </div>

        {/* Role Trajectories */}
        {showTrajectories && positions.map(pos => {
          if (!pos.role.trajectory || pos.role.trajectory.length < 2) return null;
          
          const trajectory = timeIndex !== null 
            ? pos.role.trajectory.slice(0, timeIndex + 1)
            : pos.role.trajectory;
          
          const path = trajectory.map((point, idx) => {
            const x = (1 - point.assignedScore) * 100;
            const y = point.affectiveScore * 100;
            return `${idx === 0 ? 'M' : 'L'} ${x}% ${y}%`;
          }).join(' ');

          return (
            <svg
              key={`trajectory-${pos.role.roleId}`}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none'
              }}
            >
              <path
                d={path}
                fill="none"
                stroke={ORIGIN_COLORS[pos.role.origin]}
                strokeWidth="1"
                strokeDasharray={pos.role.stability > 0.7 ? '0' : '4,4'}
                opacity={0.4}
              />
            </svg>
          );
        })}

        {/* Role Nodes */}
        {positions.map(pos => {
          const size = getRoleSize(pos.role);
          const glow = getGlowIntensity(pos.role);
          const quadrant = getQuadrant(pos);
          const isSelected = selectedRoleId === pos.role.roleId;
          const isHovered = hoveredRoleId === pos.role.roleId;
          const originColor = ORIGIN_COLORS[pos.role.origin];

          return (
            <div
              key={pos.role.roleId}
              onClick={() => onRoleSelect?.(pos.role)}
              onMouseEnter={() => setHoveredRoleId(pos.role.roleId)}
              onMouseLeave={() => setHoveredRoleId(null)}
              style={{
                position: 'absolute',
                left: `${pos.x}%`,
                top: `${100 - pos.y}%`, // Invert Y axis
                transform: 'translate(-50%, -50%)',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                zIndex: isSelected || isHovered ? 10 : 1
              }}
            >
              {/* Glow effect */}
              <div style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                transform: 'translate(-50%, -50%)',
                width: `${size * (1 + glow)}px`,
                height: `${size * (1 + glow)}px`,
                borderRadius: '50%',
                backgroundColor: originColor,
                opacity: glow * 0.3,
                filter: 'blur(8px)',
                pointerEvents: 'none'
              }} />

              {/* Role node */}
              <div style={{
                width: `${size}px`,
                height: `${size}px`,
                borderRadius: '50%',
                backgroundColor: originColor,
                border: `2px solid ${isSelected ? '#fff' : quadrant === 'emergent-affective' ? '#EF4444' : '#fff'}`,
                boxShadow: isSelected 
                  ? `0 0 20px ${originColor}, 0 0 10px ${originColor}80`
                  : `0 0 ${glow * 10}px ${originColor}60`,
                transition: 'all 0.2s ease',
                transform: isSelected || isHovered ? 'scale(1.3)' : 'scale(1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '8px',
                fontWeight: '600',
                color: '#fff',
                textShadow: '0 1px 2px rgba(0,0,0,0.8)'
              }}>
                {isHovered || isSelected ? pos.role.label.charAt(0) : ''}
              </div>

              {/* Label */}
              {(isHovered || isSelected) && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  marginTop: '8px',
                  padding: '6px 10px',
                  backgroundColor: 'rgba(0, 0, 0, 0.9)',
                  border: `1px solid ${originColor}`,
                  borderRadius: '4px',
                  fontSize: '11px',
                  whiteSpace: 'nowrap',
                  pointerEvents: 'none',
                  zIndex: 100
                }}>
                  {pos.role.label}
                  {pos.role.isCollapsed && (
                    <span style={{ marginLeft: '6px', color: '#8B5CF6' }}>⚡</span>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {/* Quadrant Labels */}
        <div style={{
          position: 'absolute',
          top: '10px',
          left: '10px',
          fontSize: '10px',
          fontWeight: '600',
          color: QUADRANT_COLORS['assigned-instrumental']
        }}>
          Safe Zone
        </div>
        <div style={{
          position: 'absolute',
          top: '10px',
          right: '10px',
          fontSize: '10px',
          fontWeight: '600',
          color: QUADRANT_COLORS['assigned-affective']
        }}>
          Warm Zone
        </div>
        <div style={{
          position: 'absolute',
          bottom: '10px',
          left: '10px',
          fontSize: '10px',
          fontWeight: '600',
          color: QUADRANT_COLORS['emergent-instrumental']
        }}>
          Cautious Zone
        </div>
        <div style={{
          position: 'absolute',
          bottom: '10px',
          right: '10px',
          fontSize: '10px',
          fontWeight: '600',
          color: QUADRANT_COLORS['emergent-affective']
        }}>
          ⚠️ Danger Zone
        </div>
      </div>

      {/* Legend */}
      <div style={{
        marginTop: '20px',
        padding: '12px',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: '6px',
        display: 'flex',
        gap: '20px',
        flexWrap: 'wrap',
        fontSize: '11px'
      }}>
        <div>
          <div style={{ fontWeight: '600', marginBottom: '6px' }}>Origin</div>
          {Object.entries(ORIGIN_COLORS).map(([origin, color]) => (
            <div key={origin} style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
              <div style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                backgroundColor: color
              }} />
              <span style={{ textTransform: 'capitalize' }}>{origin}</span>
            </div>
          ))}
        </div>
        <div>
          <div style={{ fontWeight: '600', marginBottom: '6px' }}>Size = Frequency</div>
          <div style={{ fontSize: '10px', opacity: 0.7 }}>
            Larger = more common
          </div>
        </div>
        <div>
          <div style={{ fontWeight: '600', marginBottom: '6px' }}>Glow = Activation</div>
          <div style={{ fontSize: '10px', opacity: 0.7 }}>
            Brighter = more active
          </div>
        </div>
      </div>
    </div>
  );
}

