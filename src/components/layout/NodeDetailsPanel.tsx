/**
 * Node Details Panel Component
 * Shows detailed information about a selected domain node
 */

import type { DomainGraph } from '../../types/domainGraph';
import type { ConversationGraph } from '../../types/userGraph';

interface NodeDetailsPanelProps {
  nodeId: string | null;
  domainGraph: DomainGraph;
  conversationGraph?: ConversationGraph;
  onClose?: () => void;
}

export function NodeDetailsPanel({
  nodeId,
  domainGraph,
  conversationGraph,
  onClose
}: NodeDetailsPanelProps) {
  if (!nodeId) {
    return (
      <div style={{
        padding: 'var(--space-md)',
        color: 'var(--color-muted-foreground)',
        fontSize: 'var(--text-sm)',
        fontStyle: 'italic',
        textAlign: 'center'
      }}>
        Click a node to see details
      </div>
    );
  }

  const node = domainGraph.nodes.find(n => n.id === nodeId);
  if (!node) {
    return (
      <div style={{
        padding: 'var(--space-md)',
        color: 'var(--color-destructive)',
        fontSize: 'var(--text-sm)'
      }}>
        Node not found
      </div>
    );
  }

  // Get markers for this node
  const nodeMarkers = conversationGraph?.markers.filter(m => m.domainNodeId === nodeId) || [];
  const markerCount = nodeMarkers.length;
  
  // Get utterances that contain this node
  const utterancesWithNode = conversationGraph ? 
    conversationGraph.utterances.filter(utt => 
      nodeMarkers.some(m => m.utteranceId === utt.id)
    ) : [];

  // Get related edges
  const incomingEdges = domainGraph.edges.filter(e => e.to === nodeId);
  const outgoingEdges = domainGraph.edges.filter(e => e.from === nodeId);

  // Check if node has v0.2 enhanced fields
  const hasFacets = 'facets' in node;
  const hasAnnotationHints = 'annotationHints' in node;
  const hasEvidenceSources = 'evidenceSources' in node;

  return (
    <div style={{
      height: '100%',
      overflowY: 'auto',
      padding: 'var(--space-md)'
    }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 'var(--space-md)',
        paddingBottom: 'var(--space-md)',
        borderBottom: '1px solid var(--color-border)'
      }}>
        <div style={{ flex: 1 }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-sm)',
            marginBottom: 'var(--space-xs)'
          }}>
            <div style={{
              width: '16px',
              height: '16px',
              borderRadius: '50%',
              background: node.color || '#666',
              border: '2px solid var(--color-border)'
            }} />
            <h3 style={{
              margin: 0,
              fontSize: 'var(--text-lg)',
              fontWeight: 'var(--font-weight-semibold)',
              color: 'var(--color-foreground)'
            }}>
              {node.label}
            </h3>
          </div>
          <div style={{
            fontSize: 'var(--text-xs)',
            color: 'var(--color-muted-foreground)',
            textTransform: 'uppercase',
            letterSpacing: '0.05em'
          }}>
            {node.dimension || node.type || 'Node'}
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontSize: 'var(--text-lg)',
              color: 'var(--color-muted-foreground)',
              padding: 'var(--space-xs)',
              lineHeight: 1
            }}
          >
            ×
          </button>
        )}
      </div>

      {/* Description */}
      {node.description && (
        <div style={{ marginBottom: 'var(--space-md)' }}>
          <div style={{
            fontSize: 'var(--text-sm)',
            color: 'var(--color-foreground)',
            lineHeight: 1.6
          }}>
            {node.description}
          </div>
        </div>
      )}

      {/* Marker Count */}
      {conversationGraph && (
        <div style={{
          marginBottom: 'var(--space-md)',
          padding: 'var(--space-sm)',
          background: 'var(--color-secondary)',
          borderRadius: 'var(--radius-md)'
        }}>
          <div style={{
            fontSize: 'var(--text-xs)',
            color: 'var(--color-muted-foreground)',
            textTransform: 'uppercase',
            marginBottom: 'var(--space-xs)'
          }}>
            In This Conversation
          </div>
          <div style={{
            fontSize: 'var(--text-lg)',
            fontWeight: 'var(--font-weight-semibold)',
            color: 'var(--color-foreground)'
          }}>
            {markerCount} {markerCount === 1 ? 'occurrence' : 'occurrences'}
          </div>
          {markerCount > 0 && (
            <div style={{
              fontSize: 'var(--text-xs)',
              color: 'var(--color-muted-foreground)',
              marginTop: 'var(--space-xs)'
            }}>
              In {utterancesWithNode.length} {utterancesWithNode.length === 1 ? 'utterance' : 'utterances'}
            </div>
          )}
        </div>
      )}

      {/* Facets (v0.2) */}
      {hasFacets && (node as any).facets && (
        <div style={{ marginBottom: 'var(--space-md)' }}>
          <div style={{
            fontSize: 'var(--text-xs)',
            fontWeight: 'var(--font-weight-medium)',
            color: 'var(--color-muted-foreground)',
            textTransform: 'uppercase',
            marginBottom: 'var(--space-sm)'
          }}>
            Facets
          </div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: 'var(--space-xs)',
            fontSize: 'var(--text-sm)'
          }}>
            {Object.entries((node as any).facets).map(([key, value]) => (
              <div key={key} style={{
                padding: 'var(--space-xs)',
                background: 'var(--color-secondary)',
                borderRadius: 'var(--radius-sm)'
              }}>
                <div style={{
                  fontSize: 'var(--text-xs)',
                  color: 'var(--color-muted-foreground)',
                  marginBottom: '2px'
                }}>
                  {key}
                </div>
                <div style={{ fontWeight: 'var(--font-weight-medium)' }}>
                  {String(value)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Annotation Hints (v0.2) */}
      {hasAnnotationHints && (node as any).annotationHints && (
        <div style={{ marginBottom: 'var(--space-md)' }}>
          <div style={{
            fontSize: 'var(--text-xs)',
            fontWeight: 'var(--font-weight-medium)',
            color: 'var(--color-muted-foreground)',
            textTransform: 'uppercase',
            marginBottom: 'var(--space-sm)'
          }}>
            Annotation Hints
          </div>
          
          {(node as any).annotationHints.linguisticMarkers && (
            <div style={{ marginBottom: 'var(--space-sm)' }}>
              <div style={{
                fontSize: 'var(--text-xs)',
                color: 'var(--color-muted-foreground)',
                marginBottom: 'var(--space-xs)'
              }}>
                Linguistic Markers:
              </div>
              <div style={{
                fontSize: 'var(--text-sm)',
                fontFamily: 'var(--font-mono)',
                background: 'var(--color-secondary)',
                padding: 'var(--space-sm)',
                borderRadius: 'var(--radius-sm)',
                lineHeight: 1.6
              }}>
                {(node as any).annotationHints.linguisticMarkers.map((marker: string, i: number) => (
                  <div key={i} style={{ marginBottom: 'var(--space-xs)' }}>
                    • "{marker}"
                  </div>
                ))}
              </div>
            </div>
          )}

          {(node as any).annotationHints.interactionalSignals && (
            <div>
              <div style={{
                fontSize: 'var(--text-xs)',
                color: 'var(--color-muted-foreground)',
                marginBottom: 'var(--space-xs)'
              }}>
                Interactional Signals:
              </div>
              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 'var(--space-xs)'
              }}>
                {(node as any).annotationHints.interactionalSignals.map((signal: string, i: number) => (
                  <span
                    key={i}
                    style={{
                      padding: '4px 8px',
                      background: 'var(--color-secondary)',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: 'var(--text-xs)'
                    }}
                  >
                    {signal}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Evidence Sources (v0.2) */}
      {hasEvidenceSources && (node as any).evidenceSources && (
        <div style={{ marginBottom: 'var(--space-md)' }}>
          <div style={{
            fontSize: 'var(--text-xs)',
            fontWeight: 'var(--font-weight-medium)',
            color: 'var(--color-muted-foreground)',
            textTransform: 'uppercase',
            marginBottom: 'var(--space-sm)'
          }}>
            Research Evidence
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
            {(node as any).evidenceSources.map((source: any, i: number) => (
              <div
                key={i}
                style={{
                  padding: 'var(--space-sm)',
                  background: 'var(--color-secondary)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: 'var(--text-xs)'
                }}
              >
                <div style={{ fontWeight: 'var(--font-weight-medium)', marginBottom: '2px' }}>
                  {source.id || 'Unknown'}
                </div>
                <div style={{ color: 'var(--color-muted-foreground)', fontSize: '10px' }}>
                  {source.claim || source.type || 'Research source'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Related Edges */}
      {(incomingEdges.length > 0 || outgoingEdges.length > 0) && (
        <div style={{ marginBottom: 'var(--space-md)' }}>
          <div style={{
            fontSize: 'var(--text-xs)',
            fontWeight: 'var(--font-weight-medium)',
            color: 'var(--color-muted-foreground)',
            textTransform: 'uppercase',
            marginBottom: 'var(--space-sm)'
          }}>
            Connections
          </div>
          
          {incomingEdges.length > 0 && (
            <div style={{ marginBottom: 'var(--space-sm)' }}>
              <div style={{
                fontSize: 'var(--text-xs)',
                color: 'var(--color-muted-foreground)',
                marginBottom: 'var(--space-xs)'
              }}>
                Incoming:
              </div>
              {incomingEdges.map((edge, i) => {
                const fromNode = domainGraph.nodes.find(n => n.id === edge.from);
                return (
                  <div
                    key={i}
                    style={{
                      padding: 'var(--space-xs) var(--space-sm)',
                      background: 'var(--color-secondary)',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: 'var(--text-xs)',
                      marginBottom: 'var(--space-xs)'
                    }}
                  >
                    <div style={{ fontWeight: 'var(--font-weight-medium)' }}>
                      {fromNode?.label || edge.from}
                    </div>
                    <div style={{ color: 'var(--color-muted-foreground)', fontSize: '10px' }}>
                      {edge.type} (weight: {edge.weight?.toFixed(2) || '1.0'})
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {outgoingEdges.length > 0 && (
            <div>
              <div style={{
                fontSize: 'var(--text-xs)',
                color: 'var(--color-muted-foreground)',
                marginBottom: 'var(--space-xs)'
              }}>
                Outgoing:
              </div>
              {outgoingEdges.map((edge, i) => {
                const toNode = domainGraph.nodes.find(n => n.id === edge.to);
                return (
                  <div
                    key={i}
                    style={{
                      padding: 'var(--space-xs) var(--space-sm)',
                      background: 'var(--color-secondary)',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: 'var(--text-xs)',
                      marginBottom: 'var(--space-xs)'
                    }}
                  >
                    <div style={{ fontWeight: 'var(--font-weight-medium)' }}>
                      {toNode?.label || edge.to}
                    </div>
                    <div style={{ color: 'var(--color-muted-foreground)', fontSize: '10px' }}>
                      {edge.type} (weight: {edge.weight?.toFixed(2) || '1.0'})
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Utterances with this node */}
      {utterancesWithNode.length > 0 && (
        <div>
          <div style={{
            fontSize: 'var(--text-xs)',
            fontWeight: 'var(--font-weight-medium)',
            color: 'var(--color-muted-foreground)',
            textTransform: 'uppercase',
            marginBottom: 'var(--space-sm)'
          }}>
            Appears In ({utterancesWithNode.length})
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)', maxHeight: '300px', overflowY: 'auto' }}>
            {utterancesWithNode.slice(0, 10).map(utt => {
              const markers = nodeMarkers.filter(m => m.utteranceId === utt.id);
              return (
                <div
                  key={utt.id}
                  style={{
                    padding: 'var(--space-sm)',
                    background: 'var(--color-secondary)',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: 'var(--text-xs)'
                  }}
                >
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 'var(--space-xs)'
                  }}>
                    <span style={{
                      fontSize: '10px',
                      color: 'var(--color-muted-foreground)',
                      textTransform: 'uppercase'
                    }}>
                      {utt.speaker === 'human' ? '👤 Human' : '🤖 AI'}
                    </span>
                    <span style={{
                      fontSize: '10px',
                      color: 'var(--color-muted-foreground)'
                    }}>
                      {markers.length} marker{markers.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                  <div style={{
                    color: 'var(--color-foreground)',
                    lineHeight: 1.4,
                    maxHeight: '60px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}>
                    {utt.text.substring(0, 150)}{utt.text.length > 150 ? '...' : ''}
                  </div>
                </div>
              );
            })}
            {utterancesWithNode.length > 10 && (
              <div style={{
                padding: 'var(--space-xs)',
                textAlign: 'center',
                fontSize: 'var(--text-xs)',
                color: 'var(--color-muted-foreground)'
              }}>
                ... and {utterancesWithNode.length - 10} more
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}


