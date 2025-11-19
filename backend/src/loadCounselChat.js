/**
 * Load Counsel Chat Dataset from Hugging Face
 * Dataset: https://huggingface.co/datasets/nbertagnolli/counsel-chat
 */

import { GraphManager } from './graphManager.js';
import { ContextBuilder } from './contextBuilder.js';
import { LLMClient } from './llmClient.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Load dataset from local file or Hugging Face API
 * Prefers local file if available, falls back to API
 */
async function loadCounselChatDataset() {
  try {
    // First, try to load from local file
    const localDatasetPath = path.join(__dirname, '../data/counselchat_dataset.json');
    if (fs.existsSync(localDatasetPath)) {
      console.log('📂 Loading Counsel Chat dataset from local file...');
      const data = fs.readFileSync(localDatasetPath, 'utf-8');
      const dataset = JSON.parse(data);
      console.log(`✓ Loaded ${dataset.length} conversations from local file`);
      return dataset;
    }
    
    // Fall back to API if local file doesn't exist
    console.log('📥 Loading Counsel Chat dataset from Hugging Face API...');
    console.log('   (Tip: Run "node scripts/preloadDataset.js" to cache locally)');
    
    // Use Hugging Face datasets-server API
    // API endpoint: https://datasets-server.huggingface.co/
    const response = await fetch(
      'https://datasets-server.huggingface.co/rows?dataset=nbertagnolli%2Fcounsel-chat&config=default&split=train&offset=0&length=100'
    );
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    
    if (!data.rows || !Array.isArray(data.rows)) {
      throw new Error('Unexpected API response format');
    }
    
    // Convert API response to array format
    const dataset = data.rows.map(row => row.row);
    
    console.log(`✓ Loaded ${dataset.length} conversations from API`);
    
    // If we got 100 rows, there might be more - note this
    if (data.rows.length === 100) {
      console.log('   Note: Showing first 100 conversations. Full dataset has ~2,780 conversations.');
      console.log('   Run "node scripts/preloadDataset.js" to download the full dataset locally.');
    }
    
    return dataset;
  } catch (error) {
    console.error('Error loading dataset:', error.message);
    console.error('   Make sure you have internet connection');
    throw error;
  }
}

/**
 * Get available conversations with metadata (for browsing/selection)
 */
export async function getAvailableConversations(filters = {}) {
  try {
    const dataset = await loadCounselChatDataset();
    if (!dataset || !Array.isArray(dataset)) return null;

    const { topic, questionID, limit = 100, search } = filters;
    
    let conversations = [];
    
    // Dataset is already an array from the API
    for (let i = 0; i < Math.min(dataset.length, limit * 2); i++) { // Search more to filter
      const row = dataset[i];
      if (!row) continue;
      
      // Apply filters
      if (topic && row.topic !== topic) continue;
      if (questionID !== undefined && row.questionID !== questionID) continue;
      
      // Apply search filter
      if (search) {
        const searchLower = search.toLowerCase();
        const matchesTitle = row.questionTitle?.toLowerCase().includes(searchLower);
        const matchesText = row.questionText?.toLowerCase().includes(searchLower);
        if (!matchesTitle && !matchesText) continue;
      }
      
      conversations.push({
        questionID: row.questionID,
        title: row.questionTitle,
        topic: row.topic,
        questionText: row.questionText || '',
        answerText: row.answerText || '',
        views: row.views || 0,
        upvotes: row.upvotes || 0,
        domainTags: row.domainTags || [],
        tags: row.tags || []
      });
    }

    // Group by questionID to get unique questions
    const uniqueQuestions = new Map();
    conversations.forEach(c => {
      if (!uniqueQuestions.has(c.questionID)) {
        uniqueQuestions.set(c.questionID, c);
      }
    });

    return Array.from(uniqueQuestions.values());
  } catch (error) {
    console.error('Error in getAvailableConversations:', error);
    return null;
  }
}

/**
 * Get unique topics from dataset
 */
