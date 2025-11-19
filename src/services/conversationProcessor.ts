/**
 * Conversation Processor
 * Builds and analyzes conversation knowledge graphs
 */

// Use backend API instead of direct Anthropic calls
import { extractMarkers } from './markerExtractorBackend';
import type { DomainGraph } from '../types/domainGraph';
import type { ConversationGraph, Utterance, MarkerOccurrence } from '../types/userGraph';

export class ConversationProcessor {
  private conversationGraph: ConversationGraph;
  private domainGraph: DomainGraph;

  constructor(conversationId: string, domainGraph: DomainGraph, userId?: string) {
    this.domainGraph = domainGraph;
    this.conversationGraph = {
      conversationId,
      userId,
      utterances: [],
      markers: [],
      metadata: {
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    };
  }

  /**
   * Process a new message in the conversation
   */
  async processMessage(
    text: string,
    speaker: 'human' | 'ai',
    extractMarkersForHuman: boolean = true
  ): Promise<void> {
    // Create utterance
    const utterance: Utterance = {
      id: `utt_${Date.now()}_${this.conversationGraph.utterances.length}`,
      conversationId: this.conversationGraph.conversationId,
      userId: this.conversationGraph.userId,
      timestamp: new Date().toISOString(),
      text,
      speaker
    };

    this.conversationGraph.utterances.push(utterance);

    // Extract markers (only for human messages by default)
    if (speaker === 'human' && extractMarkersForHuman) {
      // Build conversation history for context
      const conversationHistory = this.conversationGraph.utterances
        .slice(-5) // Last 5 messages for context
        .map(utt => ({
          text: utt.text,
          speaker: utt.speaker
        }));

      try {
        const markers = await extractMarkers(
          text, 
          this.domainGraph,
          conversationHistory,
          true // auto-select context
        );

        // Link markers to utterance
        markers.forEach(m => {
          m.utteranceId = utterance.id;
          this.conversationGraph.markers.push(m);
        });
      } catch (error) {
        // Re-throw so UI can show error toast
        throw new Error(`Failed to extract markers: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    // Update metadata
    this.conversationGraph.metadata!.updatedAt = new Date().toISOString();
  }

  /**
   * Manually add or remove markers (for annotation UI)
   */
  addMarker(marker: MarkerOccurrence): void {
    this.conversationGraph.markers.push(marker);
  }

  removeMarker(markerId: string): void {
    this.conversationGraph.markers = this.conversationGraph.markers.filter(
      m => m.id !== markerId
    );
  }

  /**
   * Get the conversation graph
   */
  getConversationGraph(): ConversationGraph {
    return this.conversationGraph;
  }

  /**
   * Get marker frequency distribution
   */
  getMarkerFrequency(): Map<string, number> {
    const freq = new Map<string, number>();
    this.conversationGraph.markers.forEach(m => {
      freq.set(m.domainNodeId, (freq.get(m.domainNodeId) || 0) + 1);
    });
    return freq;
  }

  /**
   * Get role trajectory over time
   */
  getRoleTrajectory(): Array<{ utteranceIndex: number; role: string; confidence: number }> {
    const trajectory: Array<{ utteranceIndex: number; role: string; confidence: number }> = [];
    
    this.conversationGraph.utterances.forEach((utt, idx) => {
      if (utt.speaker === 'human') {
        const roleMarkers = this.conversationGraph.markers
          .filter(m => m.utteranceId === utt.id)
          .map(m => {
            const node = this.domainGraph.nodes.find(n => n.id === m.domainNodeId);
            return node?.type === 'Role' ? { role: node.label, confidence: m.confidence } : null;
          })
          .filter((r): r is { role: string; confidence: number } => r !== null);

        if (roleMarkers.length > 0) {
          // Take highest confidence role
          const primaryRole = roleMarkers.reduce((prev, curr) => 
            curr.confidence > prev.confidence ? curr : prev
          );
          trajectory.push({
            utteranceIndex: idx,
            role: primaryRole.role,
            confidence: primaryRole.confidence
          });
        }
      }
    });

    return trajectory;
  }

  /**
   * Get stance shifts (where stance changes)
   */
  getStanceShifts(): Array<{
    from: string;
    to: string;
    utteranceIndex: number;
  }> {
    const shifts: Array<{ from: string; to: string; utteranceIndex: number }> = [];
    let previousStance: string | null = null;

    this.conversationGraph.utterances.forEach((utt, idx) => {
      if (utt.speaker === 'human') {
        const stanceMarkers = this.conversationGraph.markers
          .filter(m => m.utteranceId === utt.id)
          .map(m => {
            const node = this.domainGraph.nodes.find(n => n.id === m.domainNodeId);
            return node?.type === 'Stance' ? node.label : null;
          })
          .filter((s): s is string => s !== null);

        if (stanceMarkers.length > 0) {
          const currentStance = stanceMarkers[0]; // Take first stance
          if (previousStance && currentStance !== previousStance) {
            shifts.push({
              from: previousStance,
              to: currentStance,
              utteranceIndex: idx
            });
          }
          previousStance = currentStance;
        }
      }
    });

    return shifts;
  }

  /**
   * Get move sequences (n-grams of social moves)
   */
  getMoveSequences(windowSize: number = 3): Array<{
    sequence: string[];
    frequency: number;
  }> {
    const sequences: string[] = [];

    // Extract move sequences from utterances
    for (let i = 0; i < this.conversationGraph.utterances.length - windowSize + 1; i++) {
      const window = this.conversationGraph.utterances.slice(i, i + windowSize);
      const moves: string[] = [];

      window.forEach(utt => {
        if (utt.speaker === 'human') {
          const moveMarkers = this.conversationGraph.markers
            .filter(m => m.utteranceId === utt.id)
            .map(m => {
              const node = this.domainGraph.nodes.find(n => n.id === m.domainNodeId);
              return node?.type === 'SocialMove' ? node.label : null;
            })
            .filter((m): m is string => m !== null);

          if (moveMarkers.length > 0) {
            moves.push(moveMarkers[0]); // Take first move
          }
        }
      });

      if (moves.length === windowSize) {
        sequences.push(moves.join(' → '));
      }
    }

    // Count frequencies
    const freqMap = new Map<string, number>();
    sequences.forEach(seq => {
      freqMap.set(seq, (freqMap.get(seq) || 0) + 1);
    });

    return Array.from(freqMap.entries())
      .map(([sequence, frequency]) => ({ sequence: sequence.split(' → '), frequency }))
      .sort((a, b) => b.frequency - a.frequency);
  }

  /**
   * Get pattern candidates based on co-occurrence
   */
  getPatternCandidates(): Array<{
    nodes: string[];
    coOccurrenceCount: number;
  }> {
    const coOccurrences = new Map<string, number>();

    // Group markers by utterance
    const markersByUtterance = new Map<string, MarkerOccurrence[]>();
    this.conversationGraph.markers.forEach(m => {
      if (!markersByUtterance.has(m.utteranceId)) {
        markersByUtterance.set(m.utteranceId, []);
      }
      markersByUtterance.get(m.utteranceId)!.push(m);
    });

    // Count co-occurrences
    markersByUtterance.forEach(markers => {
      for (let i = 0; i < markers.length; i++) {
        for (let j = i + 1; j < markers.length; j++) {
          const pair = [markers[i].domainNodeId, markers[j].domainNodeId].sort().join('+');
          coOccurrences.set(pair, (coOccurrences.get(pair) || 0) + 1);
        }
      }
    });

    return Array.from(coOccurrences.entries())
      .filter(([_, count]) => count >= 2) // Only patterns that occur at least twice
      .map(([pair, count]) => ({
        nodes: pair.split('+'),
        coOccurrenceCount: count
      }))
      .sort((a, b) => b.coOccurrenceCount - a.coOccurrenceCount);
  }

  /**
   * Get summary statistics
   */
  getSummaryStats() {
    const markerFreq = this.getMarkerFrequency();
    const roleTrajectory = this.getRoleTrajectory();
    const stanceShifts = this.getStanceShifts();
    const moveSequences = this.getMoveSequences();

    return {
      totalUtterances: this.conversationGraph.utterances.length,
      totalMarkers: this.conversationGraph.markers.length,
      uniqueMarkers: markerFreq.size,
      roleVolatility: roleTrajectory.length > 0 
        ? new Set(roleTrajectory.map(r => r.role)).size 
        : 0,
      stanceShiftCount: stanceShifts.length,
      topMoveSequences: moveSequences.slice(0, 5)
    };
  }
}

