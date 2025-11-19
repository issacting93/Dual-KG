/**
 * Chat Pane Component
 * Obsidian-inspired markdown-like chat view
 */

import { ChatInterface } from '../components/ChatInterface';
import type { ConversationProcessor } from '../services/conversationProcessor';
import type { DomainGraph } from '../types/domainGraph';

interface ChatPaneProps {
  processor: ConversationProcessor;
  domainGraph: DomainGraph;
  onUpdate: () => void;
}

export function ChatPane({ processor, domainGraph, onUpdate }: ChatPaneProps) {
  return (
    <div style={{ height: '100%', padding: 'var(--space-md)' }}>
      <ChatInterface
        processor={processor}
        domainGraph={domainGraph}
        onUpdate={onUpdate}
      />
    </div>
  );
}

