/**
 * Left Sidebar Component
 * Obsidian-inspired navigation sidebar with vault explorer, conversations, tags
 */

import { useState } from 'react';
import { CounselChatBrowser } from '../CounselChatBrowser';
import { ResizeHandle } from './ResizeHandle';
import { logger } from '../../utils/logger';
// import { LayerLegend } from './LayerLegend'; // Unused - layer legend functionality moved
import type { DomainGraph } from '../../types/domainGraph';
import type { ConversationGraph } from '../../types/userGraph';
// import { createLayerSelections } from '../../utils/layerOrganization'; // Unused

interface Conversation {
  id: string;
  conversationId: string;
  title: string;
  updatedAt: string;
  createdAt?: string;
  utteranceCount?: number;
  markerCount?: number;
  topic?: string;
}

interface LeftSidebarProps {
  conversations?: Conversation[];
  domainGraph?: DomainGraph;
  conversationGraph?: ConversationGraph;
  onSelectConversation?: (id: string) => void;
  onCreateConversation?: () => void;
  onImportConversation?: () => void;
  onLoadFromBackend?: () => void;
  onProcessConversations?: (questionIDs: number[]) => void;
  onProcessConversation?: (conversationId: string, forceReprocess?: boolean) => Promise<void>;
  onSelectLayer?: (layerId: string) => void;
  selectedLayerId?: string | null;
  loading?: boolean;
  loadingConversation?: boolean;
  selectedConversationId?: string | null;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  width?: number;
  onResize?: (delta: number) => void;
}

