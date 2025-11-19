/**
 * Conversation Export/Import Service
 * Handles saving and loading conversation graphs
 */

import type { ConversationGraph } from '../types/userGraph';

/**
 * Export conversation graph to JSON file
 */
export function exportConversation(conversationGraph: ConversationGraph): void {
  const dataStr = JSON.stringify(conversationGraph, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `conversation_${conversationGraph.conversationId}_${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Import conversation graph from JSON file
 */
export async function importConversation(file: File): Promise<ConversationGraph> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const conversationGraph = JSON.parse(text) as ConversationGraph;
        
        // Validate structure
        if (!conversationGraph.conversationId || !conversationGraph.utterances) {
          throw new Error('Invalid conversation format');
        }
        
        resolve(conversationGraph);
      } catch (error) {
        reject(new Error(`Failed to parse conversation: ${error instanceof Error ? error.message : 'Unknown error'}`));
      }
    };
    
    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };
    
    reader.readAsText(file);
  });
}

/**
 * Create a file input element and trigger import
 */
export function triggerImport(onImport: (conversation: ConversationGraph) => void, onError: (error: Error) => void): void {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json';
  input.style.display = 'none';
  
  input.onchange = async (e) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    
    try {
      const conversation = await importConversation(file);
      onImport(conversation);
    } catch (error) {
      onError(error instanceof Error ? error : new Error('Import failed'));
    }
    
    document.body.removeChild(input);
  };
  
  document.body.appendChild(input);
  input.click();
}

