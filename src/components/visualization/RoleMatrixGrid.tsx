/**
 * Role Matrix Grid Visualization
 * Displays a 5x5 grid showing the intersection of role families and psychological functions
 */

import React, { useState, useMemo, useEffect } from 'react';
import type { RoleMatrixData, MatrixRole, RoleFamily, PsychologicalFunction } from '../../types/roleMatrix';
import roleMatrixDataLocal from '../../data/roleMatrix.json';
import { logger } from '../../utils/logger';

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
  const [hoveredCell, setHoveredCell] = useState<{ row: number; col: number } | null>(null);
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);

  // Load data from backend or fallback to local
  useEffect(() => {
    if (providedData) {
      setData(providedData);
      setLoading(false);
      return;
    }

    const loadData = async () => {
      try {
        setLoading(true);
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
        // Fallback to local data
        setData(roleMatrixDataLocal as RoleMatrixData);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [providedData]);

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

  const getCellStyle = (cell: GridCell) => {
    const isHovered = hoveredCell?.row === cell.row && hoveredCell?.col === cell.col;
    const isSelected = selectedCell?.row === cell.row && selectedCell?.col === cell.col;
    const isRoleSelected = selectedRoleId === cell.role?.roleId;

    const baseStyle: React.CSSProperties = {
      position: 'relative',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      backgroundColor: 'rgba(0, 0, 0, 0.3)',
      transition: 'all 0.2s ease',
      cursor: cell.role ? 'pointer' : 'default',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '120px'
    };

    if (isSelected || isRoleSelected) {
      baseStyle.border = `2px solid ${cell.roleFamily.color}`;
      baseStyle.backgroundColor = `${cell.roleFamily.color}20`;
      baseStyle.boxShadow = `0 0 20px ${cell.roleFamily.color}40`;
    } else if (isHovered && cell.role) {
      baseStyle.border = `1px solid ${cell.roleFamily.color}`;
      baseStyle.backgroundColor = `${cell.roleFamily.color}15`;
      baseStyle.transform = 'scale(1.02)';
      baseStyle.zIndex = 10;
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
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.5)'
      }}>
        <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>{cell.role.label}</div>
        <div style={{ fontSize: '11px', opacity: 0.8 }}>{cell.role.summary}</div>
      </div>
    );
  };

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
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '18px', marginBottom: '8px' }}>Loading role matrix...</div>
          <div style={{ fontSize: '12px', opacity: 0.7 }}>Fetching data from backend</div>
        </div>
      </div>
    );
  }


  return (
    <div style={{
      width: '100%',
      height: '100%',
      padding: '20px',
      backgroundColor: '#0a0a0a',
      color: '#fff',
      overflow: 'auto'
    }}>
      {/* Header */}
      <div style={{ marginBottom: '30px', textAlign: 'center' }}>
        <h2 style={{ margin: '0 0 8px 0', fontSize: '24px', fontWeight: '600' }}>
          Role Matrix: 5×5 Grid
        </h2>
        <p style={{ margin: 0, fontSize: '14px', opacity: 0.7 }}>
          Intersection of Role Families and Psychological Functions
        </p>
      </div>

  

      {/* Grid Container */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '150px repeat(5, 1fr)',
        gridTemplateRows: '60px repeat(5, 1fr)',
        gap: '8px',
        maxWidth: '1200px',
        margin: '0 auto'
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
            {row.map((cell, colIdx) => (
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
                    {hoveredCell?.row === cell.row && hoveredCell?.col === cell.col && (
                      getTooltipContent(cell)
                    )}
                  </>
                )}
              </div>
            ))}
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

