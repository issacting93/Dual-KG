/**
 * Counsel Chat Dataset Browser Component
 * Browse and select conversations from the dataset
 */

import { useState, useEffect } from 'react';
import { useToast } from './Toast';
import { DatasetSelector, type DatasetType } from './DatasetSelector';
import { logger } from '../utils/logger';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

interface Conversation {
  id?: number;
  questionID?: number;
  title: string;
  topic?: string;
  questionText?: string;
  preview?: string;
  firstMessage?: string;
  views?: number;
  upvotes?: number;
  conversationCount?: number;
}

export function CounselChatBrowser({ onSelect }: { onSelect: (questionIDs: number[]) => void }) {
  const [selectedDataset, setSelectedDataset] = useState<DatasetType>('counsel-chat');
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [topics, setTopics] = useState<string[]>([]);
  const [selectedTopic, setSelectedTopic] = useState<string>('');
  const [selectedIDs, setSelectedIDs] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(false);
  const [browsing, setBrowsing] = useState(false);
  const toast = useToast();

  // Load topics on mount and when dataset changes
  useEffect(() => {
    if (selectedDataset === 'counsel-chat') {
      loadTopics();
    } else {
      setTopics([]);
      setConversations([]);
      setBrowsing(false);
      setSelectedTopic(''); // Clear topic filter for non-counsel-chat datasets
    }
  }, [selectedDataset]);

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

  const browseConversations = async () => {
    setBrowsing(true);
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('dataset', selectedDataset);
      if (selectedDataset === 'counsel-chat' && selectedTopic) {
        params.append('topic', selectedTopic);
      }
      params.append('limit', '50');

      const response = await fetch(`${BACKEND_URL}/api/test/browse-dataset?${params}`);
      const data = await response.json();
      
      if (data.success) {
        setConversations(data.conversations);
        toast.success(`Loaded ${data.conversations.length} conversations`);
      } else {
        toast.error(data.error || 'Failed to load conversations');
      }
    } catch (error) {
      toast.error('Failed to browse conversations');
      logger.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleSelection = (id: number) => {
    const newSelected = new Set(selectedIDs);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIDs(newSelected);
  };

  const handleProcessSelected = async () => {
    if (selectedIDs.size === 0) {
      toast.warning('Please select at least one conversation');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${BACKEND_URL}/api/test/load-dataset`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dataset: selectedDataset,
          questionIDs: selectedDataset === 'counsel-chat' ? Array.from(selectedIDs) : undefined,
          ids: selectedDataset === 'sharegpt' ? Array.from(selectedIDs) : undefined
        })
      });

      const data = await response.json();
      
      if (data.success) {
        toast.success(`Processed ${data.count} conversations`);
        // Notify parent to reload or import
        if (onSelect) {
          onSelect(Array.from(selectedIDs));
        }
        // Reset selection
        setSelectedIDs(new Set());
      } else {
        toast.error(data.error || 'Failed to process conversations');
      }
    } catch (error) {
      toast.error('Failed to process conversations');
      logger.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <DatasetSelector 
        selectedDataset={selectedDataset}
        onDatasetChange={setSelectedDataset}
      />
      <div style={{
        padding: 'var(--space-sm)',
        background: 'transparent'
      }}>
        <h4 style={{ 
          marginBottom: 'var(--space-sm)', 
          fontSize: 'var(--text-sm)',
          fontWeight: 'var(--font-weight-medium)'
        }}>Browse Conversations</h4>
        
        <div style={{ display: 'flex', gap: 'var(--space-xs)', marginBottom: 'var(--space-sm)', flexWrap: 'wrap', flexDirection: 'column' }}>
          {selectedDataset === 'counsel-chat' && topics.length > 0 && (
            <select
              value={selectedTopic}
              onChange={(e) => setSelectedTopic(e.target.value)}
              style={{
                padding: 'var(--space-xs) var(--space-sm)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--color-input-background)',
                fontSize: 'var(--text-xs)',
                width: '100%'
              }}
            >
              <option value="">All Topics</option>
              {topics.map(topic => (
                <option key={topic} value={topic}>{topic}</option>
              ))}
            </select>
          )}
          
          <button
            onClick={browseConversations}
            disabled={loading}
            style={{
              padding: 'var(--space-xs) var(--space-sm)',
              background: 'var(--chart-2)',
              color: 'white',
              border: 'none',
              borderRadius: 'var(--radius-sm)',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.5 : 1,
              fontSize: 'var(--text-xs)',
              width: '100%'
            }}
          >
            {loading ? 'Loading...' : `Browse ${selectedDataset === 'counsel-chat' ? 'Counsel Chat' : selectedDataset === 'sharegpt' ? 'ShareGPT' : selectedDataset}`}
          </button>
        </div>

        {browsing && conversations.length > 0 && (
          <>
            <div style={{
              marginBottom: 'var(--space-md)',
              padding: 'var(--space-sm)',
              background: 'var(--color-secondary)',
              borderRadius: 'var(--radius-md)',
              fontSize: 'var(--text-sm)'
            }}>
              <strong>Selected: {selectedIDs.size}</strong> conversation{selectedIDs.size !== 1 ? 's' : ''}
              {selectedIDs.size > 0 && (
                <button
                  onClick={handleProcessSelected}
                  disabled={loading}
                  style={{
                    marginLeft: 'var(--space-md)',
                    padding: 'var(--space-xs) var(--space-md)',
                    background: 'var(--chart-3)',
                    color: 'white',
                    border: 'none',
                    borderRadius: 'var(--radius-md)',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    fontSize: 'var(--text-sm)'
                  }}
                >
                  {loading ? 'Processing...' : `Process ${selectedIDs.size} Conversation${selectedIDs.size !== 1 ? 's' : ''}`}
                </button>
              )}
            </div>

            <div style={{
              maxHeight: '400px',
              overflowY: 'auto',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              padding: 'var(--space-sm)'
            }}>
              {conversations.map(conv => {
                const convId = conv.id ?? conv.questionID ?? 0;
                const isSelected = selectedIDs.has(convId);
                return (
                  <div
                    key={convId}
                    onClick={() => toggleSelection(convId)}
                    style={{
                      padding: 'var(--space-sm)',
                      marginBottom: 'var(--space-xs)',
                      borderRadius: 'var(--radius-md)',
                      background: isSelected 
                        ? 'var(--chart-2)' 
                        : 'var(--color-secondary)',
                      color: isSelected ? 'white' : 'var(--color-foreground)',
                      cursor: 'pointer',
                      border: `2px solid ${isSelected ? 'var(--chart-3)' : 'transparent'}`,
                      transition: 'all 0.2s'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 'var(--font-weight-medium)', marginBottom: 'var(--space-xs)' }}>
                          {isSelected && '✓ '}
                          {conv.title}
                        </div>
                        <div style={{ fontSize: 'var(--text-xs)', opacity: 0.8, marginBottom: 'var(--space-xs)' }}>
                          {conv.questionText || conv.preview || conv.firstMessage}
                        </div>
                        <div style={{ display: 'flex', gap: 'var(--space-sm)', fontSize: 'var(--text-xs)' }}>
                          {conv.topic && <span>Topic: {conv.topic}</span>}
                          {conv.views !== undefined && <span>Views: {conv.views}</span>}
                          {conv.upvotes !== undefined && <span>Upvotes: {conv.upvotes}</span>}
                          {conv.conversationCount !== undefined && <span>Messages: {conv.conversationCount}</span>}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {browsing && conversations.length === 0 && !loading && (
          <div style={{
            padding: 'var(--space-md)',
            textAlign: 'center',
            color: 'var(--color-muted-foreground)'
          }}>
            No conversations found. Try a different topic filter.
          </div>
        )}
      </div>
    </>
  );
}

