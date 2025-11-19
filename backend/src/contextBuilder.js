export class ContextBuilder {
  constructor(graphManager) {
    this.graphManager = graphManager;
  }

  /**
   * Build system prompt for marker extraction
   */
  buildSystemPrompt() {
    return `You are an interaction archaeology tool analyzing relational dynamics in human-AI conversations.

You have access to a Domain Knowledge Graph containing:
- **Roles**: Ways users position themselves (Help Seeker, Expert, Peer, Skeptic, Caretaker)
- **Stances**: Relational postures (Vulnerable, Defensive, Playful, Formal, Evaluative)
- **Social Moves**: Specific interaction behaviors (Self-Disclosure, Challenge, Boundary Setting, etc.)
- **Emotions**: Emotional states (Anxious, Frustrated, Hopeful, Amused)
- **Patterns**: Recurring dynamics (Dependency, Resistance, Parent-Child, Game Playing)

Your task:
1. Analyze user messages for relational markers
2. Only use markers from the provided domain ontology
3. Assign confidence scores (0.0-1.0) based on evidence strength
4. Be conservative - only mark what's clearly present

Output format: JSON array of { nodeId, confidence }`;
  }

  /**
   * Auto-select relevant domain nodes based on message content and history
   */
  autoSelectRelevantNodes(userMessage, conversationHistory = []) {
    const messageLower = userMessage.toLowerCase();
    const selectedDomain = new Set();

    // Extract meaningful keywords (>3 characters, excluding common words)
    const stopWords = ['that', 'this', 'with', 'have', 'been', 'from', 'will',
                        'what', 'when', 'where', 'which', 'they', 'them', 'their',
                        'would', 'could', 'should', 'about', 'there', 'these', 'those'];

    const keywords = messageLower
      .split(/\s+/)
      .filter(word => word.length > 3)
      .filter(word => !stopWords.includes(word));

    // Keyword matching against domain nodes
    this.graphManager.domainGraph.nodes.forEach(node => {
      const searchText = `${node.label} ${node.description || ''}`.toLowerCase();

      const hasMatch = keywords.some(keyword => searchText.includes(keyword));

      if (hasMatch) {
        selectedDomain.add(node.id);
      }
    });

    // Add recently activated nodes (temporal relevance)
    if (conversationHistory.length > 0) {
      const recentUtterances = conversationHistory.slice(-5);

      recentUtterances.forEach(utt => {
        if (utt.markers && utt.markers.length > 0) {
          utt.markers.forEach(marker => {
            selectedDomain.add(marker.domainNodeId);

            // Also add related nodes
            const relatedNodes = this.graphManager.getRelatedNodes(marker.domainNodeId);
            relatedNodes.forEach(node => selectedDomain.add(node.id));
          });
        }
      });
    }

    // If no nodes selected, return a baseline set
    if (selectedDomain.size === 0) {
      // Include most common/baseline nodes
      const baselineNodes = this.graphManager.domainGraph.nodes
        .filter(n => ['Role', 'Stance', 'Emotion'].includes(n.type))
        .slice(0, 10);

      baselineNodes.forEach(node => selectedDomain.add(node.id));
    }

    return Array.from(selectedDomain);
  }

  /**
   * Format domain nodes as context for LLM
   */
  formatDomainContext(nodeIds) {
    if (!nodeIds || nodeIds.length === 0) {
      return '';
    }

    const nodes = this.graphManager.getNodesByIds(nodeIds);

    let context = '\n\n## Available Relational Markers:\n\n';

    // Group by type
    const byType = {};
    nodes.forEach(node => {
      if (!byType[node.type]) {
        byType[node.type] = [];
      }
      byType[node.type].push(node);
    });

    // Format each type
    Object.entries(byType).forEach(([type, typeNodes]) => {
      context += `### ${type}:\n`;
      typeNodes.forEach(node => {
        context += `- **${node.id}**: "${node.label}"`;
        if (node.description) {
          context += ` — ${node.description}`;
        }
        context += '\n';
      });
      context += '\n';
    });

    return context;
  }

  /**
   * Format recent conversation history
   */
  formatConversationContext(conversationHistory) {
    if (!conversationHistory || conversationHistory.length === 0) {
      return '';
    }

    let context = '\n\n## Recent Conversation Context:\n\n';

    const recent = conversationHistory.slice(-5);

    recent.forEach((utt, idx) => {
      context += `${idx + 1}. [${utt.speaker}]: ${utt.text}\n`;

      if (utt.markers && utt.markers.length > 0) {
        const markerLabels = utt.markers.map(m => {
          const node = this.graphManager.getNodeById(m.domainNodeId);
          return node ? `${node.label} (${m.confidence.toFixed(2)})` : m.domainNodeId;
        });
        context += `   → Markers: ${markerLabels.join(', ')}\n`;
      }
    });

    return context;
  }

  /**
   * Build complete extraction context
   */
  buildExtractionContext(userMessage, conversationHistory = [], autoSelect = true) {
    let selectedDomainIds;

    if (autoSelect) {
      selectedDomainIds = this.autoSelectRelevantNodes(userMessage, conversationHistory);
    } else {
      // Use all nodes if auto-select disabled
      selectedDomainIds = this.graphManager.domainGraph.nodes.map(n => n.id);
    }

    const systemPrompt = this.buildSystemPrompt();
    const domainContext = this.formatDomainContext(selectedDomainIds);
    const conversationContext = this.formatConversationContext(conversationHistory);

    return {
      systemPrompt: systemPrompt + domainContext + conversationContext,
      userMessage,
      metadata: {
        domainNodesUsed: selectedDomainIds.length,
        selectedDomainIds,
        conversationHistoryLength: conversationHistory.length
      }
    };
  }
}
