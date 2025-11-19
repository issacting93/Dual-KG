import express from 'express';

const router = express.Router();

export function createChatRoutes(contextBuilder, llmClient, graphManager) {
  /**
   * POST /api/chat/extract-markers
   * Extract markers from a user message
   */
  router.post('/extract-markers', async (req, res) => {
    try {
      const { message, conversationHistory = [], autoSelect = true } = req.body;

      if (!message || !message.trim()) {
        return res.status(400).json({ error: 'Message is required' });
      }

      console.log(`→ Extracting markers for message: "${message.substring(0, 50)}..."`);

      // Build context
      const context = contextBuilder.buildExtractionContext(
        message,
        conversationHistory,
        autoSelect
      );

      console.log(`  Auto-selected ${context.metadata.domainNodesUsed} domain nodes`);

      // Extract markers
      const markers = await llmClient.extractMarkers(
        context.systemPrompt,
        context.userMessage,
        graphManager.domainGraph
      );

      res.json({
        markers,
        metadata: context.metadata
      });
    } catch (error) {
      console.error('Error extracting markers:', error);
      res.status(500).json({ error: error.message });
    }
  });

  /**
   * POST /api/chat/extract-markers/stream
   * Stream marker extraction for real-time updates
   */
  router.post('/extract-markers/stream', async (req, res) => {
    try {
      const { message, conversationHistory = [], autoSelect = true } = req.body;

      // Set up Server-Sent Events
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      const context = contextBuilder.buildExtractionContext(
        message,
        conversationHistory,
        autoSelect
      );

      await llmClient.streamMarkerExtraction(
        context.systemPrompt,
        context.userMessage,
        graphManager.domainGraph,
        (chunk) => {
          res.write(`data: ${JSON.stringify(chunk)}\n\n`);
        }
      );

      res.write(`data: ${JSON.stringify({ type: 'done', metadata: context.metadata })}\n\n`);
      res.end();
    } catch (error) {
      console.error('Stream error:', error);
      res.write(`data: ${JSON.stringify({ type: 'error', error: error.message })}\n\n`);
      res.end();
    }
  });

  return router;
}