export function LeftSidebar({
  conversations = [],
  domainGraph: _domainGraph,
  conversationGraph: _conversationGraph,
  onSelectConversation,
  onCreateConversation,
  onImportConversation,
  onLoadFromBackend,
  onProcessConversations,
  onProcessConversation,
  onSelectLayer: _onSelectLayer,
  selectedLayerId: _selectedLayerId = null,
  loading = false,
  loadingConversation = false,
  selectedConversationId = null,
  collapsed = false,
  onToggleCollapse,
  width = 250,
  onResize
}: LeftSidebarProps) {
  const [processingConversationId, setProcessingConversationId] = useState<string | null>(null);
  const [expandedSections, setExpandedSections] = useState({
    layers: true,
    conversations: true,
    dataset: false
  });

  // Layer selections removed - functionality moved to GraphPane layer visibility controls

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // Add spinner animation
  const spinnerStyle = `
    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
  `;

  if (collapsed) {
    return (
      <div style={{
        width: '40px',
        background: 'var(--color-card)',
        borderRight: '1px solid var(--color-border)',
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
          →
        </button>
      </div>
    );
  }

  return (
    <>
      <style>{spinnerStyle}</style>
      <div style={{
        width: `${width}px`,
        background: 'var(--color-card)',
        borderRight: '1px solid var(--color-border)',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        overflowY: 'auto',
        flexShrink: 0,
        minWidth: '150px',
        maxWidth: '600px'
      }}>
      {/* Header */}
      <div style={{
        padding: 'var(--space-md)',
        borderBottom: '1px solid var(--color-border)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <div style={{ fontWeight: 'var(--font-weight-semibold)', fontSize: 'var(--text-sm)' }}>
            Conversations
          </div>
          <div style={{ fontSize: '10px', color: 'var(--color-muted-foreground)', marginTop: '2px' }}>
            {conversations.length} loaded
          </div>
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
          ←
        </button>
      </div>

      {/* Quick Actions */}
      <div style={{ padding: 'var(--space-sm)', borderBottom: '1px solid var(--color-border)' }}>
        <div style={{
          fontSize: '10px',
          color: 'var(--color-muted-foreground)',
          textTransform: 'uppercase',
          marginBottom: 'var(--space-xs)',
          letterSpacing: '0.5px'
        }}>
          Quick Actions
        </div>
        <button
          onClick={onCreateConversation}
          style={{
            width: '100%',
            padding: 'var(--space-xs) var(--space-sm)',
            background: 'var(--chart-2)',
            border: 'none',
            borderRadius: 'var(--radius-sm)',
            cursor: 'pointer',
            fontSize: 'var(--text-xs)',
            textAlign: 'left',
            color: 'white',
            fontWeight: 'var(--font-weight-medium)',
            marginBottom: 'var(--space-xs)'
          }}
        >
          ➕ New Conversation
        </button>
        {onLoadFromBackend && (
          <button
            onClick={onLoadFromBackend}
            disabled={loading}
            style={{
              width: '100%',
              padding: 'var(--space-xs) var(--space-sm)',
              background: 'var(--color-secondary)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-sm)',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: 'var(--text-xs)',
              textAlign: 'left',
              marginBottom: 'var(--space-xs)',
              opacity: loading ? 0.5 : 1
            }}
          >
            🔄 {loading ? 'Loading...' : 'Refresh List'}
          </button>
        )}
        <button
          onClick={onImportConversation}
          style={{
            width: '100%',
            padding: 'var(--space-xs) var(--space-sm)',
            background: 'var(--color-secondary)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-sm)',
            cursor: 'pointer',
            fontSize: 'var(--text-xs)',
            textAlign: 'left'
          }}
        >
          📤 Import from File
        </button>
      </div>

      {/* Conversation List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 'var(--space-sm)' }}>
        <div style={{
          fontSize: '10px',
          color: 'var(--color-muted-foreground)',
          textTransform: 'uppercase',
          marginBottom: 'var(--space-xs)',
          letterSpacing: '0.5px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <span>Your Conversations</span>
          <span
            onClick={() => toggleSection('conversations')}
            style={{ cursor: 'pointer', fontSize: '12px' }}
          >
            {expandedSections.conversations ? '▼' : '▶'}
          </span>
        </div>
        {expandedSections.conversations && (
          <div>
            {loading ? (
              <div style={{
                padding: 'var(--space-md)',
                fontSize: 'var(--text-xs)',
                color: 'var(--color-muted-foreground)',
                fontStyle: 'italic',
                textAlign: 'center'
              }}>
                Loading conversations...
              </div>
            ) : conversations.length === 0 ? (
              <div style={{
                padding: 'var(--space-md)',
                fontSize: 'var(--text-xs)',
                color: 'var(--color-muted-foreground)',
                textAlign: 'center',
                background: 'var(--color-secondary)',
                borderRadius: 'var(--radius-sm)',
                border: '1px dashed var(--color-border)'
              }}>
                <div style={{ marginBottom: 'var(--space-xs)' }}>📭</div>
                <div>No conversations yet</div>
                <div style={{ marginTop: 'var(--space-xs)', fontSize: '10px' }}>
                  Click "Refresh List" or "Browse Dataset"
                </div>
              </div>
            ) : (
              conversations.map((conv, index) => {
                const convId = conv.id || conv.conversationId;
                const isLoading = loadingConversation && selectedConversationId === convId;

                return (
                  <div
                    key={convId + '-' + index}
                    onClick={() => !isLoading && onSelectConversation?.(convId)}
                    style={{
                      padding: 'var(--space-sm)',
                      cursor: isLoading ? 'wait' : 'pointer',
                      fontSize: 'var(--text-sm)',
                      borderRadius: 'var(--radius-sm)',
                      marginBottom: 'var(--space-xs)',
                      border: '1px solid transparent',
                      transition: 'all 0.15s',
                      opacity: isLoading ? 0.7 : 1,
                      position: 'relative'
                    }}
                    onMouseEnter={(e) => {
                      if (!isLoading) {
                        e.currentTarget.style.background = 'var(--color-secondary)';
                        e.currentTarget.style.borderColor = 'var(--color-border)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isLoading) {
                        e.currentTarget.style.background = 'transparent';
                        e.currentTarget.style.borderColor = 'transparent';
                      }
                    }}
                    title={isLoading ? 'Loading conversation...' : `Click to load this conversation\n${conv.utteranceCount || 0} utterances, ${conv.markerCount || 0} markers`}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--space-xs)' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{
                          fontWeight: 'var(--font-weight-medium)',
                          marginBottom: '2px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 'var(--space-xs)'
                        }}>
                          {isLoading && (
                            <span style={{
                              display: 'inline-block',
                              width: '12px',
                              height: '12px',
                              border: '2px solid var(--color-border)',
                              borderTopColor: 'var(--chart-2)',
                              borderRadius: '50%',
                              animation: 'spin 0.6s linear infinite'
                            }} />
                          )}
                          {conv.title}
                        </div>
                        <div style={{
                          fontSize: '10px',
                          color: 'var(--color-muted-foreground)',
                          display: 'flex',
                          gap: 'var(--space-xs)',
                          alignItems: 'center'
                        }}>
                          {conv.utteranceCount !== undefined && (
                            <>
                              <span>💬 {conv.utteranceCount}</span>
                              <span>•</span>
                              <span>🏷️ {conv.markerCount || 0}</span>
                            </>
                          )}
                          {conv.topic && (
                            <>
                              <span>•</span>
                              <span title={conv.topic}>📂 {conv.topic.substring(0, 15)}{conv.topic.length > 15 ? '...' : ''}</span>
                            </>
                          )}
                        </div>
                      </div>
                      {onProcessConversation && (
                        <button
                          onClick={async (e) => {
                            e.stopPropagation();
                            if (processingConversationId === convId) return;
                            setProcessingConversationId(convId);
                            try {
                              await onProcessConversation(convId, false);
                              if (onLoadFromBackend) {
                                onLoadFromBackend();
                              }
                            } catch (error) {
                              logger.error('Error processing conversation:', error);
                            } finally {
                              setProcessingConversationId(null);
                            }
                          }}
                          disabled={processingConversationId === convId}
                          style={{
                            padding: '4px 8px',
                            fontSize: '10px',
                            background: processingConversationId === convId ? 'var(--color-secondary)' : 'var(--chart-2)',
                            border: 'none',
                            borderRadius: 'var(--radius-sm)',
                            cursor: processingConversationId === convId ? 'wait' : 'pointer',
                            color: 'white',
                            opacity: processingConversationId === convId ? 0.7 : 1,
                            whiteSpace: 'nowrap'
                          }}
                          title={conv.markerCount && conv.markerCount > 0 ? 'Re-process conversation' : 'Process conversation (extract markers)'}
                        >
                          {processingConversationId === convId ? '⏳' : (conv.markerCount && conv.markerCount > 0 ? '🔄' : '⚡')}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Dataset Browser */}
      {onProcessConversations && (
        <div style={{
          padding: 'var(--space-sm)',
          borderTop: '1px solid var(--color-border)',
          background: 'var(--color-background)'
        }}>
          <div
            onClick={() => toggleSection('dataset')}
            style={{
              padding: 'var(--space-xs) var(--space-sm)',
              cursor: 'pointer',
              fontSize: '10px',
              fontWeight: 'var(--font-weight-medium)',
              color: 'var(--color-muted-foreground)',
              textTransform: 'uppercase',
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-xs)',
              letterSpacing: '0.5px'
            }}
          >
            <span>{expandedSections.dataset ? '▼' : '▶'}</span>
            <span>Browse Dataset</span>
          </div>
          {expandedSections.dataset && (
            <div>
              <div style={{
                fontSize: '10px',
                color: 'var(--color-muted-foreground)',
                padding: 'var(--space-xs) var(--space-sm)',
                marginBottom: 'var(--space-xs)'
              }}>
                Load conversations from selected dataset
              </div>
              <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                <CounselChatBrowser onSelect={onProcessConversations} />
              </div>
            </div>
          )}
          </div>
        )}
      </div>
      {onResize && (
        <ResizeHandle 
          onResize={onResize} 
          direction="left"
          disabled={collapsed}
        />
      )}
    </>
  );
}

