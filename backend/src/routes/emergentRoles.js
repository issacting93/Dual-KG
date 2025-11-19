/**
 * API Routes for Emergent Role Discovery
 */

import express from 'express';

const router = express.Router();

/**
 * POST /api/emergent-roles/discover
 * Discover emergent roles from conversations
 */
router.post('/discover', async (req, res) => {
  try {
    const { 
      conversationIds, 
      method = 'co_occurrence',
      minSupport = 5,
      similarityThreshold = 0.7,
      minConfidence = 0.6
    } = req.body;

    if (!conversationIds || !Array.isArray(conversationIds) || conversationIds.length === 0) {
      return res.status(400).json({
        error: 'conversationIds array is required'
      });
    }

    // Import services
    const { GraphManager } = await import('../graphManager.js');
    const { EmergentRoleDiscovery } = await import('../services/emergentRoleDiscovery.js');

    const graphManager = new GraphManager();
    await graphManager.initialize();

    // Load conversations
    const conversations = [];
    for (const convId of conversationIds) {
      const conv = await graphManager.loadConversationById(convId);
      if (conv && conv.markers && conv.markers.length > 0) {
        conversations.push(conv);
      }
    }

    if (conversations.length < minSupport) {
      return res.status(400).json({
        error: `Not enough conversations with markers. Need at least ${minSupport}, got ${conversations.length}`,
        conversationsFound: conversations.length
      });
    }

    // Discover roles
    const discovery = new EmergentRoleDiscovery(graphManager);
    const result = await discovery.discoverRoles(conversations, {
      method,
      minSupport,
      similarityThreshold,
      minConfidence
    });

    res.json({
      success: true,
      ...result,
      stats: {
        conversationsAnalyzed: conversations.length,
        rolesDiscovered: result.roles.length,
        relationshipsFound: result.relationships.length
      }
    });
  } catch (error) {
    console.error('Error discovering emergent roles:', error);
    res.status(500).json({
      error: error.message || 'Failed to discover emergent roles'
    });
  }
});

/**
 * POST /api/emergent-roles/discover-all
 * Discover roles from all available conversations
 */
router.post('/discover-all', async (req, res) => {
  try {
    const {
      method = 'co_occurrence',
      minSupport = 5,
      similarityThreshold = 0.7,
      minConfidence = 0.6
    } = req.body;

    // Import services
    const { GraphManager } = await import('../graphManager.js');
    const { EmergentRoleDiscovery } = await import('../services/emergentRoleDiscovery.js');

    const graphManager = new GraphManager();
    await graphManager.initialize();

    // Get all conversations
    const allConversations = await graphManager.getAllConversations();
    const conversations = allConversations.filter(
      conv => conv.markers && conv.markers.length > 0
    );

    if (conversations.length < minSupport) {
      return res.status(400).json({
        error: `Not enough conversations with markers. Need at least ${minSupport}, got ${conversations.length}`,
        conversationsFound: conversations.length
      });
    }

    // Discover roles
    const discovery = new EmergentRoleDiscovery(graphManager);
    const result = await discovery.discoverRoles(conversations, {
      method,
      minSupport,
      similarityThreshold,
      minConfidence
    });

    res.json({
      success: true,
      ...result,
      stats: {
        conversationsAnalyzed: conversations.length,
        rolesDiscovered: result.roles.length,
        relationshipsFound: result.relationships.length
      }
    });
  } catch (error) {
    console.error('Error discovering emergent roles:', error);
    res.status(500).json({
      error: error.message || 'Failed to discover emergent roles'
    });
  }
});

/**
 * GET /api/emergent-roles/compare/:predefinedRoleId
 * Compare a predefined role with emergent roles
 */
router.get('/compare/:predefinedRoleId', async (req, res) => {
  try {
    const { predefinedRoleId } = req.params;
    const { emergentRoleIds } = req.query;

    // Import services
    const { GraphManager } = await import('../graphManager.js');
    const { EmergentRoleDiscovery } = await import('../services/emergentRoleDiscovery.js');

    const graphManager = new GraphManager();
    await graphManager.initialize();

    // Get predefined role
    const domainGraph = graphManager.domainGraph;
    const predefinedRole = domainGraph.nodes.find(n => n.id === predefinedRoleId);

    if (!predefinedRole || predefinedRole.dimension !== 'Role') {
      return res.status(404).json({
        error: 'Predefined role not found'
      });
    }

    // If emergent roles provided, compare with those
    // Otherwise, would need to discover first
    if (!emergentRoleIds) {
      return res.status(400).json({
        error: 'emergentRoleIds query parameter required'
      });
    }

    // This would require loading discovered roles
    // For now, return structure
    res.json({
      success: true,
      predefined: {
        id: predefinedRole.id,
        label: predefinedRole.label,
        dimension: predefinedRole.dimension
      },
      message: 'Comparison feature coming soon'
    });
  } catch (error) {
    console.error('Error comparing roles:', error);
    res.status(500).json({
      error: error.message || 'Failed to compare roles'
    });
  }
});

export default router;

