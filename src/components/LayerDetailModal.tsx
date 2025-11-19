/**
 * Layer Detail Modal Component
 * Shows detailed view of a selected layer with all nodes
 * Inspired by Pantheon's LayerDetailModal
 */

import type { LayerSelection } from '../types/layers';
import type { DomainGraph } from '../types/domainGraph';
import type { ConversationGraph } from '../types/userGraph';
import { getActiveNodeIds } from '../utils/layerOrganization';

interface LayerDetailModalProps {
  layer: LayerSelection;
  domainGraph: DomainGraph;
  conversationGraph?: ConversationGraph;
  onClose: () => void;
  onSelectNode?: (nodeId: string) => void;
}

export function LayerDetailModal({
  layer,
  domainGraph: _domainGraph,
  conversationGraph,
  onClose,
  onSelectNode
}: LayerDetailModalProps) {
  const activeNodeIds = conversationGraph ? getActiveNodeIds(conversationGraph) : new Set<string>();

  // Group nodes by type (for v0.2 schema) or just show all
  const nodesWithMarkers = layer.nodes.map(node => {
    const isActive = activeNodeIds.has(node.id);
    const markerCount = conversationGraph 
      ? conversationGraph.markers.filter(m => m.domainNodeId === node.id).length
      : 0;
    
    return {
      node,
      isActive,
      markerCount
    };
  });

  // Sort by active status and marker count
  nodesWithMarkers.sort((a, b) => {
    if (a.isActive !== b.isActive) return a.isActive ? -1 : 1;
    return b.markerCount - a.markerCount;
  });

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.7)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: 'var(--space-lg)'
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: 'var(--color-card)',
          borderRadius: 'var(--radius-lg)',
          maxWidth: '800px',
          maxHeight: '80vh',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{
          padding: 'var(--space-lg)',
          borderBottom: '1px solid var(--color-border)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start'
        }}>
          <div style={{ flex: 1 }}>
            <h2 style={{
              margin: 0,
              fontSize: 'var(--text-xl)',
              fontWeight: 'var(--font-weight-semibold)',
              color: 'var(--color-foreground)',
              marginBottom: 'var(--space-xs)'
            }}>
              {layer.title}
            </h2>
            <p style={{
              margin: 0,
              fontSize: 'var(--text-sm)',
              color: 'var(--color-muted-foreground)',
              lineHeight: 1.5
            }}>
              {layer.description}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontSize: 'var(--text-2xl)',
              color: 'var(--color-muted-foreground)',
              padding: 'var(--space-xs)',
              lineHeight: 1,
              marginLeft: 'var(--space-md)'
            }}
          >
            ×
          </button>
        </div>

        {/* Stats */}
        <div style={{
          padding: 'var(--space-md) var(--space-lg)',
          borderBottom: '1px solid var(--color-border)',
          display: 'flex',
          gap: 'var(--space-lg)',
          background: 'var(--color-secondary)'
        }}>
          <div>
            <div style={{
              fontSize: 'var(--text-xs)',
              color: 'var(--color-muted-foreground)',
              textTransform: 'uppercase',
              marginBottom: '2px'
            }}>
              Total Nodes
            </div>
            <div style={{
              fontSize: 'var(--text-lg)',
              fontWeight: 'var(--font-weight-semibold)',
              color: 'var(--color-foreground)'
            }}>
              {layer.nodeCount}
            </div>
          </div>
          <div>
            <div style={{
              fontSize: 'var(--text-xs)',
              color: 'var(--color-muted-foreground)',
              textTransform: 'uppercase',
              marginBottom: '2px'
            }}>
              Active in Conversation
            </div>
            <div style={{
              fontSize: 'var(--text-lg)',
              fontWeight: 'var(--font-weight-semibold)',
              color: 'var(--chart-2)'
            }}>
              {layer.activeCount}
            </div>
          </div>
          {conversationGraph && (
            <div>
              <div style={{
                fontSize: 'var(--text-xs)',
                color: 'var(--color-muted-foreground)',
                textTransform: 'uppercase',
                marginBottom: '2px'
              }}>
                Total Markers
              </div>
              <div style={{
                fontSize: 'var(--text-lg)',
                fontWeight: 'var(--font-weight-semibold)',
                color: 'var(--color-foreground)'
              }}>
                {conversationGraph.markers.filter(m => 
                  layer.nodes.some(n => n.id === m.domainNodeId)
                ).length}
              </div>
            </div>
          )}
        </div>

        {/* Nodes Grid */}
        <div style={{
          flex: 1,
          overflowY: 'auto',
          padding: 'var(--space-lg)'
        }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
            gap: 'var(--space-sm)'
          }}>
            {nodesWithMarkers.map(({ node, isActive, markerCount }) => {
              const nodeColor = node.color || '#666666'; // Fallback color

              return (
                <div
                  key={node.id}
                  onClick={() => {
                    onSelectNode?.(node.id);
                    onClose();
                  }}
                  style={{
                    padding: 'var(--space-md)',
                    background: isActive
                      ? `linear-gradient(135deg, ${nodeColor}15 0%, ${nodeColor}05 100%)`
                      : 'var(--color-secondary)',
                    border: `2px solid ${isActive ? nodeColor : 'var(--color-border)'}`,
                    borderRadius: 'var(--radius-md)',
                    cursor: onSelectNode ? 'pointer' : 'default',
                    transition: 'all 0.2s',
                    position: 'relative',
                    overflow: 'hidden',
                    opacity: isActive ? 1 : 0.6
                  }}
                  onMouseEnter={(e) => {
                    if (onSelectNode) {
                      e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)';
                      e.currentTarget.style.boxShadow = `0 8px 24px ${nodeColor}60`;
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (onSelectNode) {
                      e.currentTarget.style.transform = 'translateY(0) scale(1)';
                      e.currentTarget.style.boxShadow = 'none';
                    }
                  }}
                >
                  {/* Color indicator */}
                  <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '3px',
                    background: nodeColor
                  }} />

                  <div style={{ marginTop: 'var(--space-xs)' }}>
                    <div style={{
                      fontSize: 'var(--text-sm)',
                      fontWeight: 'var(--font-weight-semibold)',
                      color: 'var(--color-foreground)',
                      marginBottom: 'var(--space-xs)'
                    }}>
                      {node.label}
                    </div>
                    
                    {node.description && (
                      <div style={{
                        fontSize: 'var(--text-xs)',
                        color: 'var(--color-muted-foreground)',
                        lineHeight: 1.4,
                        marginBottom: 'var(--space-xs)'
                      }}>
                        {node.description.substring(0, 100)}
                        {node.description.length > 100 ? '...' : ''}
                      </div>
                    )}

                    {isActive && markerCount > 0 && (
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-xs)',
                        marginTop: 'var(--space-xs)',
                        padding: 'var(--space-xs)',
                        background: 'rgba(0, 0, 0, 0.1)',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: 'var(--text-xs)'
                      }}>
                        <span style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          background: nodeColor
                        }} />
                        <span style={{ color: 'var(--color-muted-foreground)' }}>
                          {markerCount} {markerCount === 1 ? 'marker' : 'markers'}
                        </span>
                      </div>
                    )}

                    {!isActive && (
                      <div style={{
                        fontSize: 'var(--text-xs)',
                        color: 'var(--color-muted-foreground)',
                        fontStyle: 'italic',
                        marginTop: 'var(--space-xs)'
                      }}>
                        Not in conversation
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div style={{
          padding: 'var(--space-md) var(--space-lg)',
          borderTop: '1px solid var(--color-border)',
          display: 'flex',
          justifyContent: 'flex-end'
        }}>
          <button
            onClick={onClose}
            style={{
              padding: 'var(--space-sm) var(--space-md)',
              background: 'var(--color-primary)',
              color: 'white',
              border: 'none',
              borderRadius: 'var(--radius-sm)',
              cursor: 'pointer',
              fontSize: 'var(--text-sm)',
              fontWeight: 'var(--font-weight-medium)'
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

