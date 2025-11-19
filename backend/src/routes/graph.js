import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

export function createGraphRoutes(graphManager) {
  /**
   * GET /api/graph/domain
   * Get full domain knowledge graph
   */
  router.get('/domain', async (req, res) => {
    try {
      const graph = graphManager.domainGraph || await graphManager.loadDomainGraph();
      res.json(graph);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  /**
   * GET /api/graph/node/:nodeId
   * Get specific domain node
   */
  router.get('/node/:nodeId', async (req, res) => {
    try {
      const { nodeId } = req.params;
      const node = graphManager.getNodeById(nodeId);

      if (!node) {
        return res.status(404).json({ error: 'Node not found' });
      }

      res.json(node);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  /**
   * GET /api/graph/related/:nodeId
   * Get nodes related to a specific node
   */
  router.get('/related/:nodeId', async (req, res) => {
    try {
      const { nodeId } = req.params;
      const relatedNodes = graphManager.getRelatedNodes(nodeId);
      res.json(relatedNodes);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  /**
   * POST /api/graph/conversation
   * Save a conversation
   */
  router.post('/conversation', async (req, res) => {
    try {
      const conversation = req.body;

      if (!conversation.conversationId) {
        return res.status(400).json({ error: 'conversationId required' });
      }

      await graphManager.saveConversation(conversation);
      res.json({ success: true, conversationId: conversation.conversationId });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  /**
   * GET /api/graph/conversation/:conversationId
   * Load a saved conversation
   */
  router.get('/conversation/:conversationId', async (req, res) => {
    try {
      const { conversationId } = req.params;
      const conversation = await graphManager.loadConversationById(conversationId);

      if (!conversation) {
        return res.status(404).json({ error: 'Conversation not found' });
      }

      res.json(conversation);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  /**
   * POST /api/graph/conversation/:conversationId/process
   * Process (or re-process) a conversation to extract markers
   * Handles both single conversations and arrays (from batch files)
   */
  router.post('/conversation/:conversationId/process', async (req, res) => {
    try {
      const { conversationId } = req.params;
      const { forceReprocess = false, domainId = 'interaction' } = req.body;

      // Load the conversation
      const conversation = await graphManager.loadConversationById(conversationId);
      
      if (!conversation) {
        return res.status(404).json({ error: 'Conversation not found' });
      }

      // Handle array of conversations (from batch files)
      const conversationsToProcess = Array.isArray(conversation) ? conversation : [conversation];
      const processedConversations = [];

      // Get services for processing
      const { ContextBuilder } = await import('../contextBuilder.js');
      const { LLMClient } = await import('../llmClient.js');
      
      // Create a temporary GraphManager with the requested domain
      const { GraphManager } = await import('../graphManager.js');
      const domainGraphManager = new GraphManager();
      
      // Load the appropriate domain graph
      if (domainId === 'social-roles') {
        try {
          const socialRolesPath = path.join(__dirname, '../../data/socialRolesDomainKG.json');
          const domainGraphData = await readFile(socialRolesPath, 'utf-8');
          domainGraphManager.domainGraph = JSON.parse(domainGraphData);
          console.log(`✓ Loaded ${domainId} domain graph: ${domainGraphManager.domainGraph.nodes.length} nodes`);
        } catch (error) {
          console.warn(`Failed to load ${domainId} domain graph, using default:`, error.message);
          // Fall back to default domain graph
          await domainGraphManager.loadDomainGraph();
        }
      } else {
        // Default to interaction domain
        await domainGraphManager.loadDomainGraph();
      }
      
      const contextBuilder = new ContextBuilder(domainGraphManager);
      const llmClient = new LLMClient(process.env.OPENAI_API_KEY);

      // Import processConversation function
      const { processConversation } = await import('../loadCounselChat.js');

      for (const conv of conversationsToProcess) {
        // Check if already processed
        if (conv.markers && conv.markers.length > 0 && !forceReprocess) {
          processedConversations.push(conv);
          continue;
        }

        // Clear existing markers if reprocessing
        if (forceReprocess) {
          conv.markers = [];
        }

        // Process the conversation with the domain-specific graph manager
        const processed = await processConversation(
          conv,
          domainGraphManager,
          contextBuilder,
          llmClient
        );

        if (processed) {
          processedConversations.push(processed);
          // Save each processed conversation
          await graphManager.saveConversation(processed);
        }
      }

      const totalMarkers = processedConversations.reduce((sum, c) => sum + (c.markers?.length || 0), 0);

      // Return single conversation if only one, array if multiple
      const result = processedConversations.length === 1 
        ? {
            success: true,
            message: forceReprocess ? 'Conversation reprocessed' : 'Conversation processed',
            conversation: processedConversations[0],
            markersCount: totalMarkers
          }
        : {
            success: true,
            message: forceReprocess ? 'Conversations reprocessed' : 'Conversations processed',
            conversations: processedConversations,
            totalMarkers,
            conversationsProcessed: processedConversations.length
          };

      res.json(result);
    } catch (error) {
      console.error('Error processing conversation:', error);
      res.status(500).json({ error: error.message || 'Failed to process conversation' });
    }
  });

  /**
   * GET /api/graph/conversations
   * List all saved conversations
   */
  router.get('/conversations', async (req, res) => {
    try {
      const conversations = await graphManager.listConversations();
      
      // Safely map conversations, filtering out any invalid entries
      const safeConversations = conversations
        .filter(c => c && c.conversationId) // Filter out invalid entries
        .map(c => ({
          id: c.id || c.conversationId,
          conversationId: c.conversationId,
          title: c.title || 'Untitled Conversation',
          updatedAt: c.updatedAt || new Date().toISOString(),
          createdAt: c.createdAt || new Date().toISOString(),
          utteranceCount: c.utteranceCount || 0,
          markerCount: c.markerCount || 0,
          topic: c.topic || null,
          // Include full conversation for direct loading
          conversation: c.conversation || null
        }));
      
      res.json({
        success: true,
        count: safeConversations.length,
        conversations: safeConversations
      });
    } catch (error) {
      console.error('Error in /api/graph/conversations:', error);
      res.status(500).json({ 
        success: false,
        error: error.message || 'Failed to list conversations',
        conversations: [] // Return empty array on error
      });
    }
  });

  /**
   * GET /api/graph/role-matrix
   * Get the 5x5 role matrix data
   */
  router.get('/role-matrix', async (req, res) => {
    try {
      const roleMatrixPath = path.join(__dirname, '../../data/roleMatrix.json');
      
      if (!fs.existsSync(roleMatrixPath)) {
        return res.status(404).json({ error: 'Role matrix data not found' });
      }

      const roleMatrixData = JSON.parse(fs.readFileSync(roleMatrixPath, 'utf-8'));
      res.json(roleMatrixData);
    } catch (error) {
      console.error('Error loading role matrix:', error);
      res.status(500).json({ error: error.message || 'Failed to load role matrix data' });
    }
  });

  return router;
}
