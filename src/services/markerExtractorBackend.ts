/**
 * Marker Extraction Service (Backend API)
 * Calls the backend Express server instead of Anthropic directly
 */

import { retryBackendCall } from '../utils/retryHelper';
import { logger } from '../utils/logger';
import type { DomainGraph } from '../types/domainGraph';
import type { MarkerOccurrence } from '../types/userGraph';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

export interface ExtractedMarker {
  nodeId: string;
  confidence: number;
  reasoning?: string;
}

export interface ExtractionMetadata {
  domainNodesUsed: number;
  selectionMethod: 'auto' | 'full';
  keywords?: string[];
  relatedNodes?: string[];
}

export interface ExtractionResponse {
  markers: ExtractedMarker[];
  metadata: ExtractionMetadata;
}

/**
 * Extract relational markers from conversation text using backend API
 */
export async function extractMarkers(
  text: string,
  _domainGraph: DomainGraph,
  conversationHistory: Array<{ text: string; speaker: 'human' | 'ai' }> = [],
  autoSelect: boolean = true
): Promise<MarkerOccurrence[]> {
  if (!text.trim()) {
    return [];
  }

  return retryBackendCall(
    async () => {
      const response = await fetch(`${BACKEND_URL}/api/chat/extract-markers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: text,
          conversationHistory,
          autoSelect
        })
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(error.error || `HTTP ${response.status}`);
      }

      const data: ExtractionResponse = await response.json();

      // Convert to MarkerOccurrence format
      return data.markers.map((m, i) => ({
        id: `marker_${Date.now()}_${i}`,
        utteranceId: '', // Will be filled by caller
        domainNodeId: m.nodeId,
        confidence: m.confidence,
        extractedAt: new Date().toISOString(),
        manuallyVerified: false
      }));
    },
    {
      onRetry: (attempt, error) => {
        // Retry attempt logged in development only
        if (import.meta.env.DEV) {
          logger.debug(`Retry attempt ${attempt} after error:`, error.message);
        }
      }
    }
  );
}

/**
 * Stream marker extraction for real-time updates
 */
export async function extractMarkersStream(
  text: string,
  _domainGraph: DomainGraph,
  conversationHistory: Array<{ text: string; speaker: 'human' | 'ai' }> = [],
  autoSelect: boolean = true,
  onChunk: (markers: MarkerOccurrence[]) => void,
  onComplete: (metadata: ExtractionMetadata) => void,
  onError: (error: Error) => void
): Promise<void> {
  if (!text.trim()) {
    onComplete({ domainNodesUsed: 0, selectionMethod: 'auto' });
    return;
  }

  try {
    const response = await fetch(`${BACKEND_URL}/api/chat/extract-markers/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: text,
        conversationHistory,
        autoSelect
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const reader = response.body?.getReader();
    const decoder = new TextDecoder();

    if (!reader) {
      throw new Error('No response body');
    }

    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const data = JSON.parse(line.slice(6));
            
            if (data.type === 'error') {
              onError(new Error(data.error));
              return;
            }
            
            if (data.type === 'done') {
              onComplete(data.metadata);
              return;
            }
            
            if (data.markers) {
              const markers: MarkerOccurrence[] = data.markers.map((m: ExtractedMarker, i: number) => ({
                id: `marker_${Date.now()}_${i}`,
                utteranceId: '',
                domainNodeId: m.nodeId,
                confidence: m.confidence,
                extractedAt: new Date().toISOString(),
                manuallyVerified: false
              }));
              onChunk(markers);
            }
          } catch (parseError) {
            // Failed to parse SSE chunk - log in development only
            if (import.meta.env.DEV) {
              logger.warn('Failed to parse SSE chunk:', line);
            }
          }
        }
      }
    }
  } catch (error) {
    // Error streaming markers - always log errors
    logger.error('Error streaming markers:', error);
    onError(error instanceof Error ? error : new Error('Unknown error'));
  }
}

/**
 * Batch extract markers for multiple utterances
 */
export async function extractMarkersBatch(
  texts: string[],
  domainGraph: DomainGraph,
  conversationHistory: Array<{ text: string; speaker: 'human' | 'ai' }> = []
): Promise<MarkerOccurrence[][]> {
  // Process sequentially to avoid overwhelming the backend
  const results: MarkerOccurrence[][] = [];
  
  for (const text of texts) {
    const markers = await extractMarkers(text, domainGraph, conversationHistory);
    results.push(markers);
  }
  
  return results;
}

