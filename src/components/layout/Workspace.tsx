/**
 * Multi-Pane Workspace Component
 * Obsidian-inspired workspace with draggable, resizable panes
 */

import { useState, useCallback } from 'react';
import type { ReactNode } from 'react';

export type PaneType = 'chat' | 'timeline' | 'graph' | 'annotation' | 'stats' | 'raw' | 'dataset' | 'emergent-roles' | 'role-matrix' | 'role-emergence';

export interface Pane {
  id: string;
  type: PaneType;
  title: string;
  content: ReactNode;
  width?: number; // Percentage
  height?: number; // Percentage
}

interface WorkspaceProps {
  panes: Pane[];
  onPaneResize?: (paneId: string, width: number, height: number) => void;
  onPaneClose?: (paneId: string) => void;
  onPaneSplit?: (paneId: string, direction: 'horizontal' | 'vertical', newPaneType: PaneType) => void;
}

export function Workspace({ panes, onPaneClose }: WorkspaceProps) {
  const [activePane, setActivePane] = useState<string | null>(panes[0]?.id || null);
  const [isDragging, setIsDragging] = useState(false);

  const handleMouseMove = useCallback((_e: React.MouseEvent) => {
    if (!isDragging) return;
    // Resize logic handled by parent component via props
  }, [isDragging]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  if (panes.length === 0) {
    return (
      <div style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--color-muted-foreground)',
        fontSize: 'var(--text-sm)'
      }}>
        No panes open. Use Command Palette (Ctrl/Cmd + P) to open a pane.
      </div>
    );
  }

  // Simple single-pane layout for now (will expand to multi-pane)
  const activePaneData = panes.find(p => p.id === activePane) || panes[0];

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: 'var(--color-background)'
      }}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Tab Bar */}
      <div style={{
        display: 'flex',
        borderBottom: '1px solid var(--color-border)',
        background: 'var(--color-card)',
        overflowX: 'auto'
      }}>
        {panes.map(pane => (
          <div
            key={pane.id}
            onClick={() => setActivePane(pane.id)}
            style={{
              padding: 'var(--space-sm) var(--space-md)',
              borderBottom: activePane === pane.id ? '2px solid var(--chart-2)' : '2px solid transparent',
              background: activePane === pane.id ? 'var(--color-background)' : 'transparent',
              cursor: 'pointer',
              fontSize: 'var(--text-sm)',
              whiteSpace: 'nowrap',
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-xs)'
            }}
          >
            <span>{pane.title}</span>
            {onPaneClose && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onPaneClose(pane.id);
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '2px 4px',
                  fontSize: 'var(--text-xs)',
                  color: 'var(--color-muted-foreground)'
                }}
              >
                ×
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Pane Content */}
      <div style={{
        flex: 1,
        overflow: 'auto',
        position: 'relative'
      }}>
        {activePaneData.content}
      </div>
    </div>
  );
}