export async function getAvailableTopics() {
  try {
    const dataset = await loadCounselChatDataset();
    if (!dataset || !Array.isArray(dataset)) {
      // Return common topics as fallback
      return ['depression', 'anxiety', 'relationships', 'addiction', 'trauma', 'grief', 'family', 'work'];
    }

    const topics = new Set();
    
    // Dataset is already an array
    for (let i = 0; i < Math.min(dataset.length, 1000); i++) {
      const row = dataset[i];
      if (row && row.topic) {
        topics.add(row.topic);
      }
    }

    const topicArray = Array.from(topics).sort();
    
    // If we got topics, return them; otherwise fallback
    if (topicArray.length > 0) {
      return topicArray;
    }
    
    return ['depression', 'anxiety', 'relationships', 'addiction', 'trauma', 'grief', 'family', 'work'];
  } catch (error) {
    console.error('Error in getAvailableTopics:', error);
    // Return common topics as fallback
    return ['depression', 'anxiety', 'relationships', 'addiction', 'trauma', 'grief', 'family', 'work'];
  }
}

/**
 * Convert dataset to conversation format for Dual-KG
 */
function convertToConversationFormat(datasetRow, conversationId) {
  return {
    conversationId: `counselchat_${conversationId}`,
    userId: `user_${datasetRow.questionID}`,
    utterances: [
      {
        id: `utt_${conversationId}_0`,
        conversationId: `counselchat_${conversationId}`,
        timestamp: new Date().toISOString(),
        text: datasetRow.questionText,
        speaker: 'human'
      },
      {
        id: `utt_${conversationId}_1`,
        conversationId: `counselchat_${conversationId}`,
        timestamp: new Date().toISOString(),
        text: datasetRow.answerText,
        speaker: 'ai' // Therapist response
      }
    ],
    markers: [],
    metadata: {
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      title: datasetRow.questionTitle,
      topic: datasetRow.topic,
      source: 'counsel-chat',
      questionID: datasetRow.questionID
    }
  };
}

/**
 * Process a single conversation through Dual-KG
 */
async function processConversation(conversation, graphManager, contextBuilder, llmClient) {
  const userMessage = conversation.utterances.find(u => u.speaker === 'human')?.text;
  if (!userMessage) return null;

  try {
    // Build context
    const context = contextBuilder.buildExtractionContext(
      userMessage,
      [],
      true // auto-select
    );

    // Extract markers
    const markers = await llmClient.extractMarkers(
      context.systemPrompt,
      context.userMessage,
      graphManager.domainGraph
    );

    // Add markers to conversation
    const userUtterance = conversation.utterances[0];
    markers.forEach((marker, i) => {
      conversation.markers.push({
        id: `marker_${Date.now()}_${i}`,
        utteranceId: userUtterance.id,
        domainNodeId: marker.nodeId,
        confidence: marker.confidence,
        extractedAt: new Date().toISOString(),
        manuallyVerified: false
      });
    });

    return conversation;
  } catch (error) {
    console.error(`Error processing conversation ${conversation.conversationId}:`, error.message);
    return null;
  }
}

/**
 * Load specific conversations by questionID
 */
export async function loadSpecificConversations(questionIDs, graphManager, contextBuilder, llmClient) {
  const dataset = await loadCounselChatDataset();
  if (!dataset) return null;

  console.log(`\n📊 Loading ${questionIDs.length} specific conversations...\n`);

  const processedConversations = [];
  const questionIDSet = new Set(questionIDs);

  // Dataset is already an array from API
  if (!Array.isArray(dataset)) {
    console.error('Dataset is not an array');
    return [];
  }
  
  for (let i = 0; i < dataset.length; i++) {
    const row = dataset[i];
    if (!row || !questionIDSet.has(row.questionID)) continue;

    // Make conversationId unique by including timestamp to avoid duplicates
    const uniqueId = `q${row.questionID}_${Date.now()}_${i}`;
    const conversation = convertToConversationFormat(row, uniqueId);
    
    console.log(`Processing: "${row.questionTitle.substring(0, 50)}..."`);
    
    const processed = await processConversation(
      conversation,
      graphManager,
      contextBuilder,
      llmClient
    );

    if (processed) {
      processedConversations.push(processed);
      console.log(`  ✓ Extracted ${processed.markers.length} markers\n`);
    }

    // Remove from set once found
    questionIDSet.delete(row.questionID);
    if (questionIDSet.size === 0) break;
  }

  // Warn about missing IDs
  if (questionIDSet.size > 0) {
    console.warn(`⚠️  Could not find questionIDs: ${Array.from(questionIDSet).join(', ')}`);
  }

  // Save processed conversations to disk
  if (processedConversations.length > 0) {
    const outputDir = path.join(__dirname, '../data/conversations');
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    const outputFile = path.join(outputDir, `counselchat_questionIDs_${Date.now()}.json`);
    fs.writeFileSync(outputFile, JSON.stringify(processedConversations, null, 2));

    console.log(`\n✅ Processed ${processedConversations.length} conversations`);
    console.log(`📁 Saved to: ${outputFile}\n`);

    // Print summary statistics
    const totalMarkers = processedConversations.reduce((sum, c) => sum + c.markers.length, 0);
    const avgMarkers = totalMarkers / processedConversations.length;
    
    console.log('📈 Summary:');
    console.log(`   Total conversations: ${processedConversations.length}`);
    console.log(`   Total markers extracted: ${totalMarkers}`);
    console.log(`   Average markers per conversation: ${avgMarkers.toFixed(2)}\n`);
  }

  return processedConversations;
}

