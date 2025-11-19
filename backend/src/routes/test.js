/**
 * Test Routes - For loading and testing with Counsel Chat dataset
 */

import express from 'express';

const router = express.Router();

/**
 * GET /api/test/conversation/:questionID
 * Get a specific conversation by questionID with tags
 */
router.get('/conversation/:questionID', async (req, res) => {
  try {
    const { questionID } = req.params;
    const questionIDNum = parseInt(questionID, 10);

    if (isNaN(questionIDNum)) {
      return res.status(400).json({ error: 'Invalid questionID' });
    }

    const { loadCounselChatDataset } = await import('../loadCounselChat.js');
    const dataset = await loadCounselChatDataset();
    
    if (!dataset || !Array.isArray(dataset)) {
      return res.status(500).json({ error: 'Failed to load dataset' });
    }

    // Find conversation(s) with this questionID
    const conversations = dataset.filter(c => c.questionID === questionIDNum);
    
    if (conversations.length === 0) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    res.json({
      success: true,
      conversation: conversations[0], // Return first match
      count: conversations.length
    });
  } catch (error) {
    console.error('Error getting conversation:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/test/browse-dataset
 * Browse available conversations in dataset (supports multiple datasets)
 */
router.get('/browse-dataset', async (req, res) => {
  try {
    const { dataset = 'counsel-chat', topic, limit = 50, search } = req.query;
    
    // Route to appropriate dataset loader
    if (dataset === 'counsel-chat') {
      const { getAvailableConversations, getAvailableTopics } = await import('../loadCounselChat.js');
      
      const conversations = await getAvailableConversations({ 
        topic: topic || undefined,
        search: search || undefined,
        limit: parseInt(limit)
      });

      if (!conversations) {
        return res.status(500).json({ 
          error: 'Failed to load dataset. Make sure @huggingface/datasets is installed. Run: cd backend && npm install' 
        });
      }

      const topics = await getAvailableTopics();

      res.json({
        success: true,
        dataset: 'counsel-chat',
        count: conversations ? conversations.length : 0,
        conversations: conversations || [],
        availableTopics: topics || [],
        filters: { topic, limit }
      });
    } else if (dataset === 'sharegpt') {
      try {
        const { getAvailableConversations } = await import('../loadShareGPT.js');
        
        const conversations = await getAvailableConversations({ 
          search: search || undefined,
          limit: parseInt(limit)
        });

        // getAvailableConversations returns [] on error, so check if we got any
        if (conversations.length === 0) {
          // Check if it's because dataset file doesn't exist
          const { existsSync } = await import('fs');
          const { join } = await import('path');
          const { fileURLToPath } = await import('url');
          const { dirname } = await import('path');
          const __filename = fileURLToPath(import.meta.url);
          const __dirname = dirname(__filename);
          const localPath = join(__dirname, '../data/sharegpt_dataset.json');
          
          if (!existsSync(localPath)) {
            return res.status(503).json({
              success: false,
              error: 'ShareGPT dataset not available',
              hint: 'No local dataset file found and Hugging Face API returned an error. ' +
                    'Please download the dataset and save it as: backend/data/sharegpt_dataset.json',
              conversations: []
            });
          }
        }

        res.json({
          success: true,
          dataset: 'sharegpt',
          count: conversations.length,
          conversations: conversations,
          availableTopics: [], // ShareGPT doesn't have topics
          filters: { limit }
        });
      } catch (error) {
        console.error('Error loading ShareGPT:', error);
        res.status(500).json({
          success: false,
          error: error.message || 'Failed to load ShareGPT dataset',
          hint: 'Check backend logs for details. To use offline, add: backend/data/sharegpt_dataset.json',
          conversations: []
        });
      }
    } else {
      // Other datasets coming soon
      res.status(501).json({ 
        success: false,
        error: `Dataset '${dataset}' not yet implemented`,
        availableDatasets: ['counsel-chat', 'sharegpt']
      });
    }
  } catch (error) {
    console.error('Error browsing dataset:', error);
    res.status(500).json({ 
      error: error.message || 'Failed to browse conversations',
      hint: 'Make sure @huggingface/datasets is installed: cd backend && npm install'
    });
  }
});

/**
 * GET /api/test/browse-counsel-chat (legacy - redirects to browse-dataset)
 * Browse available conversations in dataset
 */
router.get('/browse-counsel-chat', async (req, res) => {
  // Redirect to new endpoint by calling it directly
  req.query.dataset = 'counsel-chat';
  const { dataset = 'counsel-chat', topic, limit = 50, search } = req.query;
  
  try {
    const { getAvailableConversations, getAvailableTopics } = await import('../loadCounselChat.js');
    
    const conversations = await getAvailableConversations({ 
      topic: topic || undefined,
      search: search || undefined,
      limit: parseInt(limit)
    });

    if (!conversations) {
      return res.status(500).json({ 
        error: 'Failed to load dataset. Make sure @huggingface/datasets is installed. Run: cd backend && npm install' 
      });
    }

    const topics = await getAvailableTopics();

    res.json({
      success: true,
      dataset: 'counsel-chat',
      count: conversations ? conversations.length : 0,
      conversations: conversations || [],
      availableTopics: topics || [],
      filters: { topic, limit }
    });
  } catch (error) {
    console.error('Error browsing Counsel Chat:', error);
    res.status(500).json({ 
      error: error.message || 'Failed to browse conversations',
      hint: 'Make sure @huggingface/datasets is installed: cd backend && npm install'
    });
  }
});

/**
 * GET /api/test/topics
 * Get available topics
 */
router.get('/topics', async (req, res) => {
  try {
    const { getAvailableTopics } = await import('../loadCounselChat.js');
    const topics = await getAvailableTopics();

    if (!topics) {
      return res.status(500).json({ 
        error: 'Failed to load dataset. Make sure @huggingface/datasets is installed. Run: cd backend && npm install' 
      });
    }

    res.json({
      success: true,
      topics: topics || [],
      count: topics ? topics.length : 0
    });
  } catch (error) {
    console.error('Error getting topics:', error);
    res.status(500).json({ 
      error: error.message || 'Failed to get topics',
      hint: 'Make sure @huggingface/datasets is installed: cd backend && npm install'
    });
  }
});

/**
 * POST /api/test/load-dataset
 * Load and process conversations from selected dataset
 */
router.post('/load-dataset', async (req, res) => {
  try {
    const { 
      dataset = 'counsel-chat',
      sampleSize = 10, 
      topic, 
      questionIDs 
    } = req.body;

    if (sampleSize > 50 && !questionIDs) {
      return res.status(400).json({ 
        error: 'Sample size too large. Maximum 50 conversations (or use questionIDs for specific selection).' 
      });
    }

    if (questionIDs && questionIDs.length > 20) {
      return res.status(400).json({ 
        error: 'Too many questionIDs. Maximum 20 conversations.' 
      });
    }

    // Route to appropriate dataset loader
    if (dataset === 'counsel-chat') {
      console.log(`\n🧪 Loading conversations from Counsel Chat...\n`);
      if (questionIDs) {
        console.log(`   Selected questionIDs: ${questionIDs.join(', ')}`);
      } else if (topic) {
        console.log(`   Filtering by topic: ${topic}`);
      }

      const { loadAndProcessCounselChat } = await import('../loadCounselChat.js');
      const conversations = await loadAndProcessCounselChat(sampleSize, { topic, questionIDs });

      if (!conversations) {
        return res.status(500).json({ 
          error: 'Failed to load dataset. Make sure @huggingface/datasets is installed. Run: cd backend && npm install' 
        });
      }

      res.json({
        success: true,
        dataset: 'counsel-chat',
        count: conversations.length,
        conversations: conversations.map(c => ({
          id: c.conversationId,
          questionID: c.metadata.questionID,
          title: c.metadata.title,
          topic: c.metadata.topic,
          markers: c.markers.length,
          markersList: c.markers.map(m => ({
            nodeId: m.domainNodeId,
            confidence: m.confidence
          }))
        }))
      });
    } else if (dataset === 'sharegpt') {
      console.log(`\n🧪 Loading conversations from ShareGPT...\n`);
      // ShareGPT uses 'ids' parameter, but we accept questionIDs for consistency
      const ids = questionIDs || req.body.ids;
      if (ids) {
        console.log(`   Selected IDs: ${ids.join(', ')}`);
      }

      const { loadAndProcessShareGPT } = await import('../loadShareGPT.js');
      const conversations = await loadAndProcessShareGPT(sampleSize, { ids });

      if (!conversations) {
        return res.status(500).json({ 
          error: 'Failed to load ShareGPT dataset. Make sure you have internet connection.' 
        });
      }

      res.json({
        success: true,
        dataset: 'sharegpt',
        count: conversations.length,
        conversations: conversations.map(c => ({
          id: c.conversationId,
          title: c.metadata.title,
          source: c.metadata.source,
          markers: c.markers.length,
          markersList: c.markers.map(m => ({
            nodeId: m.domainNodeId,
            confidence: m.confidence
          }))
        }))
      });
    } else {
      // Other datasets coming soon
      res.status(501).json({ 
        success: false,
        error: `Dataset '${dataset}' not yet implemented`,
        availableDatasets: ['counsel-chat', 'sharegpt']
      });
    }
  } catch (error) {
    console.error('Error loading dataset:', error);
    res.status(500).json({ 
      error: error.message || 'Failed to process conversations',
      hint: 'Make sure @huggingface/datasets is installed: cd backend && npm install'
    });
  }
});

/**
 * POST /api/test/load-counsel-chat (legacy - redirects to load-dataset)
 * Load and process Counsel Chat dataset
 */
router.post('/load-counsel-chat', async (req, res) => {
  // Redirect to new endpoint by calling it directly
  const { 
    sampleSize = 10, 
    topic, 
    questionIDs 
  } = req.body;

  if (sampleSize > 50 && !questionIDs) {
    return res.status(400).json({ 
      error: 'Sample size too large. Maximum 50 conversations (or use questionIDs for specific selection).' 
    });
  }

  if (questionIDs && questionIDs.length > 20) {
    return res.status(400).json({ 
      error: 'Too many questionIDs. Maximum 20 conversations.' 
    });
  }

  try {
    console.log(`\n🧪 Loading conversations from Counsel Chat...\n`);
    if (questionIDs) {
      console.log(`   Selected questionIDs: ${questionIDs.join(', ')}`);
    } else if (topic) {
      console.log(`   Filtering by topic: ${topic}`);
    }

    const { loadAndProcessCounselChat } = await import('../loadCounselChat.js');
    const conversations = await loadAndProcessCounselChat(sampleSize, { topic, questionIDs });

    if (!conversations) {
      return res.status(500).json({ 
        error: 'Failed to load dataset. Make sure @huggingface/datasets is installed. Run: cd backend && npm install' 
      });
    }

    res.json({
      success: true,
      dataset: 'counsel-chat',
      count: conversations.length,
      conversations: conversations.map(c => ({
        id: c.conversationId,
        questionID: c.metadata.questionID,
        title: c.metadata.title,
        topic: c.metadata.topic,
        markers: c.markers.length,
        markersList: c.markers.map(m => ({
          nodeId: m.domainNodeId,
          confidence: m.confidence
        }))
      }))
    });
  } catch (error) {
    console.error('Error loading Counsel Chat:', error);
    res.status(500).json({ 
      error: error.message || 'Failed to process conversations',
      hint: 'Make sure @huggingface/datasets is installed: cd backend && npm install'
    });
  }
});

export default router;
