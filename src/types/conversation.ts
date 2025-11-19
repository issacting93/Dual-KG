/**
 * Type definitions for conversation-related data structures
 */

import type { ConversationGraph } from './userGraph';

/**
 * Conversation list item (summary)
 */
export interface ConversationListItem {
  id: string;
  conversationId: string;
  title: string;
  updatedAt: string;
  createdAt: string;
  utteranceCount?: number;
  markerCount?: number;
  topic?: string | null;
  conversation?: ConversationGraph | null;
}

/**
 * Backend conversation response
 */
export interface ConversationListResponse {
  success: boolean;
  count: number;
  conversations: ConversationListItem[];
  error?: string;
}

