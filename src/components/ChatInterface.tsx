/**
 * Chat Interface Component
 * Interactive chat for testing marker extraction
 */

import React, { useState, useRef, useEffect } from 'react';
import { logger } from '../utils/logger';
import type { ConversationProcessor } from '../services/conversationProcessor';
import type { DomainGraph } from '../types/domainGraph';
import { useToast, ToastContainer } from './Toast';

interface ChatInterfaceProps {
  processor: ConversationProcessor;
  domainGraph: DomainGraph;
  onUpdate: () => void;
  onError?: (error: Error) => void;
}

export function ChatInterface({ processor, domainGraph, onUpdate, onError }: ChatInterfaceProps) {
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const toast = useToast();

  const conversationGraph = processor.getConversationGraph();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [conversationGraph.utterances]);

  const handleSend = async () => {
    if (!inputText.trim() || isProcessing) return;

    const text = inputText.trim();
    setInputText('');
    setIsProcessing(true);

    try {
      // Add user message
      await processor.processMessage(text, 'human');
      toast.success('Message processed');
      
      // Simulate AI response (you can replace this with actual AI call)
      setTimeout(() => {
        processor.processMessage(
          "I understand. How can I help you further?",
          'ai',
          false
        );
        setIsProcessing(false);
        onUpdate();
      }, 500);
    } catch (error) {
      logger.error('Error processing message:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to process message';
      toast.error(errorMessage);
      if (onError) {
        onError(error instanceof Error ? error : new Error(errorMessage));
      }
      setIsProcessing(false);
      // Still update UI to show the message was sent (even if markers failed)
      onUpdate();
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-lg)',
        background: 'var(--color-card)'
      }}>
      <div style={{
        padding: 'var(--space-md)',
        borderBottom: '1px solid var(--color-border)',
        fontWeight: 'var(--font-weight-medium)'
      }}>
        Chat Interface
      </div>
      
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: 'var(--space-md)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-sm)'
      }}>
        {conversationGraph.utterances.map(utt => {
          const markers = conversationGraph.markers.filter(m => m.utteranceId === utt.id);
          const isHuman = utt.speaker === 'human';
          
          return (
            <div
              key={utt.id}
              style={{
                alignSelf: isHuman ? 'flex-end' : 'flex-start',
                maxWidth: '70%',
                padding: 'var(--space-sm) var(--space-md)',
                borderRadius: 'var(--radius-md)',
                background: isHuman ? 'var(--chart-2)' : 'var(--color-secondary)',
                color: isHuman ? 'white' : 'var(--color-foreground)'
              }}
            >
              <div style={{ marginBottom: markers.length > 0 ? 'var(--space-xs)' : '0' }}>
                {utt.text}
              </div>
              
              {markers.length > 0 && (
                <div style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '4px',
                  marginTop: 'var(--space-xs)',
                  paddingTop: 'var(--space-xs)',
                  borderTop: `1px solid ${isHuman ? 'rgba(255,255,255,0.2)' : 'var(--color-border)'}`
                }}>
                  {markers.map(marker => {
                    const node = domainGraph.nodes.find(n => n.id === marker.domainNodeId);
                    if (!node) return null;
                    
                    return (
                      <span
                        key={marker.id}
                        style={{
                          fontSize: '10px',
                          padding: '2px 6px',
                          borderRadius: 'var(--radius-sm)',
                          background: isHuman ? 'rgba(255,255,255,0.2)' : 'var(--color-accent)',
                          opacity: marker.confidence
                        }}
                      >
                        {node.label}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
        
        {isProcessing && (
          <div style={{
            alignSelf: 'flex-start',
            padding: 'var(--space-sm)',
            color: 'var(--color-muted-foreground)',
            fontStyle: 'italic'
          }}>
            Processing...
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>
      
      <div style={{
        padding: 'var(--space-md)',
        borderTop: '1px solid var(--color-border)',
        display: 'flex',
        gap: 'var(--space-sm)'
      }}>
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type a message..."
          style={{
            flex: 1,
            padding: 'var(--space-sm) var(--space-md)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-md)',
            fontSize: 'var(--text-sm)',
            background: 'var(--color-input-background)',
            color: 'var(--color-foreground)'
          }}
          disabled={isProcessing}
        />
        <button
          onClick={handleSend}
          disabled={isProcessing || !inputText.trim()}
          style={{
            padding: 'var(--space-sm) var(--space-md)',
            background: 'var(--chart-2)',
            color: 'white',
            border: 'none',
            borderRadius: 'var(--radius-md)',
            cursor: isProcessing || !inputText.trim() ? 'not-allowed' : 'pointer',
            opacity: isProcessing || !inputText.trim() ? 0.5 : 1
          }}
        >
          Send
        </button>
      </div>
    </div>
    <ToastContainer toasts={toast.toasts} onDismiss={toast.dismissToast} />
    </>
  );
}

