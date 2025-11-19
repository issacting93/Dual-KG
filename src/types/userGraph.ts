/**
 * Conversation/User Knowledge Graph Types
 * Tracks interaction traces and marker occurrences
 */

export interface Utterance {
  id: string;
  conversationId: string;
  userId?: string;
  timestamp: string;
  text: string;
  speaker: 'human' | 'ai';
}

export interface MarkerOccurrence {
  id: string;
  utteranceId: string;
  domainNodeId: string; // links to DomainGraph
  confidence: number;
  extractedAt: string;
  manuallyVerified?: boolean; // For annotation UI
}

export interface ConversationGraph {
  conversationId: string;
  userId?: string;
  utterances: Utterance[];
  markers: MarkerOccurrence[];
  metadata?: {
    createdAt: string;
    updatedAt: string;
    title?: string;
  };
}

export interface UserGraph {
  userId: string;
  conversations: ConversationGraph[];
  metadata?: {
    createdAt: string;
    updatedAt: string;
  };
}

