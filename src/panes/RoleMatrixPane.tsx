/**
 * Role Matrix Pane Component
 * Displays the 5x5 role matrix grid visualization with constraint layer options
 */

import { useState, useEffect } from 'react';
import { RoleMatrixGrid } from '../components/visualization/RoleMatrixGrid';
import { ConstraintLayerVisualization } from '../components/visualization/ConstraintLayerVisualization';
import type { MatrixRole, RoleMatrixData } from '../types/roleMatrix';
import roleMatrixDataLocal from '../data/roleMatrix.json';
import { logger } from '../utils/logger';

interface RoleMatrixPaneProps {
  selectedRoleId?: string | null;
  onRoleSelect?: (role: MatrixRole) => void;
}

type ViewMode = 'grid' | 'constraint-layer';

export function RoleMatrixPane({
  selectedRoleId,
  onRoleSelect
}: RoleMatrixPaneProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [data, setData] = useState<RoleMatrixData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load data
  useEffect(() => {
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
        setData(roleMatrixDataLocal as RoleMatrixData);
        setError(null); // Clear error since we have fallback
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading || !data) {
    return (
      <div style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#0a0a0a',
        color: '#fff',
        gap: '20px'
      }}>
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
            Preparing visualization...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* View Mode Toggle */}
      <div style={{
        padding: '12px 16px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        display: 'flex',
        gap: '12px',
        backgroundColor: '#0a0a0a'
      }}>
        <button
          onClick={() => setViewMode('grid')}
          style={{
            padding: '6px 14px',
            backgroundColor: viewMode === 'grid' ? '#8B5CF6' : 'rgba(255, 255, 255, 0.1)',
            border: `1px solid ${viewMode === 'grid' ? '#8B5CF6' : 'rgba(255, 255, 255, 0.2)'}`,
            borderRadius: '6px',
            color: '#fff',
            cursor: 'pointer',
            fontSize: '12px',
            fontWeight: viewMode === 'grid' ? '600' : '400',
            transition: 'all 0.2s ease'
          }}
        >
          Standard Grid
        </button>
        <button
          onClick={() => setViewMode('constraint-layer')}
          style={{
            padding: '6px 14px',
            backgroundColor: viewMode === 'constraint-layer' ? '#8B5CF6' : 'rgba(255, 255, 255, 0.1)',
            border: `1px solid ${viewMode === 'constraint-layer' ? '#8B5CF6' : 'rgba(255, 255, 255, 0.2)'}`,
            borderRadius: '6px',
            color: '#fff',
            cursor: 'pointer',
            fontSize: '12px',
            fontWeight: viewMode === 'constraint-layer' ? '600' : '400',
            transition: 'all 0.2s ease'
          }}
        >
          Constraint Layer Visualizations
        </button>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflow: 'hidden' }}>
        {viewMode === 'grid' ? (
          <RoleMatrixGrid
            data={data}
            selectedRoleId={selectedRoleId}
            onRoleSelect={onRoleSelect}
          />
        ) : (
          <ConstraintLayerVisualization
            data={data}
            selectedRoleId={selectedRoleId}
            onRoleSelect={onRoleSelect}
          />
        )}
      </div>
    </div>
  );
}

