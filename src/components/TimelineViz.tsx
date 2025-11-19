/**
 * Timeline Visualization Component
 * Shows conversation flow with markers over time
 */

import type { ConversationGraph } from '../types/userGraph';
import type { DomainGraph } from '../types/domainGraph';

interface TimelineVizProps {
  conversationGraph: ConversationGraph;
  domainGraph: DomainGraph;
}

export function TimelineViz({ conversationGraph, domainGraph }: TimelineVizProps) {
  const getNodeById = (nodeId: string) => {
    return domainGraph.nodes.find(n => n.id === nodeId);
  };

  return (
    <div style={{ 
      padding: 'var(--space-md)',
      maxHeight: '600px',
      overflowY: 'auto',
      fontFamily: 'var(--font-family)'
    }}>
      <h3 style={{ marginBottom: 'var(--space-md)' }}>Conversation Timeline</h3>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
        {conversationGraph.utterances.map((utt, idx) => {
          const markers = conversationGraph.markers.filter(m => m.utteranceId === utt.id);
          const isHuman = utt.speaker === 'human';
          
          return (
            <div
              key={utt.id}
              style={{
                padding: 'var(--space-sm)',
                background: isHuman ? 'var(--color-secondary)' : 'var(--color-card)',
                borderLeft: `4px solid ${isHuman ? 'var(--chart-2)' : 'var(--chart-4)'}`,
                borderRadius: 'var(--radius-md)',
                marginLeft: isHuman ? '0' : 'var(--space-lg)'
              }}
            >
              <div style={{ 
                fontSize: 'var(--text-xs)', 
                color: 'var(--color-muted-foreground)',
                marginBottom: 'var(--space-xs)'
              }}>
                {isHuman ? '👤 Human' : '🤖 AI'} • Turn {idx + 1}
              </div>
              
              <div style={{ 
                marginBottom: markers.length > 0 ? 'var(--space-sm)' : '0',
                fontSize: 'var(--text-sm)'
              }}>
                {utt.text}
              </div>
              
              {markers.length > 0 && (
                <div style={{ 
                  display: 'flex', 
                  flexWrap: 'wrap', 
                  gap: 'var(--space-xs)',
                  marginTop: 'var(--space-xs)'
                }}>
                  {markers.map(marker => {
                    const node = getNodeById(marker.domainNodeId);
                    if (!node) return null;
                    
                    return (
                      <span
                        key={marker.id}
                        style={{
                          padding: '2px 8px',
                          borderRadius: 'var(--radius-sm)',
                          fontSize: 'var(--text-xs)',
                          background: node.color || 'var(--color-accent)',
                          color: 'white',
                          opacity: marker.confidence,
                          fontWeight: 'var(--font-weight-medium)'
                        }}
                        title={`${node.type}: ${node.label} (${(marker.confidence * 100).toFixed(0)}%)`}
                      >
                        {node.type === 'Role' && '🎭 '}
                        {node.type === 'Stance' && '🧭 '}
                        {node.type === 'SocialMove' && '💬 '}
                        {node.type === 'Emotion' && '😊 '}
                        {node.type === 'Pattern' && '🔄 '}
                        {node.label}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

