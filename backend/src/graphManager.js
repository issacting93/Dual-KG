import { readFile, writeFile } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class GraphManager {
  constructor() {
    this.domainGraphPath = path.join(__dirname, '../data/domainKG-v2.json');
    this.conversationsPath = path.join(__dirname, '../data/conversations');
    this.domainGraph = null;
  }

  /**
   * Load domain knowledge graph
   */
  async loadDomainGraph() {
    try {
      const data = await readFile(this.domainGraphPath, 'utf-8');
      this.domainGraph = JSON.parse(data);
      console.log(`✓ Loaded domain graph: ${this.domainGraph.nodes.length} nodes, ${this.domainGraph.edges.length} edges`);
      return this.domainGraph;
    } catch (error) {
      console.error('Error loading domain graph:', error);
      throw new Error('Failed to load domain graph');
    }
  }

  /**
   * Get node by ID
   */
  getNodeById(nodeId) {
    if (!this.domainGraph) {
      throw new Error('Domain graph not loaded');
    }
    return this.domainGraph.nodes.find(node => node.id === nodeId);
  }

  /**
   * Get multiple nodes by IDs
   */
  getNodesByIds(nodeIds) {
    if (!this.domainGraph) {
      throw new Error('Domain graph not loaded');
    }
    return this.domainGraph.nodes.filter(node => nodeIds.includes(node.id));
  }

  /**
   * Get related nodes (connected via edges)
   */
  getRelatedNodes(nodeId) {
    if (!this.domainGraph) {
      throw new Error('Domain graph not loaded');
    }

    const relatedIds = new Set();

    // Find edges where this node is source or target
    this.domainGraph.edges.forEach(edge => {
      if (edge.from === nodeId) {
        relatedIds.add(edge.to);
      }
      if (edge.to === nodeId) {
        relatedIds.add(edge.from);
      }
    });

    return Array.from(relatedIds).map(id => this.getNodeById(id)).filter(n => n);
  }

  /**
   * Save conversation to disk
   */
  async saveConversation(conversation) {
    try {
      const filename = `${conversation.conversationId}.json`;
      const filepath = path.join(this.conversationsPath, filename);

      await writeFile(
        filepath,
        JSON.stringify(conversation, null, 2),
        'utf-8'
      );

      console.log(`✓ Saved conversation: ${conversation.conversationId}`);
      return true;
    } catch (error) {
      console.error('Error saving conversation:', error);
      throw new Error('Failed to save conversation');
    }
  }

  /**
   * Load conversation from disk
   */
  async loadConversation(conversationId) {
    try {
      const filename = `${conversationId}.json`;
      const filepath = path.join(this.conversationsPath, filename);

      if (!existsSync(filepath)) {
        return null;
      }

      const data = await readFile(filepath, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      console.error('Error loading conversation:', error);
      return null;
    }
  }

  /**
   * List all saved conversations
   */
  async listConversations() {
    try {
      const { readdir, stat } = await import('fs/promises');
      
      if (!existsSync(this.conversationsPath)) {
        return [];
      }

      const files = await readdir(this.conversationsPath);
      const conversations = [];

      for (const file of files) {
        if (file.endsWith('.json') && file !== '.gitkeep') {
          try {
            const filepath = path.join(this.conversationsPath, file);
            const stats = await stat(filepath);
            const data = await readFile(filepath, 'utf-8');
            const conversation = JSON.parse(data);
            
            // Handle both single conversation and array of conversations
            const conversationsToAdd = Array.isArray(conversation) ? conversation : [conversation];
            
            conversationsToAdd.forEach((conv, convIndex) => {
              const baseId = conv.conversationId || file.replace('.json', '');
              // Create unique ID that includes file timestamp to distinguish different processing sessions
              const uniqueId = `${baseId}-${file}-${convIndex}-${stats.mtime.getTime()}`;
              conversations.push({
                id: uniqueId,
                conversationId: baseId, // Keep original for loading, but use unique id for display
                title: conv.metadata?.title || conv.metadata?.questionTitle || `Conversation ${baseId}`,
                filename: file,
                updatedAt: stats.mtime.toISOString(),
                createdAt: conv.metadata?.createdAt || stats.birthtime.toISOString(),
                utteranceCount: conv.utterances?.length || 0,
                markerCount: conv.markers?.length || 0,
                topic: conv.metadata?.topic,
                // Store full conversation for loading
                conversation: conv
              });
            });
          } catch (error) {
            console.warn(`Error reading conversation file ${file}:`, error.message);
          }
        }
      }

      // Sort by updatedAt (most recent first)
      conversations.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

      return conversations;
    } catch (error) {
      console.error('Error listing conversations:', error);
      return [];
    }
  }

  /**
   * Load conversation by ID or filename
   * Handles both conversationId and unique IDs from the frontend
   */
  async loadConversationById(conversationIdOrUniqueId) {
    try {
      // First try direct filename (if it's a simple conversationId)
      const directPath = path.join(this.conversationsPath, `${conversationIdOrUniqueId}.json`);
      if (existsSync(directPath)) {
        const data = await readFile(directPath, 'utf-8');
        const parsed = JSON.parse(data);
        // Handle both single conversation and array
        if (Array.isArray(parsed)) {
          const exact = parsed.find(c => c.conversationId === conversationIdOrUniqueId);
          if (exact) return exact;
          return parsed[0];
        }
        return parsed;
      }

      // Otherwise, list all and find by unique id or conversationId
      const conversations = await this.listConversations();
      
      // Try to find by unique id first (exact match)
      let found = conversations.find(c => c.id === conversationIdOrUniqueId);
      
      // If not found, try by conversationId
      if (!found) {
        found = conversations.find(c => c.conversationId === conversationIdOrUniqueId);
      }
      
      // If still not found, try to extract conversationId from unique ID format
      // Handles IDs like "backend-counselchat_q0-2-2025-11-17T21:30:45.016Z"
      if (!found && conversationIdOrUniqueId.includes('-')) {
        // Extract the base conversationId (e.g., "counselchat_q0" from "backend-counselchat_q0-2-...")
        const parts = conversationIdOrUniqueId.split('-');
        for (const part of parts) {
          if (part.startsWith('counselchat_')) {
            found = conversations.find(c => c.conversationId === part);
            if (found) break;
          }
        }
        
        // If still not found, try matching by filename pattern
        if (!found) {
          // Look for conversations that match the pattern
          found = conversations.find(c => {
            // Match if the unique ID contains parts of the conversationId
            return c.id.includes(conversationIdOrUniqueId) || 
                   conversationIdOrUniqueId.includes(c.conversationId);
          });
        }
      }
      
      if (found && found.conversation) {
        return found.conversation;
      }

      return null;
    } catch (error) {
      console.error('Error loading conversation by ID:', error);
      return null;
    }
  }

  /**
   * Initialize - load domain graph on startup
   */
  async initialize() {
    await this.loadDomainGraph();
  }
}
