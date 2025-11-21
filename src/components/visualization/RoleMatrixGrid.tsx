/**
 * Role Matrix Grid Visualization
 * Displays a 5x5 grid showing the intersection of role families and psychological functions
 */

import React, { useState, useMemo, useEffect } from 'react';
import type { RoleMatrixData, MatrixRole, RoleFamily, PsychologicalFunction, ConstraintLevel } from '../../types/roleMatrix';
import roleMatrixDataLocal from '../../data/roleMatrix.json';
import { logger } from '../../utils/logger';

// Constraint color palette - WCAG AA compliant on dark backgrounds
const CONSTRAINT_COLORS = {
  collapsed: '#A78BFA',  // Lighter purple for better contrast
  high: '#F87171',       // Lighter red for better contrast
  medium: '#FBBF24',     // Lighter amber for better contrast
  low: '#34D399'         // Lighter green for better contrast
} as const;

// Background colors
const BACKGROUND_COLORS = {
  primary: '#0a0a0a',
  secondary: 'rgba(255, 255, 255, 0.05)',
  hover: 'rgba(255, 255, 255, 0.08)',
  selected: 'rgba(255, 255, 255, 0.12)'
} as const;

interface RoleMatrixGridProps {
  data?: RoleMatrixData;
  onRoleSelect?: (role: MatrixRole) => void;
  selectedRoleId?: string | null;
}

interface GridCell {
  row: number;
  col: number;
  role: MatrixRole | null;
  roleFamily: RoleFamily;
  psychFunction: PsychologicalFunction;
}