/**
 * Main function to load and process dataset
 */
export async function loadAndProcessCounselChat(sampleSize = 10, filters = {}) {
  console.log('\n🧪 Testing Dual-KG with Counsel Chat Dataset\n');

  // Initialize services
  const graphManager = new GraphManager();
  await graphManager.initialize();
  
  const contextBuilder = new ContextBuilder(graphManager);
  const llmClient = new LLMClient(process.env.OPENAI_API_KEY);

  // Load dataset
  const dataset = await loadCounselChatDataset();
  if (!dataset || !Array.isArray(dataset)) {
    console.error('Failed to load dataset or dataset is not an array');
    return null;
  }

  // Apply filters
  let filtered = [];
  const { topic, questionIDs } = filters;
  
  if (questionIDs && questionIDs.length > 0) {
    // Load specific conversations
    return await loadSpecificConversations(questionIDs, graphManager, contextBuilder, llmClient);
  }
  
  // Filter by topic if specified
  for (let i = 0; i < dataset.length && filtered.length < sampleSize; i++) {
    const row = dataset[i];
    if (!row) continue;
    if (topic && row.topic !== topic) continue;
    filtered.push(row);
  }
  
  const sample = filtered;
  console.log(`\n📊 Processing ${sample.length} conversations...\n`);

  const processedConversations = [];

  for (let i = 0; i < sample.length; i++) {
    const row = sample[i];
    if (!row) {
      console.warn(`Skipping row ${i} - could not access`);
      continue;
    }
    const conversation = convertToConversationFormat(row, i);
    
    console.log(`Processing ${i + 1}/${sample.length}: "${row.questionTitle.substring(0, 50)}..."`);
    
    const processed = await processConversation(
      conversation,
      graphManager,
      contextBuilder,
      llmClient
    );

    if (processed) {
      processedConversations.push(processed);
      console.log(`  ✓ Extracted ${processed.markers.length} markers\n`);
    }

    // Rate limiting - wait a bit between API calls
    if (i < sample.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }

  // Save processed conversations
  const outputDir = path.join(__dirname, '../data/conversations');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const outputFile = path.join(outputDir, `counselchat_sample_${Date.now()}.json`);
  fs.writeFileSync(outputFile, JSON.stringify(processedConversations, null, 2));

  console.log(`\n✅ Processed ${processedConversations.length} conversations`);
  console.log(`📁 Saved to: ${outputFile}\n`);

  // Print summary statistics
  const totalMarkers = processedConversations.reduce((sum, c) => sum + c.markers.length, 0);
  const avgMarkers = totalMarkers / processedConversations.length;
  
  console.log('📈 Summary:');
  console.log(`   Total conversations: ${processedConversations.length}`);
  console.log(`   Total markers extracted: ${totalMarkers}`);
  console.log(`   Average markers per conversation: ${avgMarkers.toFixed(2)}`);

  return processedConversations;
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const sampleSize = parseInt(process.argv[2]) || 10;
  loadAndProcessCounselChat(sampleSize)
    .then(() => process.exit(0))
    .catch(error => {
      console.error('Error:', error);
      process.exit(1);
    });
}

