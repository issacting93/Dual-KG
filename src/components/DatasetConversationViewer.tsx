/**
 * Dataset Conversation Viewer
 * Select a conversation from the dataset and view which domain nodes match its tags
 */

import { useState, useEffect, useMemo } from 'react';
import { logger } from '../utils/logger';
import type { DomainGraph } from '../types/domainGraph';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

interface DatasetConversation {
  questionID: number;
  questionTitle: string;
  questionText: string;
  answerText: string;
  topic: string;
  domainTags?: string[];
  tags?: string[];
  views?: number;
  upvotes?: number;
}

interface DatasetConversationViewerProps {
  domainGraph: DomainGraph;
  onSelectNode?: (nodeId: string) => void;
}

export function DatasetConversationViewer({ 
  domainGraph, 
  onSelectNode 
}: DatasetConversationViewerProps) {
  const [conversations, setConversations] = useState<DatasetConversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<DatasetConversation | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('');
  const [topics, setTopics] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  // Load topics on mount
  useEffect(() => {
    loadTopics();
  }, []);

  const loadTopics = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/test/topics`);
      const data = await response.json();
      if (data.success) {
        setTopics(data.topics);
      }
    } catch (error) {
      logger.error('Error loading topics:', error);
    }
  };

  const loadConversations = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedTopic) params.append('topic', selectedTopic);
      if (searchQuery) params.append('search', searchQuery);
      params.append('limit', '100');

      const response = await fetch(`${BACKEND_URL}/api/test/browse-counsel-chat?${params}`);
      const data = await response.json();
      
      if (data.success) {
        setConversations(data.conversations);
      }
    } catch (error) {
      logger.error('Error loading conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  // Map tags to domain nodes
  const matchedNodes = useMemo(() => {
    if (!selectedConversation || !selectedConversation.domainTags) return [];

    return selectedConversation.domainTags
      .map(tag => {
        // Parse tag format: "role:help seeker" -> { type: "role", label: "help seeker" }
        const [type, ...labelParts] = tag.split(':');
        const label = labelParts.join(':').toLowerCase();

        // Find matching node in domain graph
        const node = domainGraph.nodes.find(n => {
          const nodeType = n.type.toLowerCase();
          const nodeLabel = n.label.toLowerCase();
          return nodeType === type && nodeLabel === label;
        });

        return node || null;
      })
      .filter(node => node !== null) as typeof domainGraph.nodes;
  }, [selectedConversation, domainGraph]);

  // Group nodes by type
  const nodesByType = useMemo(() => {
    const grouped: Record<string, typeof matchedNodes> = {};
    matchedNodes.forEach(node => {
      if (!grouped[node.type]) {
        grouped[node.type] = [];
      }
      grouped[node.type].push(node);
    });
    return grouped;
  }, [matchedNodes]);

  return (
    <div style={{ 
      display: 'flex', 
      height: '100%', 
      flexDirection: 'column',
      background: 'var(--color-background)'
    }}>
      {/* Search and Filter */}
      <div style={{
        padding: 'var(--space-md)',
        borderBottom: '1px solid var(--color-border)',
        background: 'var(--color-card)'
      }}>
        <div style={{ marginBottom: 'var(--space-sm)' }}>
          <input
            type="text"
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: 'var(--space-xs) var(--space-sm)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--color-input-background)',
              color: 'var(--color-foreground)',
              fontSize: 'var(--text-sm)'
            }}
          />
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-sm)', marginBottom: 'var(--space-sm)' }}>
          <select
            value={selectedTopic}
            onChange={(e) => setSelectedTopic(e.target.value)}
            style={{
              flex: 1,
              padding: 'var(--space-xs) var(--space-sm)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--color-input-background)',
              color: 'var(--color-foreground)',
              fontSize: 'var(--text-sm)'
            }}
          >
            <option value="">All Topics</option>
            {topics.map(topic => (
              <option key={topic} value={topic}>{topic}</option>
            ))}
          </select>
          <button
            onClick={loadConversations}
            disabled={loading}
            style={{
              padding: 'var(--space-xs) var(--space-md)',
              background: 'var(--chart-2)',
              color: 'white',
              border: 'none',
              borderRadius: 'var(--radius-sm)',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: 'var(--text-sm)',
              opacity: loading ? 0.5 : 1
            }}
          >
            {loading ? 'Loading...' : 'Load'}
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Conversation List */}
        <div style={{
          width: '300px',
          borderRight: '1px solid var(--color-border)',
          overflowY: 'auto',
          background: 'var(--color-card)'
        }}>
          {conversations.length === 0 ? (
            <div style={{
              padding: 'var(--space-md)',
              textAlign: 'center',
              color: 'var(--color-muted-foreground)',
              fontSize: 'var(--text-sm)'
            }}>
              Click "Load" to browse conversations
            </div>
          ) : (
            conversations.map(conv => (
              <div
                key={conv.questionID}
                onClick={() => setSelectedConversation(conv)}
                style={{
                  padding: 'var(--space-sm)',
                  borderBottom: '1px solid var(--color-border)',
                  cursor: 'pointer',
                  background: selectedConversation?.questionID === conv.questionID
                    ? 'var(--color-secondary)'
                    : 'transparent',
                  transition: 'background 0.2s'
                }}
                onMouseEnter={(e) => {
                  if (selectedConversation?.questionID !== conv.questionID) {
                    e.currentTarget.style.background = 'var(--color-secondary)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (selectedConversation?.questionID !== conv.questionID) {
                    e.currentTarget.style.background = 'transparent';
                  }
                }}
              >
                <div style={{
                  fontWeight: 'var(--font-weight-medium)',
                  fontSize: 'var(--text-sm)',
                  marginBottom: 'var(--space-xs)'
                }}>
                  {conv.questionTitle}
                </div>
                {conv.domainTags && conv.domainTags.length > 0 && (
                  <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 'var(--space-xs)',
                    marginTop: 'var(--space-xs)'
                  }}>
                    {conv.domainTags.slice(0, 3).map(tag => (
                      <span
                        key={tag}
                        style={{
                          padding: '2px 6px',
                          background: 'var(--chart-1)',
                          color: 'white',
                          borderRadius: 'var(--radius-sm)',
                          fontSize: '10px'
                        }}
                      >
                        {tag.split(':')[1]}
                      </span>
                    ))}
                    {conv.domainTags.length > 3 && (
                      <span style={{ fontSize: '10px', color: 'var(--color-muted-foreground)' }}>
                        +{conv.domainTags.length - 3}
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Conversation Details and Domain Nodes */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 'var(--space-md)' }}>
          {!selectedConversation ? (
            <div style={{
              textAlign: 'center',
              color: 'var(--color-muted-foreground)',
              padding: 'var(--space-xl)'
            }}>
              Select a conversation to view domain nodes
            </div>
          ) : (
            <>
              {/* Conversation Details */}
              <div style={{ marginBottom: 'var(--space-lg)' }}>
                <h2 style={{
                  fontSize: 'var(--text-lg)',
                  fontWeight: 'var(--font-weight-semibold)',
                  marginBottom: 'var(--space-sm)'
                }}>
                  {selectedConversation.questionTitle}
                </h2>
                <div style={{
                  display: 'flex',
                  gap: 'var(--space-md)',
                  marginBottom: 'var(--space-md)',
                  fontSize: 'var(--text-xs)',
                  color: 'var(--color-muted-foreground)'
                }}>
                  <span>Topic: {selectedConversation.topic}</span>
                  {selectedConversation.views && <span>Views: {selectedConversation.views}</span>}
                  {selectedConversation.upvotes !== undefined && <span>Upvotes: {selectedConversation.upvotes}</span>}
                </div>

                <div style={{
                  background: 'var(--color-card)',
                  padding: 'var(--space-md)',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: 'var(--space-md)'
                }}>
                  <h3 style={{
                    fontSize: 'var(--text-sm)',
                    fontWeight: 'var(--font-weight-medium)',
                    marginBottom: 'var(--space-sm)'
                  }}>
                    Question
                  </h3>
                  <p style={{ fontSize: 'var(--text-sm)', lineHeight: 1.6 }}>
                    {selectedConversation.questionText}
                  </p>
                </div>

                <div style={{
                  background: 'var(--color-card)',
                  padding: 'var(--space-md)',
                  borderRadius: 'var(--radius-md)'
                }}>
                  <h3 style={{
                    fontSize: 'var(--text-sm)',
                    fontWeight: 'var(--font-weight-medium)',
                    marginBottom: 'var(--space-sm)'
                  }}>
                    Answer
                  </h3>
                  <p style={{ fontSize: 'var(--text-sm)', lineHeight: 1.6 }}>
                    {selectedConversation.answerText}
                  </p>
                </div>
              </div>

              {/* Domain Nodes Visualization */}
              <div>
                <h3 style={{
                  fontSize: 'var(--text-md)',
                  fontWeight: 'var(--font-weight-semibold)',
                  marginBottom: 'var(--space-md)'
                }}>
                  Domain Nodes ({matchedNodes.length})
                </h3>

                {matchedNodes.length === 0 ? (
                  <div style={{
                    padding: 'var(--space-md)',
                    background: 'var(--color-card)',
                    borderRadius: 'var(--radius-md)',
                    color: 'var(--color-muted-foreground)',
                    textAlign: 'center'
                  }}>
                    No domain nodes matched for this conversation
                  </div>
                ) : (
                  <>
                    {/* Tags Summary */}
                    <div style={{
                      padding: 'var(--space-md)',
                      background: 'var(--color-card)',
                      borderRadius: 'var(--radius-md)',
                      marginBottom: 'var(--space-lg)'
                    }}>
                      <h4 style={{
                        fontSize: 'var(--text-sm)',
                        fontWeight: 'var(--font-weight-medium)',
                        marginBottom: 'var(--space-sm)'
                      }}>
                        Tags Found:
                      </h4>
                      <div style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 'var(--space-xs)'
                      }}>
                        {selectedConversation.domainTags?.map(tag => {
                          const [type, label] = tag.split(':');
                          const node = matchedNodes.find(n => 
                            n.type.toLowerCase() === type && 
                            n.label.toLowerCase() === label
                          );
                          return (
                            <span
                              key={tag}
                              style={{
                                padding: 'var(--space-xs) var(--space-sm)',
                                background: node?.color || 'var(--color-secondary)',
                                color: 'white',
                                borderRadius: 'var(--radius-sm)',
                                fontSize: 'var(--text-xs)',
                                fontWeight: 'var(--font-weight-medium)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 'var(--space-xs)'
                              }}
                            >
                              <span style={{
                                width: '8px',
                                height: '8px',
                                borderRadius: '50%',
                                background: 'white',
                                opacity: 0.8
                              }} />
                              {tag}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    {/* Nodes by Type */}
                    {Object.entries(nodesByType).map(([type, nodes]) => (
                      <div key={type} style={{ marginBottom: 'var(--space-lg)' }}>
                        <h4 style={{
                          fontSize: 'var(--text-sm)',
                          fontWeight: 'var(--font-weight-medium)',
                          marginBottom: 'var(--space-sm)',
                          color: 'var(--color-muted-foreground)',
                          textTransform: 'uppercase',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 'var(--space-xs)'
                        }}>
                          <span style={{
                            width: '12px',
                            height: '12px',
                            borderRadius: '50%',
                            background: nodes[0]?.color || '#666',
                            display: 'inline-block'
                          }} />
                          {type} ({nodes.length})
                        </h4>
                        <div style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                          gap: 'var(--space-sm)'
                        }}>
                          {nodes.map(node => (
                            <div
                              key={node.id}
                              onClick={() => onSelectNode?.(node.id)}
                              style={{
                                padding: 'var(--space-md)',
                                background: `linear-gradient(135deg, ${node.color || '#666'}15 0%, ${node.color || '#666'}05 100%)`,
                                border: `2px solid ${node.color || '#666'}`,
                                borderRadius: 'var(--radius-md)',
                                cursor: onSelectNode ? 'pointer' : 'default',
                                transition: 'all 0.2s',
                                position: 'relative',
                                overflow: 'hidden'
                              }}
                              onMouseEnter={(e) => {
                                if (onSelectNode) {
                                  e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)';
                                  e.currentTarget.style.boxShadow = `0 8px 24px ${node.color || '#666'}60`;
                                  e.currentTarget.style.borderColor = node.color || '#666';
                                }
                              }}
                              onMouseLeave={(e) => {
                                if (onSelectNode) {
                                  e.currentTarget.style.transform = 'translateY(0) scale(1)';
                                  e.currentTarget.style.boxShadow = 'none';
                                }
                              }}
                            >
                              {/* Color indicator bar */}
                              <div style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                right: 0,
                                height: '4px',
                                background: node.color || '#666'
                              }} />
                              <div style={{
                                fontWeight: 'var(--font-weight-semibold)',
                                fontSize: 'var(--text-sm)',
                                marginBottom: 'var(--space-xs)',
                                marginTop: 'var(--space-xs)',
                                color: node.color || '#666'
                              }}>
                                {node.label}
                              </div>
                              {node.description && (
                                <div style={{
                                  fontSize: 'var(--text-xs)',
                                  color: 'var(--color-muted-foreground)',
                                  lineHeight: 1.5
                                }}>
                                  {node.description}
                                </div>
                              )}
                              <div style={{
                                marginTop: 'var(--space-xs)',
                                fontSize: '10px',
                                color: node.color || '#666',
                                fontWeight: 'var(--font-weight-medium)'
                              }}>
                                {node.type}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

