/**
 * Graph Pane Component
 */

import { useState, useMemo } from 'react';
import { NetworkViz3D } from '../components/NetworkViz3D';
import type { ConversationGraph } from '../types/userGraph';
import type { DomainGraph } from '../types/domainGraph';
import type { LayoutType } from '../utils/graphLayouts';
import type { GraphLayerVisibility } from '../types/layers';
import { getDefaultVisibility } from '../utils/layerOrganization';

interface GraphPaneProps {
  conversationGraph: ConversationGraph;
  domainGraph: DomainGraph;
  selectedNodeId?: string | null;
  onNodeClick?: (nodeId: string) => void;
}

const LAYOUT_OPTIONS: Array<{ value: LayoutType; label: string }> = [
  { value: 'pantheonLayers', label: 'Pantheon Layers' },
  { value: 'rings', label: 'Rings' },
  { value: 'force', label: 'Force-Directed' },
  { value: 'circle', label: 'Circle' },
  { value: 'spiral', label: 'Spiral' },
  { value: 'torus', label: 'Torus' },
  { value: 'grid', label: 'Grid' },
  { value: 'hierarchical', label: 'Hierarchical' }
];

export function GraphPane({ 
  conversationGraph, 
  domainGraph,
  selectedNodeId,
  onNodeClick
}: GraphPaneProps) {
  const [layoutType, setLayoutType] = useState<LayoutType>('pantheonLayers');
  const [layerVisibility, setLayerVisibility] = useState<GraphLayerVisibility>(getDefaultVisibility());

  // Count active nodes (nodes with markers in this conversation)
  const activeNodeCount = useMemo(() => {
    return new Set(conversationGraph.markers.map(m => m.domainNodeId)).size;
  }, [conversationGraph.markers]);

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Controls bar */}
      <div style={{
        padding: 'var(--space-sm) var(--space-md)',
        borderBottom: '1px solid var(--color-border)',
        background: 'var(--color-card)',
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--space-md)',
        flexWrap: 'wrap'
      }}>
        {/* Layout selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}>
          <label style={{
            fontSize: 'var(--text-sm)',
            color: 'var(--color-muted-foreground)'
          }}>
            Layout:
          </label>
          <select
            value={layoutType}
            onChange={(e) => setLayoutType(e.target.value as LayoutType)}
            style={{
              padding: 'var(--space-xs) var(--space-sm)',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--color-border)',
              background: 'var(--color-background)',
              color: 'var(--color-foreground)',
              fontSize: 'var(--text-sm)',
              cursor: 'pointer'
            }}
          >
            {LAYOUT_OPTIONS.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Layer Visibility Controls */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-sm)',
          marginLeft: 'auto',
          flexWrap: 'wrap'
        }}>
          <div style={{
            fontSize: 'var(--text-xs)',
            color: 'var(--color-muted-foreground)',
            marginRight: 'var(--space-xs)'
          }}>
            Layers:
          </div>
          {(['patterns', 'roles', 'stances', 'moves', 'emotions'] as const).map(layerId => {
            // Check if this layer has any nodes in the domain
            const hasNodes = domainGraph.nodes.some(node => {
              const nodeType = (node.dimension || node.type).toLowerCase();
              if (layerId === 'patterns') {
                return nodeType === 'pattern' || nodeType === 'groupdynamic';
              } else if (layerId === 'roles') {
                return nodeType === 'role' || nodeType === 'socialrole';
              } else if (layerId === 'stances') {
                return nodeType === 'stance' || nodeType === 'communicationstyle';
              } else if (layerId === 'moves') {
                return nodeType === 'socialmove' || nodeType === 'influencepattern';
              } else if (layerId === 'emotions') {
                return nodeType === 'emotion' || nodeType === 'relationshiptype';
              }
              return false;
            });
            
            if (!hasNodes) return null;
            
            return (
              <label
                key={layerId}
                style={{
                  fontSize: 'var(--text-xs)',
                  color: 'var(--color-muted-foreground)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  cursor: 'pointer',
                  userSelect: 'none'
                }}
              >
                <input
                  type="checkbox"
                  checked={layerVisibility[layerId]}
                  onChange={(e) => setLayerVisibility(prev => ({
                    ...prev,
                    [layerId]: e.target.checked
                  }))}
                  style={{ cursor: 'pointer' }}
                />
                <span style={{ textTransform: 'capitalize' }}>{layerId}</span>
              </label>
            );
          })}
          <label style={{
            fontSize: 'var(--text-xs)',
            color: 'var(--color-muted-foreground)',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            cursor: 'pointer',
            userSelect: 'none',
            marginLeft: 'var(--space-sm)',
            paddingLeft: 'var(--space-sm)',
            borderLeft: '1px solid var(--color-border)'
          }}>
            <input
              type="checkbox"
              checked={layerVisibility.activeOnly}
              onChange={(e) => setLayerVisibility(prev => ({
                ...prev,
                activeOnly: e.target.checked
              }))}
              style={{ cursor: 'pointer' }}
            />
            <span>
              Active Only
              <span style={{
                marginLeft: 'var(--space-xs)',
                padding: '2px 6px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--chart-2)',
                color: 'white',
                fontSize: 'var(--text-xs)',
                fontWeight: 'var(--font-weight-medium)'
              }}>
                {activeNodeCount} / {domainGraph.nodes.length}
              </span>
            </span>
          </label>
        </div>
      </div>

      {/* Graph visualization */}
      <div style={{ flex: 1, position: 'relative' }}>
        <NetworkViz3D
          conversationGraph={conversationGraph}
          domainGraph={domainGraph}
          layoutType={layoutType}
          layerVisibility={layerVisibility}
          selectedNodeId={selectedNodeId}
          onNodeClick={onNodeClick}
        />
      </div>
    </div>
  );
}

