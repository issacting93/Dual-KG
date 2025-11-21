/**
 * Role Emergence API Routes
 * Provides endpoints for analyzing emergent social roles in human-AI interactions
 */

import express from 'express';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { analyzeRoleEmergence } from '../services/roleEmergenceAnalysis.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

/**
 * GET /api/role-emergence/roles
 * Get role emergence data for all roles
 * Query params:
 *   - conversationId: Optional, filter by specific conversation
 *   - userId: Optional, filter by user
 */
router.get('/roles', async (req, res) => {
  try {
    const { conversationId, userId } = req.query;
    
    // Get conversation data
    const conversations = await loadConversations(conversationId, userId);
    
    // Analyze role emergence
    const roleData = await analyzeRoleEmergence(conversations);
    
    res.json(roleData);
  } catch (error) {
    console.error('Error analyzing role emergence:', error);
    res.status(500).json({ error: error.message || 'Failed to analyze role emergence' });
  }
});

/**
 * GET /api/role-emergence/tension/:roleId
 * Get tension metrics for a specific role
 */
router.get('/tension/:roleId', async (req, res) => {
  try {
    const { roleId } = req.params;
    const { conversationId, userId } = req.query;
    
    const conversations = await loadConversations(conversationId, userId);
    const tensionMetrics = await analyzeTensionMetrics(roleId, conversations);
    
    res.json(tensionMetrics);
  } catch (error) {
    console.error('Error calculating tension metrics:', error);
    res.status(500).json({ error: error.message || 'Failed to calculate tension metrics' });
  }
});

/**
 * GET /api/role-emergence/karbandi-mapping
 * Get karbandi ring/segment mapping structure
 */
router.get('/karbandi-mapping', async (req, res) => {
  try {
    const { conversationId, userId } = req.query;
    
    const conversations = await loadConversations(conversationId, userId);
    const mapping = await generateKarbandiMapping(conversations);
    
    res.json(mapping);
  } catch (error) {
    console.error('Error generating karbandi mapping:', error);
    res.status(500).json({ error: error.message || 'Failed to generate karbandi mapping' });
  }
});

/**
 * GET /api/role-emergence/comparative
 * Get comparative analysis (Human-Human vs. Human-AI)
 */
router.get('/comparative', async (req, res) => {
  try {
    const { conversationId, userId } = req.query;
    
    const conversations = await loadConversations(conversationId, userId);
    const comparison = await generateComparativeAnalysis(conversations);
    
    res.json(comparison);
  } catch (error) {
    console.error('Error generating comparative analysis:', error);
    res.status(500).json({ error: error.message || 'Failed to generate comparative analysis' });
  }
});

/**
 * GET /api/role-emergence/trajectories/:userId
 * Get role trajectory data over time for a user
 */
router.get('/trajectories/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const conversations = await loadConversations(null, userId);
    
    // Sort by timestamp
    conversations.sort((a, b) => 
      new Date(a.metadata?.createdAt || 0) - new Date(b.metadata?.createdAt || 0)
    );
    
    const trajectories = await generateTrajectories(conversations);
    
    res.json(trajectories);
  } catch (error) {
    console.error('Error generating trajectories:', error);
    res.status(500).json({ error: error.message || 'Failed to generate trajectories' });
  }
});

/**
 * Helper: Load conversations from file system
 */
async function loadConversations(conversationId, userId) {
  const conversationsDir = path.join(__dirname, '../../data/conversations');
  
  try {
    const files = await fs.readdir(conversationsDir);
    const jsonFiles = files.filter(f => f.endsWith('.json'));
    
    const conversations = [];
    
    for (const file of jsonFiles) {
      try {
        const filePath = path.join(conversationsDir, file);
        const content = await fs.readFile(filePath, 'utf8');
        const parsed = JSON.parse(content);
        
        // Handle both single conversation and array of conversations
        const fileConversations = Array.isArray(parsed) ? parsed : [parsed];
        
        for (const conversation of fileConversations) {
          // Filter if needed
          if (conversationId && conversation.conversationId !== conversationId) continue;
          if (userId && conversation.metadata?.userId !== userId) continue;
          
          conversations.push(conversation);
        }
      } catch (err) {
        console.warn(`Failed to load conversation file ${file}:`, err.message);
      }
    }
    
    return conversations;
  } catch (error) {
    // If conversations directory doesn't exist, return empty array
    if (error.code === 'ENOENT') {
      return [];
    }
    throw error;
  }
}

/**
 * Helper: Analyze tension metrics for a role
 */
async function analyzeTensionMetrics(roleId, conversations) {
  // Import the analysis service
  const { calculateTensionMetrics } = await import('../services/roleEmergenceAnalysis.js');
  return calculateTensionMetrics(roleId, conversations);
}

/**
 * Helper: Generate karbandi mapping
 */
async function generateKarbandiMapping(conversations) {
  const { generateKarbandiMapping } = await import('../services/roleEmergenceAnalysis.js');
  return generateKarbandiMapping(conversations);
}

/**
 * Helper: Generate comparative analysis
 */
async function generateComparativeAnalysis(conversations) {
  const { generateComparativeAnalysis } = await import('../services/roleEmergenceAnalysis.js');
  return generateComparativeAnalysis(conversations);
}

/**
 * Helper: Generate trajectories
 */
async function generateTrajectories(conversations) {
  const { generateTrajectories } = await import('../services/roleEmergenceAnalysis.js');
  return generateTrajectories(conversations);
}

export default router;