export function RoleMatrixGrid({
  data: providedData,
  onRoleSelect,
  selectedRoleId
}: RoleMatrixGridProps) {
  const [data, setData] = useState<RoleMatrixData | null>(providedData || null);
  const [loading, setLoading] = useState(!providedData);
  const [error, setError] = useState<string | null>(null);
  const [hoveredCell, setHoveredCell] = useState<{ row: number; col: number } | null>(null);
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
  const [showConstraintLayer, setShowConstraintLayer] = useState(false);
  const [constraintFilter, setConstraintFilter] = useState<ConstraintLevel | 'all'>('all');
  const [visualizationMode, setVisualizationMode] = useState<'borders' | 'gradients' | 'patterns' | 'glow' | 'heatmap'>('borders');
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200);

  // Track window size for responsive behavior
  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Responsive breakpoints
  const isMobile = windowWidth < 768;
  const isTablet = windowWidth >= 768 && windowWidth < 1024;
  const isDesktop = windowWidth >= 1024;

  // Load data from backend or fallback to local
  useEffect(() => {
    if (providedData) {
      setData(providedData);
      setLoading(false);
      setError(null);
      return;
    }

    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);
        const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';
        const response = await fetch(`${backendUrl}/api/graph/role-matrix`);

        if (response.ok) {
          const backendData = await response.json();
          setData(backendData);
          logger.debug('Loaded role matrix from backend');
        } else {
          throw new Error(`HTTP ${response.status}`);
        }
      } catch (err) {
        logger.warn('Failed to load role matrix from backend, using local data:', err);
        // Fallback to local data - this is not really an error
        setData(roleMatrixDataLocal as RoleMatrixData);
        setError(null); // Clear error since we have fallback
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [providedData]);

  const retryLoad = () => {
    setData(null);
    setError(null);
    setLoading(true);
    // This will trigger the useEffect to reload
  };

  // Build the grid structure
  const grid = useMemo(() => {
    if (!data) return [];
    
    const cells: GridCell[][] = [];
    const { roleFamilies, psychologicalFunctions } = data.dimensions;

    for (let row = 0; row < roleFamilies.length; row++) {
      cells[row] = [];
      for (let col = 0; col < psychologicalFunctions.length; col++) {
        const roleFamily = roleFamilies[row];
        const psychFunction = psychologicalFunctions[col];
        
        // Find the role at this intersection
        const role = data.matrix.find(
          r => r.roleFamilyId === roleFamily.id && r.psychFunctionId === psychFunction.id
        ) || null;

        cells[row][col] = {
          row,
          col,
          role,
          roleFamily,
          psychFunction
        };
      }
    }

    return cells;
  }, [data]);

  if (!data) {
    return null;
  }

  const handleCellClick = (cell: GridCell) => {
    if (cell.role) {
      setSelectedCell({ row: cell.row, col: cell.col });
      onRoleSelect?.(cell.role);
    }
  };

  const handleCellHover = (cell: GridCell | null) => {
    if (cell) {
      setHoveredCell({ row: cell.row, col: cell.col });
    } else {
      setHoveredCell(null);
    }
  };

  // Get constraint border color based on level
  const getConstraintBorderColor = (level?: ConstraintLevel): string => {
    if (!level) return 'rgba(255, 255, 255, 0.1)';
    return CONSTRAINT_COLORS[level];
  };

  // Get constraint border style (dashed for collapsed)
  const getConstraintBorderStyle = (level?: ConstraintLevel): string => {
    if (level === 'collapsed') return 'dashed';
    return 'solid';
  };

  // Get constraint intensity (0-1) for heatmap visualization
  const getConstraintIntensity = (level?: ConstraintLevel): number => {
    if (!level) return 0;
    const intensities: Record<ConstraintLevel, number> = {
      'collapsed': 1.0,  // Highest intensity - most "tension"
      'high': 0.75,
      'medium': 0.5,
      'low': 0.25
    };
    return intensities[level];
  };

  // Get gradient overlay for constraint level
  const getConstraintGradient = (level?: ConstraintLevel): string => {
    if (!level) return 'transparent';
    const color = getConstraintBorderColor(level);
    const opacity = getConstraintIntensity(level);
    
    return `radial-gradient(circle at center, ${color}${Math.round(opacity * 40).toString(16).padStart(2, '0')} 0%, transparent 70%)`;
  };

  // Get pattern overlay (stripes for collapsed, dots for high constraint)
  const getConstraintPattern = (level?: ConstraintLevel): React.CSSProperties => {
    if (!level) return {};
    
    if (level === 'collapsed') {
      // Diagonal stripes for collapsed roles
      return {
        backgroundImage: `repeating-linear-gradient(
          45deg,
          ${getConstraintBorderColor(level)}20,
          ${getConstraintBorderColor(level)}20 10px,
          transparent 10px,
          transparent 20px
        )`,
        backgroundSize: '20px 20px'
      };
    } else if (level === 'high') {
      // Dotted pattern for high constraint
      return {
        backgroundImage: `radial-gradient(circle, ${getConstraintBorderColor(level)}30 1px, transparent 1px)`,
        backgroundSize: '8px 8px'
      };
    }
    
    return {};
  };

  // Get glow effect for constraint level
  const getConstraintGlow = (level?: ConstraintLevel, isHovered = false): string => {
    if (!level) return 'none';
    const color = getConstraintBorderColor(level);
    const intensity = isHovered ? 1.5 : 1;
    const blur = level === 'collapsed' ? 12 : level === 'high' ? 8 : 6;
    
    return `0 0 ${blur * intensity}px ${color}${Math.round(60 * intensity).toString(16).padStart(2, '0')}, 
            0 0 ${blur * intensity * 2}px ${color}${Math.round(30 * intensity).toString(16).padStart(2, '0')}`;
  };

  const getCellStyle = (cell: GridCell) => {
    const isHovered = hoveredCell?.row === cell.row && hoveredCell?.col === cell.col;
    const isSelected = selectedCell?.row === cell.row && selectedCell?.col === cell.col;
    const isRoleSelected = selectedRoleId === cell.role?.roleId;
    const constraint = cell.role?.constraint;

    const baseStyle: React.CSSProperties = {
      position: 'relative',
      border: showConstraintLayer && constraint && visualizationMode === 'borders'
        ? `2px ${getConstraintBorderStyle(constraint.level)} ${getConstraintBorderColor(constraint.level)}`
        : '1px solid rgba(255, 255, 255, 0.1)',
      backgroundColor: 'rgba(0, 0, 0, 0.3)',
      transition: 'all 0.3s ease',
      cursor: cell.role ? 'pointer' : 'default',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: isMobile ? '80px' : isTablet ? '100px' : '120px',
      overflow: 'hidden' as const,
      fontSize: isMobile ? '9px' : isTablet ? '10px' : '11px'
    };

    // Apply constraint layer visualization based on mode
    if (showConstraintLayer && constraint) {
      switch (visualizationMode) {
        case 'gradients':
          baseStyle.background = getConstraintGradient(constraint.level);
          baseStyle.backgroundColor = 'rgba(0, 0, 0, 0.3)';
          break;
          
        case 'patterns':
          Object.assign(baseStyle, getConstraintPattern(constraint.level));
          baseStyle.backgroundColor = 'rgba(0, 0, 0, 0.3)';
          break;
          
        case 'glow':
          baseStyle.boxShadow = getConstraintGlow(constraint.level, isHovered);
          baseStyle.border = `1px solid ${getConstraintBorderColor(constraint.level)}60`;
          break;
          
        case 'heatmap':
          const intensity = getConstraintIntensity(constraint.level);
          const color = getConstraintBorderColor(constraint.level);
          baseStyle.backgroundColor = `${color}${Math.round(intensity * 40).toString(16).padStart(2, '0')}`;
          baseStyle.border = `2px solid ${color}${Math.round(intensity * 100).toString(16).padStart(2, '0')}`;
          break;
          
        case 'borders':
        default:
          const opacity = constraint.level === 'collapsed' ? 0.15 : 
                         constraint.level === 'high' ? 0.1 :
                         constraint.level === 'medium' ? 0.08 : 0.05;
          baseStyle.backgroundColor = `${getConstraintBorderColor(constraint.level)}${Math.round(opacity * 255).toString(16).padStart(2, '0')}`;
          break;
      }
    }

    if (isSelected || isRoleSelected) {
      baseStyle.border = showConstraintLayer && constraint
        ? `3px ${getConstraintBorderStyle(constraint.level)} ${getConstraintBorderColor(constraint.level)}`
        : `2px solid ${cell.roleFamily.color}`;
      baseStyle.backgroundColor = `${cell.roleFamily.color}20`;
      baseStyle.boxShadow = visualizationMode === 'glow' && constraint
        ? getConstraintGlow(constraint.level, true)
        : `0 0 20px ${cell.roleFamily.color}40`;
    } else if (isHovered && cell.role) {
      baseStyle.border = showConstraintLayer && constraint
        ? `2px ${getConstraintBorderStyle(constraint.level)} ${getConstraintBorderColor(constraint.level)}`
        : `1px solid ${cell.roleFamily.color}`;
      baseStyle.backgroundColor = showConstraintLayer && constraint && visualizationMode !== 'gradients' && visualizationMode !== 'patterns'
        ? `${getConstraintBorderColor(constraint.level)}20`
        : `${cell.roleFamily.color}15`;
      baseStyle.transform = 'scale(1.02)';
      baseStyle.zIndex = 10;
      if (visualizationMode === 'glow' && constraint) {
        baseStyle.boxShadow = getConstraintGlow(constraint.level, true);
      }
    }

    return baseStyle;
  };

  const getDotStyle = (cell: GridCell) => {
    if (!cell.role) return { display: 'none' };

    const isHovered = hoveredCell?.row === cell.row && hoveredCell?.col === cell.col;
    const isSelected = selectedCell?.row === cell.row && selectedCell?.col === cell.col;
    const isRoleSelected = selectedRoleId === cell.role.roleId;

    const size = isSelected || isRoleSelected ? 16 : isHovered ? 14 : 12;
    const opacity = isSelected || isRoleSelected ? 1 : isHovered ? 0.9 : 0.7;

    return {
      width: `${size}px`,
      height: `${size}px`,
      borderRadius: '50%',
      backgroundColor: cell.roleFamily.color,
      border: `2px solid ${cell.psychFunction.color}`,
      boxShadow: isSelected || isRoleSelected
        ? `0 0 12px ${cell.roleFamily.color}, 0 0 8px ${cell.psychFunction.color}`
        : `0 0 4px ${cell.roleFamily.color}40`,
      opacity,
      transition: 'all 0.2s ease',
      position: 'relative' as const,
      zIndex: 1
    };
  };

  const getTooltipContent = (cell: GridCell) => {
    if (!cell.role) return null;
    const constraint = cell.role.constraint;
    
    return (
      <div style={{
        position: 'absolute',
        bottom: '100%',
        left: '50%',
        transform: 'translateX(-50%)',
        marginBottom: '8px',
        padding: '8px 12px',
        backgroundColor: 'rgba(0, 0, 0, 0.95)',
        border: `1px solid ${cell.roleFamily.color}`,
        borderRadius: '6px',
        color: '#fff',
        fontSize: '12px',
        whiteSpace: 'nowrap',
        pointerEvents: 'none',
        zIndex: 1000,
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.5)',
        maxWidth: '300px'
      }}>
        <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>{cell.role.label}</div>
        <div style={{ fontSize: '11px', opacity: 0.8, marginBottom: constraint ? '6px' : '0' }}>
          {cell.role.summary}
        </div>
        {constraint && (
          <div style={{
            marginTop: '6px',
            paddingTop: '6px',
            borderTop: `1px solid ${getConstraintBorderColor(constraint.level)}40`,
            fontSize: '10px'
          }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '6px',
              marginBottom: '4px'
            }}>
              <span style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: getConstraintBorderColor(constraint.level),
                border: constraint.level === 'collapsed' ? '1px dashed rgba(255,255,255,0.5)' : 'none'
              }} />
              <span style={{ fontWeight: '600', textTransform: 'uppercase' }}>
                {constraint.level === 'collapsed' ? 'Collapsed Role (AI-only)' :
                 constraint.level === 'high' ? 'Highly Constrained' :
                 constraint.level === 'medium' ? 'Moderately Constrained' :
                 'Weakly Constrained'}
              </span>
            </div>
            {constraint.constraintReason && (
              <div style={{ fontSize: '10px', opacity: 0.7, fontStyle: 'italic' }}>
                {constraint.constraintReason}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  // Loading state
  if (loading) {
    return (
      <div style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: BACKGROUND_COLORS.primary,
        color: '#fff',
        gap: '20px'
      }}>
        {/* Spinner */}
        <div style={{
          width: '48px',
          height: '48px',
          border: '4px solid rgba(167, 139, 250, 0.2)',
          borderTop: '4px solid #A78BFA',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }} />
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '16px', fontWeight: '500', marginBottom: '8px' }}>
            Loading Role Matrix
          </div>
          <div style={{ fontSize: '13px', opacity: 0.6 }}>
            Fetching constraint data...
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error && !data) {
    return (
      <div style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: BACKGROUND_COLORS.primary,
        color: '#fff',
        gap: '20px',
        padding: '40px'
      }}>
        <div style={{
          width: '64px',
          height: '64px',
          borderRadius: '50%',
          backgroundColor: 'rgba(248, 113, 113, 0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '32px'
        }}>
          ⚠️
        </div>
        <div style={{ textAlign: 'center', maxWidth: '400px' }}>
          <div style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>
            Failed to Load Role Matrix
          </div>
          <div style={{ fontSize: '13px', opacity: 0.7, marginBottom: '20px' }}>
            {error}
          </div>
          <button
            onClick={retryLoad}
            style={{
              padding: '10px 24px',
              backgroundColor: '#A78BFA',
              border: 'none',
              borderRadius: '6px',
              color: '#0a0a0a',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#C4B5FD';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#A78BFA';
            }}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }


  return (
    <div style={{
      width: '100%',
      height: '100%',
      padding: isMobile ? '12px' : isTablet ? '16px' : '20px',
      backgroundColor: '#0a0a0a',
      color: '#fff',
      overflow: 'auto'
    }}>
      {/* CSS Animations */}
      <style>{`
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
          }
          50% {
            opacity: 0.6;
            transform: scale(1.2);
          }
        }
      `}</style>
      {/* Header */}
      <div style={{ marginBottom: isMobile ? '20px' : '30px', textAlign: 'center' }}>
        <h2 style={{
          margin: '0 0 8px 0',
          fontSize: isMobile ? '18px' : isTablet ? '20px' : '24px',
          fontWeight: '600'
        }}>
          Role Matrix: 5×5 Grid
        </h2>
        <p style={{
          margin: '0 0 20px 0',
          fontSize: isMobile ? '12px' : '14px',
          opacity: 0.7,
          display: isMobile ? 'none' : 'block'
        }}>
          Intersection of Role Families and Psychological Functions
        </p>

        {/* Mobile landscape hint */}
        {isMobile && (
          <div style={{
            padding: '10px 12px',
            backgroundColor: 'rgba(167, 139, 250, 0.1)',
            border: '1px solid rgba(167, 139, 250, 0.3)',
            borderRadius: '6px',
            fontSize: '11px',
            marginBottom: '16px',
            color: '#A78BFA'
          }}>
            💡 Tip: Rotate to landscape for better viewing
          </div>
        )}

        {/* Constraint Layer Controls */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: isMobile ? '10px' : '12px',
          marginBottom: isMobile ? '16px' : '20px',
          padding: isMobile ? '12px' : '16px',
          backgroundColor: 'rgba(255, 255, 255, 0.05)',
          borderRadius: '8px',
          maxWidth: '900px',
          margin: '0 auto 20px auto'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '16px',
            flexWrap: 'wrap'
          }}>
            <label style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              fontSize: '13px'
            }}>
              <input
                type="checkbox"
                checked={showConstraintLayer}
                onChange={(e) => setShowConstraintLayer(e.target.checked)}
                style={{ cursor: 'pointer' }}
              />
              <span>Show Constraint/Tension Layer</span>
            </label>
            
            {showConstraintLayer && (
              <>
                <select
                  value={constraintFilter}
                  onChange={(e) => setConstraintFilter(e.target.value as ConstraintLevel | 'all')}
                  style={{
                    padding: '6px 12px',
                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    borderRadius: '4px',
                    color: '#fff',
                    fontSize: '12px',
                    cursor: 'pointer'
                  }}
                >
                  <option value="all">All Constraint Levels</option>
                  <option value="collapsed">Collapsed (AI-only)</option>
                  <option value="high">Highly Constrained</option>
                  <option value="medium">Moderately Constrained</option>
                  <option value="low">Weakly Constrained</option>
                </select>
              </>
            )}
          </div>

          {/* Visualization Mode Selector */}
          {showConstraintLayer && (
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '8px',
              flexWrap: 'wrap',
              paddingTop: '12px',
              borderTop: '1px solid rgba(255, 255, 255, 0.1)'
            }}>
              <span style={{ fontSize: '12px', opacity: 0.7, marginRight: '8px' }}>Visualization:</span>
              {(['borders', 'gradients', 'patterns', 'glow', 'heatmap'] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setVisualizationMode(mode)}
                  style={{
                    padding: '6px 12px',
                    backgroundColor: visualizationMode === mode 
                      ? 'rgba(255, 255, 255, 0.15)' 
                      : 'rgba(0, 0, 0, 0.3)',
                    border: `1px solid ${visualizationMode === mode ? '#fff' : 'rgba(255, 255, 255, 0.2)'}`,
                    borderRadius: '4px',
                    color: '#fff',
                    fontSize: '11px',
                    cursor: 'pointer',
                    textTransform: 'capitalize',
                    transition: 'all 0.2s',
                    fontWeight: visualizationMode === mode ? '600' : '400'
                  }}
                  onMouseEnter={(e) => {
                    if (visualizationMode !== mode) {
                      e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (visualizationMode !== mode) {
                      e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.3)';
                    }
                  }}
                >
                  {mode}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Constraint Legend */}
        {showConstraintLayer && (
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '20px',
            flexWrap: 'wrap',
            marginBottom: '20px',
            padding: '12px',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            borderRadius: '8px',
            fontSize: '11px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                backgroundColor: '#8B5CF6',
                border: '1px dashed rgba(255,255,255,0.5)'
              }} />
              <span>Collapsed (AI-only)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                backgroundColor: '#EF4444'
              }} />
              <span>Highly Constrained</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                backgroundColor: '#F59E0B'
              }} />
              <span>Moderately Constrained</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                backgroundColor: '#10B981'
              }} />
              <span>Weakly Constrained</span>
            </div>
          </div>
        )}
      </div>

  

      {/* Grid Container */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: isMobile
          ? '80px repeat(5, 1fr)'
          : isTablet
          ? '120px repeat(5, 1fr)'
          : '150px repeat(5, 1fr)',
        gridTemplateRows: isMobile
          ? '50px repeat(5, minmax(80px, 1fr))'
          : isTablet
          ? '55px repeat(5, minmax(100px, 1fr))'
          : '60px repeat(5, 1fr)',
        gap: isMobile ? '4px' : isTablet ? '6px' : '8px',
        maxWidth: isMobile ? '100%' : '1200px',
        margin: '0 auto',
        fontSize: isMobile ? '10px' : isTablet ? '11px' : '12px'
      }}>
        {/* Empty corner */}
        <div style={{ gridColumn: '1', gridRow: '1' }} />

        {/* Column headers (Psychological Functions) */}
        {data.dimensions.psychologicalFunctions.map((func, col) => (
          <div
            key={func.id}
            style={{
              gridColumn: `${col + 2}`,
              gridRow: '1',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '8px',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              borderRadius: '4px',
              border: `1px solid ${func.color}40`,
              textAlign: 'center',
              fontSize: '11px',
              fontWeight: '600',
              color: func.color,
              lineHeight: '1.3',
              wordBreak: 'break-word'
            }}
          >
            {func.label}
          </div>
        ))}

        {/* Row headers (Role Families) and grid cells */}
        {grid.map((row, rowIdx) => (
          <React.Fragment key={`row-${rowIdx}`}>
            {/* Row header */}
            <div
              style={{
                gridColumn: '1',
                gridRow: `${rowIdx + 2}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '8px',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                borderRadius: '4px',
                border: `1px solid ${row[0].roleFamily.color}40`,
                fontSize: '11px',
                fontWeight: '600',
                color: row[0].roleFamily.color,
                textAlign: 'center'
              }}
            >
              {row[0].roleFamily.label}
            </div>

            {/* Grid cells */}
            {row.map((cell, colIdx) => {
              // Apply constraint filter
              if (showConstraintLayer && constraintFilter !== 'all') {
                if (!cell.role || cell.role.constraint?.level !== constraintFilter) {
                  return (
                    <div
                      key={`cell-${rowIdx}-${colIdx}`}
                      style={{
                        ...getCellStyle(cell),
                        opacity: 0.2,
                        pointerEvents: 'none' as const
                      }}
                    />
                  );
                }
              }
              
              return (
                <div
                  key={`cell-${rowIdx}-${colIdx}`}
                  style={getCellStyle(cell)}
                  onClick={() => handleCellClick(cell)}
                  onMouseEnter={() => handleCellHover(cell)}
                  onMouseLeave={() => handleCellHover(null)}
                >
                {cell.role && (
                  <>
                    <div style={getDotStyle(cell)} />
                    
                    {/* Constraint Level Indicator Overlay */}
                    {showConstraintLayer && cell.role.constraint && (
                      <div style={{
                        position: 'absolute',
                        top: '4px',
                        right: '4px',
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: getConstraintBorderColor(cell.role.constraint.level),
                        border: cell.role.constraint.level === 'collapsed' 
                          ? '1px dashed rgba(255,255,255,0.5)' 
                          : '1px solid rgba(255,255,255,0.3)',
                        boxShadow: visualizationMode === 'glow'
                          ? `0 0 6px ${getConstraintBorderColor(cell.role.constraint.level)}`
                          : 'none',
                        zIndex: 2,
                        animation: cell.role.constraint.level === 'collapsed' && visualizationMode === 'glow'
                          ? 'pulse 2s ease-in-out infinite'
                          : 'none'
                      }} />
                    )}
                    
                    {hoveredCell?.row === cell.row && hoveredCell?.col === cell.col && (
                      getTooltipContent(cell)
                    )}
                  </>
                )}
                </div>
              );
            })}
          </React.Fragment>
        ))}
      </div>

    {/* Legend */}
    <div style={{
        display: 'flex',
        justifyContent: 'space-around',
        marginBottom: '30px',
        padding: '16px',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: '8px',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <div style={{ fontSize: '12px', fontWeight: '600', marginBottom: '8px', opacity: 0.8 }}>
            Role Families (Rows)
          </div>
          {data.dimensions.roleFamilies.map(family => (
            <div key={family.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <div style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                backgroundColor: family.color,
                border: '1px solid rgba(255, 255, 255, 0.3)'
              }} />
              <span style={{ fontSize: '11px' }}>{family.label}</span>
            </div>
          ))}
        </div>
        <div>
          <div style={{ fontSize: '12px', fontWeight: '600', marginBottom: '8px', opacity: 0.8 }}>
            Psychological Functions (Columns)
          </div>
          {data.dimensions.psychologicalFunctions.map(func => (
            <div key={func.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <div style={{
                width: '12px',
                height: '12px',
                borderRadius: '2px',
                backgroundColor: func.color,
                border: '1px solid rgba(255, 255, 255, 0.3)'
              }} />
              <span style={{ fontSize: '11px' }}>{func.label}</span>
            </div>
          ))}
        </div>
      </div>
      
      {/* Selected Role Details */}
      {selectedCell && grid[selectedCell.row]?.[selectedCell.col]?.role && (() => {
        const selectedRole = grid[selectedCell.row][selectedCell.col].role!;
        return (
          <div style={{
            marginTop: '30px',
            padding: '20px',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            borderRadius: '8px',
            border: `1px solid ${grid[selectedCell.row][selectedCell.col].roleFamily.color}40`,
            maxWidth: '800px',
            margin: '30px auto 0'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              marginBottom: '16px'
            }}>
              <div style={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                backgroundColor: grid[selectedCell.row][selectedCell.col].roleFamily.color,
                border: `2px solid ${grid[selectedCell.row][selectedCell.col].psychFunction.color}`
              }} />
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600' }}>
                {selectedRole.label}
              </h3>
            </div>

            <div style={{ marginBottom: '12px' }}>
              <div style={{ fontSize: '12px', opacity: 0.7, marginBottom: '4px' }}>Summary</div>
              <div style={{ fontSize: '14px' }}>{selectedRole.summary}</div>
            </div>

            <div style={{ marginBottom: '12px' }}>
              <div style={{ fontSize: '12px', opacity: 0.7, marginBottom: '4px' }}>Interaction Function</div>
              <div style={{ fontSize: '14px' }}>{selectedRole.interactionFunction}</div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginTop: '16px' }}>
              <div>
                <div style={{ fontSize: '12px', opacity: 0.7, marginBottom: '8px', fontWeight: '600' }}>
                  Typical Markers
                </div>
                <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '13px' }}>
                  {selectedRole.typicalMarkers.slice(0, 3).map((marker, idx) => (
                    <li key={idx} style={{ marginBottom: '4px' }}>{marker}</li>
                  ))}
                </ul>
              </div>

              <div>
                <div style={{ fontSize: '12px', opacity: 0.7, marginBottom: '8px', fontWeight: '600' }}>
                  Common Triggers
                </div>
                <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '13px' }}>
                  {selectedRole.commonTriggers.slice(0, 3).map((trigger, idx) => (
                    <li key={idx} style={{ marginBottom: '4px' }}>{trigger}</li>
                  ))}
                </ul>
              </div>
            </div>

            {selectedRole.exampleBehaviors.length > 0 && (
              <div style={{ marginTop: '16px' }}>
                <div style={{ fontSize: '12px', opacity: 0.7, marginBottom: '8px', fontWeight: '600' }}>
                  Example Behaviors
                </div>
                <div style={{ fontSize: '13px', fontStyle: 'italic', opacity: 0.9 }}>
                  {selectedRole.exampleBehaviors[0]}
                </div>
              </div>
            )}

            {selectedRole.constraint && (
              <div style={{
                marginTop: '16px',
                padding: '16px',
                backgroundColor: `${getConstraintBorderColor(selectedRole.constraint.level)}15`,
                borderRadius: '6px',
                border: `2px ${getConstraintBorderStyle(selectedRole.constraint.level)} ${getConstraintBorderColor(selectedRole.constraint.level)}`,
                fontSize: '13px'
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  marginBottom: '12px',
                  fontWeight: '600'
                }}>
                  <div style={{
                    width: '16px',
                    height: '16px',
                    borderRadius: '50%',
                    backgroundColor: getConstraintBorderColor(selectedRole.constraint.level),
                    border: selectedRole.constraint.level === 'collapsed' 
                      ? '1px dashed rgba(255,255,255,0.5)' 
                      : 'none'
                  }} />
                  <span style={{ textTransform: 'uppercase', fontSize: '12px' }}>
                    {selectedRole.constraint.level === 'collapsed' ? 'Collapsed Role (AI-only)' :
                     selectedRole.constraint.level === 'high' ? 'Highly Constrained' :
                     selectedRole.constraint.level === 'medium' ? 'Moderately Constrained' :
                     'Weakly Constrained'}
                  </span>
                </div>
                
                {selectedRole.constraint.constraintReason && (
                  <div style={{ marginBottom: '12px', lineHeight: '1.5' }}>
                    {selectedRole.constraint.constraintReason}
                  </div>
                )}
                
                {selectedRole.constraint.humanConstraints && selectedRole.constraint.humanConstraints.length > 0 && (
                  <div>
                    <div style={{ 
                      fontSize: '11px', 
                      fontWeight: '600', 
                      marginBottom: '8px',
                      opacity: 0.8,
                      textTransform: 'uppercase'
                    }}>
                      Human-Human Constraints:
                    </div>
                    <ul style={{ 
                      margin: 0, 
                      paddingLeft: '20px', 
                      fontSize: '12px',
                      lineHeight: '1.6'
                    }}>
                      {selectedRole.constraint.humanConstraints.map((constraint, idx) => (
                        <li key={idx} style={{ marginBottom: '4px' }}>{constraint}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {selectedRole.notes && (
              <div style={{
                marginTop: '16px',
                padding: '12px',
                backgroundColor: 'rgba(255, 255, 255, 0.03)',
                borderRadius: '4px',
                fontSize: '12px',
                opacity: 0.8,
                borderLeft: `3px solid ${grid[selectedCell.row][selectedCell.col].roleFamily.color}`
              }}>
                <strong>Note:</strong> {selectedRole.notes}
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
}

