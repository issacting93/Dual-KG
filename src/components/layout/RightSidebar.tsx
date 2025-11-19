/**
 * Right Sidebar Component
 * Obsidian-inspired info sidebar with contextual insights
 */

import { useMemo, useState } from 'react';
import type { ConversationGraph } from '../../types/userGraph';
import type { DomainGraph } from '../../types/domainGraph';
import { NodeDetailsPanel } from './NodeDetailsPanel';
import { ResizeHandle } from './ResizeHandle';

interface RightSidebarProps {
  conversationGraph?: ConversationGraph;
  domainGraph?: DomainGraph;
  selectedUtteranceId?: string;
  selectedNodeId?: string | null;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onCloseNodeDetails?: () => void;
  width?: number;
  onResize?: (delta: number) => void;
}

export function RightSidebar({
  conversationGraph,
  domainGraph,
  selectedUtteranceId,
  selectedNodeId,
  collapsed = false,
  onToggleCollapse,
  onCloseNodeDetails,
  width = 350,
  onResize
}: RightSidebarProps) {
  // ALL HOOKS MUST BE CALLED BEFORE ANY CONDITIONAL RETURNS
  const [expandedSections, setExpandedSections] = useState({
    backlinks: true,
    markers: true,
    graphInfo: false
  });

  const selectedUtterance = conversationGraph?.utterances.find(u => u.id === selectedUtteranceId);
  const selectedMarkers = conversationGraph?.markers.filter(m => m.utteranceId === selectedUtteranceId) || [];

  const utteranceContext = useMemo(() => {
    if (!conversationGraph || !selectedUtterance) return null;
    const idx = conversationGraph.utterances.findIndex(u => u.id === selectedUtterance.id);
    if (idx === -1) return null;
    return {
      index: idx,
      total: conversationGraph.utterances.length,
      previous: conversationGraph.utterances[idx - 1],
      next: conversationGraph.utterances[idx + 1]
    };
  }, [conversationGraph, selectedUtterance]);

  const conversationStats = useMemo(() => {
    if (!conversationGraph) return null;
    const totalUtterances = conversationGraph.utterances.length;
    const totalMarkers = conversationGraph.markers.length;
    const uniqueMarkers = new Set(conversationGraph.markers.map(m => m.domainNodeId)).size;
    const markerDensity = totalUtterances > 0 ? totalMarkers / totalUtterances : 0;
    const totalRoleMarkers = conversationGraph.markers.filter(marker => {
      if (!domainGraph) return false;
      const node = domainGraph.nodes.find(n => n.id === marker.domainNodeId);
      const dimension = node?.dimension?.toLowerCase() || node?.type?.toLowerCase();
      return dimension?.includes('role');
    }).length;
    return {
      totalUtterances,
      totalMarkers,
      uniqueMarkers,
      markerDensity,
      totalRoleMarkers
    };
  }, [conversationGraph, domainGraph]);

  const topMarkers = useMemo(() => {
    if (!conversationGraph || !domainGraph) return [];
    const countMap = new Map<string, { count: number; nodeLabel: string; dimension: string }>();
    for (const marker of conversationGraph.markers) {
      const node = domainGraph.nodes.find(n => n.id === marker.domainNodeId);
      if (!node) continue;
      const existing = countMap.get(marker.domainNodeId);
      if (existing) {
        existing.count += 1;
      } else {
        countMap.set(marker.domainNodeId, {
          count: 1,
          nodeLabel: node.label || node.id,
          dimension: node.dimension || node.type || 'Node'
        });
      }
    }
    return Array.from(countMap.entries())
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 6)
      .map(([nodeId, data]) => ({
        nodeId,
        ...data
      }));
  }, [conversationGraph, domainGraph]);

  const roleTrajectory = useMemo(() => {
    if (!conversationGraph || !domainGraph) return [];
    const utteranceIndexMap = new Map(conversationGraph.utterances.map((utt, idx) => [utt.id, idx]));
    const roleMarkers = conversationGraph.markers
      .map(marker => {
        const node = domainGraph.nodes.find(n => n.id === marker.domainNodeId);
        if (!node) return null;
        const dimension = (node.dimension || node.type || '').toLowerCase();
        if (!dimension.includes('role')) return null;
        return {
          node,
          marker,
          index: utteranceIndexMap.get(marker.utteranceId) ?? Infinity
        };
      })
      .filter(Boolean) as Array<{ node: DomainGraph['nodes'][number]; marker: ConversationGraph['markers'][number]; index: number }>;

    const sorted = roleMarkers.sort((a, b) => a.index - b.index);
    const uniqueSequence: Array<{ label: string; index: number }> = [];
    for (const role of sorted) {
      if (!role.node.label) continue;
      const last = uniqueSequence[uniqueSequence.length - 1];
      if (!last || last.label !== role.node.label) {
        uniqueSequence.push({ label: role.node.label, index: role.index });
      }
    }
    return uniqueSequence.slice(0, 8);
  }, [conversationGraph, domainGraph]);

  const quickInsights = useMemo(() => {
    if (!conversationStats) return [];
    const insights: string[] = [];
    const { markerDensity, totalMarkers, totalRoleMarkers, totalUtterances } = conversationStats;
    if (markerDensity > 1.5) {
      insights.push('High marker density (rich relational signal)');
    }
    if (totalRoleMarkers >= totalMarkers * 0.5 && totalRoleMarkers > 0) {
      insights.push('Conversation is strongly role-driven');
    }
    if (totalMarkers > totalUtterances * 2) {
      insights.push('Potentially overlapping markers per utterance');
    }
    if (totalMarkers === 0) {
      insights.push('No markers detected — try reprocessing');
    }
    if (insights.length === 0) {
      insights.push('Conversation shows balanced relational dynamics');
    }
    return insights.slice(0, 3);
  }, [conversationStats]);

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };
  
  // NOW we can do conditional returns after all hooks are called
  // Show node details if a node is selected
  if (selectedNodeId && domainGraph) {
    return (
      <div style={{ display: 'flex', height: '100%' }}>
        {onResize && !collapsed && (
          <ResizeHandle 
            onResize={onResize} 
            direction="right"
            disabled={collapsed}
          />
        )}
        <div style={{
          width: collapsed ? '40px' : `${width}px`,
          background: 'var(--color-card)',
          borderLeft: '1px solid var(--color-border)',
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          transition: 'width 0.2s',
          flexShrink: 0,
          minWidth: collapsed ? '40px' : '200px',
          maxWidth: '800px'
        }}>
        {collapsed ? (
          <div style={{
            width: '40px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: 'var(--space-sm)'
          }}>
            <button
              onClick={onToggleCollapse}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontSize: 'var(--text-lg)',
                color: 'var(--color-foreground)'
              }}
            >
              →
            </button>
          </div>
        ) : (
          <>
            <div style={{
              padding: 'var(--space-md)',
              borderBottom: '1px solid var(--color-border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div style={{ fontWeight: 'var(--font-weight-semibold)', fontSize: 'var(--text-sm)' }}>
                Node Details
              </div>
              <div style={{ display: 'flex', gap: 'var(--space-xs)' }}>
                {onCloseNodeDetails && (
                  <button
                    onClick={onCloseNodeDetails}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: 'var(--text-sm)',
                      color: 'var(--color-muted-foreground)',
                      padding: 'var(--space-xs)'
                    }}
                  >
                    ×
                  </button>
                )}
                <button
                  onClick={onToggleCollapse}
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: 'var(--text-sm)',
                    color: 'var(--color-muted-foreground)'
                  }}
                >
                  →
                </button>
              </div>
            </div>
            <NodeDetailsPanel
              nodeId={selectedNodeId}
              domainGraph={domainGraph}
              conversationGraph={conversationGraph}
              onClose={onCloseNodeDetails}
            />
          </>
        )}
        </div>
      </div>
    );
  }

  if (collapsed) {
    return (
      <div style={{
        width: '40px',
        background: 'var(--color-card)',
        borderLeft: '1px solid var(--color-border)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: 'var(--space-sm)',
        flexShrink: 0
      }}>
        <button
          onClick={onToggleCollapse}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontSize: 'var(--text-lg)',
            color: 'var(--color-foreground)'
          }}
        >
          ←
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', height: '100%' }}>
      {onResize && (
        <ResizeHandle 
          onResize={onResize} 
          direction="right"
          disabled={collapsed}
        />
      )}
      <div style={{
        width: `${width}px`,
        background: 'var(--color-card)',
        borderLeft: '1px solid var(--color-border)',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        overflowY: 'auto',
        flexShrink: 0,
        minWidth: '200px',
        maxWidth: '800px'
      }}>
      {/* Header */}
      <div style={{
        padding: 'var(--space-md)',
        borderBottom: '1px solid var(--color-border)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ fontWeight: 'var(--font-weight-semibold)', fontSize: 'var(--text-sm)' }}>
          Info
        </div>
        <button
          onClick={onToggleCollapse}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontSize: 'var(--text-sm)',
            color: 'var(--color-muted-foreground)'
          }}
        >
          →
        </button>
      </div>

      {/* Conversation Overview */}
      <div style={{ padding: 'var(--space-md)', borderBottom: '1px solid var(--color-border)' }}>
        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted-foreground)', textTransform: 'uppercase', marginBottom: 'var(--space-xs)' }}>
          Conversation Overview
        </div>
        {conversationStats ? (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: 'var(--space-sm)',
            fontSize: 'var(--text-sm)'
          }}>
            <div>
              <div style={{ color: 'var(--color-muted-foreground)', fontSize: 'var(--text-xs)' }}>Utterances</div>
              <div style={{ fontWeight: 'var(--font-weight-semibold)' }}>{conversationStats.totalUtterances}</div>
            </div>
            <div>
              <div style={{ color: 'var(--color-muted-foreground)', fontSize: 'var(--text-xs)' }}>Markers</div>
              <div style={{ fontWeight: 'var(--font-weight-semibold)' }}>{conversationStats.totalMarkers}</div>
            </div>
            <div>
              <div style={{ color: 'var(--color-muted-foreground)', fontSize: 'var(--text-xs)' }}>Unique Markers</div>
              <div style={{ fontWeight: 'var(--font-weight-semibold)' }}>{conversationStats.uniqueMarkers}</div>
            </div>
            <div>
              <div style={{ color: 'var(--color-muted-foreground)', fontSize: 'var(--text-xs)' }}>Markers / Utterance</div>
              <div style={{ fontWeight: 'var(--font-weight-semibold)' }}>{conversationStats.markerDensity.toFixed(2)}</div>
            </div>
          </div>
        ) : (
          <div style={{ fontStyle: 'italic', color: 'var(--color-muted-foreground)', fontSize: 'var(--text-xs)' }}>
            Load a conversation to see insights
          </div>
        )}
      </div>

      {/* Selected Utterance Details */}
      {selectedUtterance && (
        <div style={{ padding: 'var(--space-md)', borderBottom: '1px solid var(--color-border)' }}>
          <div style={{
            fontSize: 'var(--text-xs)',
            color: 'var(--color-muted-foreground)',
            textTransform: 'uppercase',
            marginBottom: 'var(--space-xs)'
          }}>
            Selected Utterance
          </div>
          <div style={{
            fontSize: 'var(--text-xs)',
            color: 'var(--color-muted-foreground)',
            marginBottom: 'var(--space-xs)',
            display: 'flex',
            justifyContent: 'space-between'
          }}>
            <span>{selectedUtterance.speaker === 'human' ? '👤 Human' : '🤖 AI'}</span>
            {utteranceContext && (
              <span>#{utteranceContext.index + 1} of {utteranceContext.total}</span>
            )}
          </div>
          <div style={{
            fontSize: 'var(--text-sm)',
            lineHeight: 1.5,
            background: 'var(--color-secondary)',
            padding: 'var(--space-sm)',
            borderRadius: 'var(--radius-sm)',
            marginBottom: 'var(--space-sm)'
          }}>
            {selectedUtterance.text}
          </div>
          {utteranceContext && (
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted-foreground)' }}>
              {utteranceContext.previous && (
                <div style={{ marginBottom: 'var(--space-xs)' }}>
                  <strong>Previous:</strong> {utteranceContext.previous.text.substring(0, 120)}{utteranceContext.previous.text.length > 120 ? '…' : ''}
                </div>
              )}
              {utteranceContext.next && (
                <div>
                  <strong>Next:</strong> {utteranceContext.next.text.substring(0, 120)}{utteranceContext.next.text.length > 120 ? '…' : ''}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Markers in Selected Utterance */}
      {selectedUtterance && (
        <div style={{ padding: 'var(--space-md)', borderBottom: '1px solid var(--color-border)' }}>
          <div
            onClick={() => toggleSection('markers')}
            style={{
              padding: 'var(--space-xs) 0',
              cursor: 'pointer',
              fontSize: 'var(--text-xs)',
              fontWeight: 'var(--font-weight-medium)',
              color: 'var(--color-muted-foreground)',
              textTransform: 'uppercase',
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-xs)'
            }}
          >
            <span>{expandedSections.markers ? '▼' : '▶'}</span>
            <span>Markers</span>
          </div>
          {expandedSections.markers && (
            <div style={{ marginTop: 'var(--space-xs)' }}>
              {selectedMarkers.length === 0 ? (
                <div style={{ color: 'var(--color-muted-foreground)', fontSize: 'var(--text-xs)', fontStyle: 'italic' }}>
                  No markers were detected in this utterance
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                  {selectedMarkers.map(marker => {
                    const node = domainGraph?.nodes.find(n => n.id === marker.domainNodeId);
                    return (
                      <div
                        key={marker.id}
                        style={{
                          padding: 'var(--space-xs) var(--space-sm)',
                          background: 'var(--color-secondary)',
                          borderRadius: 'var(--radius-sm)',
                          fontSize: 'var(--text-xs)'
                        }}
                      >
                        <div style={{ fontWeight: 'var(--font-weight-semibold)' }}>
                          {node?.label || marker.domainNodeId}
                        </div>
                        <div style={{ color: 'var(--color-muted-foreground)', marginTop: '2px' }}>
                          {(node?.dimension || node?.type || 'Node')} • {(marker.confidence * 100).toFixed(0)}% confidence
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Quick Insights */}
      {conversationStats && (
        <div style={{ padding: 'var(--space-md)', borderBottom: '1px solid var(--color-border)' }}>
          <div style={{
            fontSize: 'var(--text-xs)',
            color: 'var(--color-muted-foreground)',
            textTransform: 'uppercase',
            marginBottom: 'var(--space-xs)'
          }}>
            Quick Insights
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
            {quickInsights.map((insight, idx) => (
              <div
                key={idx}
                style={{
                  padding: 'var(--space-xs) var(--space-sm)',
                  background: 'var(--color-secondary)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: 'var(--text-xs)'
                }}
              >
                {insight}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top Markers */}
      {conversationGraph && topMarkers.length > 0 && (
        <div style={{ padding: 'var(--space-md)', borderBottom: '1px solid var(--color-border)' }}>
          <div style={{
            fontSize: 'var(--text-xs)',
            color: 'var(--color-muted-foreground)',
            textTransform: 'uppercase',
            marginBottom: 'var(--space-xs)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <span>Most Frequent Markers</span>
            <span style={{ fontSize: '10px', color: 'var(--color-muted-foreground)' }}>
              Top {topMarkers.length}
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
            {topMarkers.map(marker => (
              <div
                key={marker.nodeId}
                style={{
                  padding: 'var(--space-xs) var(--space-sm)',
                  background: 'var(--color-secondary)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: 'var(--text-xs)',
                  display: 'flex',
                  justifyContent: 'space-between'
                }}
              >
                <div>
                  <div style={{ fontWeight: 'var(--font-weight-semibold)' }}>{marker.nodeLabel}</div>
                  <div style={{ color: 'var(--color-muted-foreground)', fontSize: '10px' }}>{marker.dimension}</div>
                </div>
                <div style={{ color: 'var(--color-muted-foreground)', fontWeight: 'var(--font-weight-semibold)' }}>
                  {marker.count}×
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Role Trajectory */}
      {roleTrajectory.length > 0 && (
        <div style={{ padding: 'var(--space-md)', borderBottom: '1px solid var(--color-border)' }}>
          <div style={{
            fontSize: 'var(--text-xs)',
            color: 'var(--color-muted-foreground)',
            textTransform: 'uppercase',
            marginBottom: 'var(--space-xs)'
          }}>
            Role Trajectory
          </div>
          <div style={{ fontSize: 'var(--text-xs)', lineHeight: 1.6 }}>
            {roleTrajectory.map((role, idx) => (
              <span key={`${role.label}-${idx}`}>
                {role.label}
                {idx !== roleTrajectory.length - 1 && ' → '}
              </span>
            ))}
            {roleTrajectory.length === 0 && 'No role transitions detected'}
          </div>
        </div>
      )}

      {/* Graph Info */}
      <div style={{ padding: 'var(--space-md)' }}>
        <div
          onClick={() => toggleSection('graphInfo')}
          style={{
            padding: 'var(--space-xs) 0',
            cursor: 'pointer',
            fontSize: 'var(--text-xs)',
            fontWeight: 'var(--font-weight-medium)',
            color: 'var(--color-muted-foreground)',
            textTransform: 'uppercase',
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-xs)'
          }}
        >
          <span>{expandedSections.graphInfo ? '▼' : '▶'}</span>
          <span>Graph Info</span>
        </div>
        {expandedSections.graphInfo && conversationGraph && (
          <div style={{ fontSize: 'var(--text-xs)', marginTop: 'var(--space-xs)' }}>
            <div style={{ padding: 'var(--space-xs)' }}>
              <strong>Utterances:</strong> {conversationGraph.utterances.length}
            </div>
            <div style={{ padding: 'var(--space-xs)' }}>
              <strong>Markers:</strong> {conversationGraph.markers.length}
            </div>
            <div style={{ padding: 'var(--space-xs)' }}>
              <strong>Unique Markers:</strong> {new Set(conversationGraph.markers.map(m => m.domainNodeId)).size}
            </div>
          </div>
        )}
      </div>
      </div>
    </div>
  );
}

