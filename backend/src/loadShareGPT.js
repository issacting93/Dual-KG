/**
 * Load ShareGPT Dataset from Hugging Face
 * Dataset: https://huggingface.co/datasets/anon8231489123/ShareGPT_Vicuna_unfiltered
 * Format: Human-AI conversations (ChatGPT, Claude, etc.)
 * 
 * Requirements:
 * - Node.js 18+ (for global fetch API)
 * - Local dataset file (if used) should be a JSON array, not JSONL
 */

import { GraphManager } from './graphManager.js';
import { ContextBuilder } from './contextBuilder.js';
import { LLMClient } from './llmClient.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Check for fetch availability (Node 18+)
if (typeof fetch === 'undefined') {
  throw new Error('Global fetch is not available. This module requires Node.js 18+ or a fetch polyfill.');
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Centralized helper to extract conversation array from a ShareGPT row
 * Handles different possible formats:
 * - { conversations: [...] }
 * - [...] (array directly)
 * - null/undefined
 */
function getConversationArray(row) {
  if (!row) return null;
  if (Array.isArray(row)) return row;
  if (Array.isArray(row.conversations)) return row.conversations;
  return null;
}

/**
 * Load ShareGPT dataset from local file or Hugging Face API
 * Prefers local file if available, falls back to API
 * 
 * Note: API fetch is limited to first 100 rows for quick preview.
 * For full dataset access, use a pre-downloaded local file.
 */
async function loadShareGPTDataset() {
  try {
    // First, try to load from local file
    const localDatasetPath = path.join(__dirname, '../data/sharegpt_dataset.json');
    if (fs.existsSync(localDatasetPath)) {
      console.log('📂 Loading ShareGPT dataset from local file...');
      const data = fs.readFileSync(localDatasetPath, 'utf-8');
      let dataset;
      try {
        dataset = JSON.parse(data);
      } catch (parseError) {
        // If JSON.parse fails, it might be JSONL (one JSON object per line)
        if (parseError.message.includes('JSON') || parseError instanceof SyntaxError) {
          throw new Error(
            'Failed to parse dataset file. Expected JSON array format.\n' +
            'If you have a JSONL file (one JSON per line), convert it to a JSON array first.'
          );
        }
        throw parseError;
      }
      
      if (!Array.isArray(dataset)) {
        throw new Error('Dataset file must contain a JSON array. Found: ' + typeof dataset);
      }
      
      console.log(`✓ Loaded ${dataset.length} conversations from local file`);
      return dataset;
    }
    
    // Fall back to API if local file doesn't exist
    console.log('📥 Loading ShareGPT dataset from Hugging Face API...');
    console.log('   (Note: This is a large dataset. Consider preloading locally)');
    console.log('   (API fetch is limited to first 100 rows for preview)');
    
    // Use Hugging Face datasets-server API
    // ShareGPT is very large, so we'll fetch in chunks
    // Note: This only fetches the first 100 rows. For full dataset access, use a pre-downloaded local file.
    // 
    // Common dataset names to try:
    // - anon8231489123/ShareGPT_Vicuna_unfiltered
    // - timdettmers/openassistant-guanaco
    // - OpenAssistant/oasst1
    const datasetName = 'anon8231489123/ShareGPT_Vicuna_unfiltered';
    const apiUrl = `https://datasets-server.huggingface.co/rows?dataset=${encodeURIComponent(datasetName)}&config=default&split=train&offset=0&length=100`;
    
    let response;
    try {
      response = await fetch(apiUrl);
    } catch (networkError) {
      throw new Error(
        `Network error fetching from Hugging Face: ${networkError.message}\n` +
        `Make sure you have internet connection. For offline use, add a local file at: ${localDatasetPath}`
      );
    }
    
    if (!response.ok) {
      // Provide helpful error message for 404
      if (response.status === 404) {
        throw new Error(
          `Dataset not found (404). The dataset "${datasetName}" may not be available via datasets-server API.\n` +
          `Possible reasons:\n` +
          `  - Dataset name or path has changed\n` +
          `  - Dataset is private or removed\n` +
          `  - Config/split name is incorrect\n` +
          `\n` +
          `To fix this:\n` +
          `  1. Download the dataset manually from Hugging Face\n` +
          `  2. Save it as: ${localDatasetPath}\n` +
          `  3. Make sure it's a JSON array format\n` +
          `\n` +
          `Or check the dataset page for the correct datasets-server URL format.`
        );
      }
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    let data;
    try {
      data = await response.json();
    } catch (jsonError) {
      throw new Error(
        `Failed to parse API response as JSON: ${jsonError.message}\n` +
        `The API may have returned an error page or unexpected format.`
      );
    }
    
    if (!data.rows || !Array.isArray(data.rows)) {
      throw new Error(
        `Unexpected API response format. Expected { rows: [...] }, got: ${JSON.stringify(Object.keys(data))}\n` +
        `Full response preview: ${JSON.stringify(data).substring(0, 200)}`
      );
    }
    
    // Convert API response to array format
    const dataset = data.rows.map(row => row.row);
    
    console.log(`✓ Loaded ${dataset.length} conversations from API`);
    console.log('   Note: ShareGPT has millions of conversations. This is only the first 100.');
    console.log('   For full dataset, run: node scripts/preloadShareGPT.js [limit]');
    
    return dataset;
  } catch (error) {
    console.error('Error loading ShareGPT dataset:', error.message);
    console.error('   Make sure you have internet connection');
    throw error;
  }
}

/**
 * Get available conversations with metadata (for browsing/selection)
 * @param {Object} filters - Filter options: { limit?: number, search?: string }
 * @returns {Promise<Array>} Array of conversation metadata (never throws, returns [] on error)
 */
export async function getAvailableConversations(filters = {}) {
  try {
    const dataset = await loadShareGPTDataset();
    if (!dataset || !Array.isArray(dataset)) {
      console.warn('ShareGPT dataset is not an array or is null');
      return [];
    }

    const { limit = 100, search } = filters;
    
    let conversations = [];
    
    // ShareGPT format: { conversations: [{from: "human", value: "..."}, {from: "gpt", value: "..."}] }
    for (let i = 0; i < Math.min(dataset.length, limit * 2); i++) {
      try {
        const row = dataset[i];
        const conversationArray = getConversationArray(row);
        if (!conversationArray || conversationArray.length === 0) continue;
        
        // Get first human message as title/preview
        const firstHuman = conversationArray.find(c => 
          (c.from === 'human' || c.from === 'user') && c.value
        );
        if (!firstHuman || !firstHuman.value) continue;
        
        const preview = firstHuman.value.substring(0, 100);
        const title = preview.length < 100 ? preview : preview + '...';
        
        // Apply search filter
        if (search) {
          const searchLower = search.toLowerCase();
          const matchesTitle = title.toLowerCase().includes(searchLower);
          const allText = conversationArray.map(c => c.value || '').join(' ').toLowerCase();
          if (!matchesTitle && !allText.includes(searchLower)) continue;
        }
        
        conversations.push({
          id: i,
          title: title,
          preview: preview,
          conversationCount: conversationArray.length,
          firstMessage: firstHuman.value.substring(0, 200),
          fullConversation: conversationArray
        });
        
        if (conversations.length >= limit) break;
      } catch (rowError) {
        console.warn(`Error processing ShareGPT row ${i}:`, rowError.message);
        continue; // Skip this row and continue
      }
    }

    return conversations;
  } catch (error) {
    console.error('Error in getAvailableConversations:', error.message);
    console.error('Stack:', error.stack);
    // Return empty array instead of throwing, so frontend doesn't break
    // The route will still see the error in logs and can show a user-friendly message
    return [];
  }
}

/**
 * Convert ShareGPT conversation array to Dual-KG conversation format
 * @param {Array} conversationArray - Array of messages with {from, value}
 * @param {string|number} baseId - Base identifier (will be prefixed with 'sharegpt_')
 * @returns {Object} Conversation in Dual-KG format
 */
function convertToConversationFormat(conversationArray, baseId) {
  if (!Array.isArray(conversationArray)) {
    throw new Error('Invalid ShareGPT format: conversationArray must be an array');
  }

  const conversationId = `sharegpt_${baseId}`;
  const utterances = [];

  conversationArray.forEach((msg, idx) => {
    // Map ShareGPT roles to our format
    const speaker = (msg.from === 'human' || msg.from === 'user') ? 'human' : 'ai';
    
    utterances.push({
      id: `utt_${conversationId}_${idx}`,
      conversationId,
      timestamp: new Date(Date.now() + idx * 1000).toISOString(), // Stagger timestamps
      text: msg.value || '',
      speaker
    });
  });

  // Get first human message as title
  const firstHuman = conversationArray.find(c => 
    (c.from === 'human' || c.from === 'user') && c.value
  );
  const title = firstHuman?.value?.substring(0, 100) || `ShareGPT Conversation ${baseId}`;

  return {
    conversationId,
    userId: `sharegpt_user_${baseId}`,
    utterances,
    markers: [],
    metadata: {
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      title,
      source: 'sharegpt',
      conversationLength: utterances.length
    }
  };
}

/**
 * Process a single conversation through Dual-KG
 * @param {Object} conversation - Conversation in Dual-KG format
 * @param {GraphManager} graphManager - Graph manager instance
 * @param {ContextBuilder} contextBuilder - Context builder instance
 * @param {LLMClient} llmClient - LLM client instance
 * @returns {Promise<Object|null>} Processed conversation with markers, or null on error
 */
async function processConversation(conversation, graphManager, contextBuilder, llmClient) {
  // Process all human utterances for markers
  const humanUtterances = conversation.utterances.filter(u => u.speaker === 'human');
  if (humanUtterances.length === 0) return null;

  try {
    // Build context from all human messages combined
    const combinedHumanText = humanUtterances.map(u => u.text).join('\n\n');
    
    const context = contextBuilder.buildExtractionContext(
      combinedHumanText,
      [],
      true // auto-select
    );

    // Extract markers
    const markers = await llmClient.extractMarkers(
      context.systemPrompt,
      context.userMessage,
      graphManager.domainGraph
    );

    // Add markers to conversation (attach to first human utterance)
    // Note: Markers are extracted from combined human text, so they represent
    // conversation-level patterns rather than utterance-specific markers
    const firstHumanUtterance = humanUtterances[0];
    const base = conversation.conversationId;
    const ts = Date.now();
    
    markers.forEach((marker, i) => {
      conversation.markers.push({
        id: `marker_${base}_${ts}_${i}`,
        utteranceId: firstHumanUtterance.id,
        sourceUtteranceIds: humanUtterances.map(u => u.id), // Track which utterances contributed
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
 * Load specific conversations by ID
 * @param {number[]|string[]} ids - Array of conversation indices
 * @param {GraphManager} graphManager - Initialized graph manager
 * @param {ContextBuilder} contextBuilder - Context builder instance
 * @param {LLMClient} llmClient - LLM client instance
 * @param {Array} [dataset] - Optional pre-loaded dataset to avoid reloading
 * @returns {Promise<Array|null>} Processed conversations or null on error
 */
export async function loadSpecificConversations(ids, graphManager, contextBuilder, llmClient, dataset = null) {
  if (!dataset) {
    dataset = await loadShareGPTDataset();
  }
  if (!dataset) return null;

  console.log(`\n📊 Loading ${ids.length} specific ShareGPT conversations...\n`);

  const processedConversations = [];
  // Filter out invalid IDs (NaN from parseInt)
  const idSet = new Set(
    ids
      .map(id => parseInt(id, 10))
      .filter(n => !Number.isNaN(n))
  );

  for (let i = 0; i < dataset.length && idSet.size > 0; i++) {
    if (!idSet.has(i)) continue;

    const row = dataset[i];
    const conversationArray = getConversationArray(row);
    if (!conversationArray) continue;

    const conversation = convertToConversationFormat(conversationArray, `sg_${i}`);
    
    const preview = conversation.metadata.title.substring(0, 50);
    console.log(`Processing: "${preview}..."`);
    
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

    idSet.delete(i);
  }

  if (idSet.size > 0) {
    console.warn(`⚠️  Could not find IDs: ${Array.from(idSet).join(', ')}`);
  }

  return processedConversations;
}

/**
 * Main function to load and process ShareGPT dataset
 * @param {number} sampleSize - Number of conversations to sample (default: 10)
 * @param {Object} filters - Filter options: { ids?: number[], rateLimitMs?: number }
 * @returns {Promise<Array|null>} Processed conversations with markers, or null on error
 */
export async function loadAndProcessShareGPT(sampleSize = 10, filters = {}) {
  console.log('\n🧪 Testing Dual-KG with ShareGPT Dataset\n');

  // Initialize services
  const graphManager = new GraphManager();
  await graphManager.initialize();
  
  const contextBuilder = new ContextBuilder(graphManager);
  const llmClient = new LLMClient(process.env.OPENAI_API_KEY);

  // Load dataset
  const dataset = await loadShareGPTDataset();
  if (!dataset || !Array.isArray(dataset)) {
    console.error('Failed to load dataset or dataset is not an array');
    return null;
  }

  // Apply filters
  const { ids, rateLimitMs = 1000 } = filters;
  
  if (ids && ids.length > 0) {
    // Load specific conversations (pass dataset to avoid reloading)
    return await loadSpecificConversations(ids, graphManager, contextBuilder, llmClient, dataset);
  }
  
  // Sample random conversations
  const sample = [];
  const usedIndices = new Set();
  while (sample.length < sampleSize && sample.length < dataset.length) {
    const randomIndex = Math.floor(Math.random() * dataset.length);
    if (!usedIndices.has(randomIndex)) {
      const row = dataset[randomIndex];
      const conversationArray = getConversationArray(row);
      if (conversationArray && conversationArray.length > 0) {
        sample.push({ index: randomIndex, conversationArray });
        usedIndices.add(randomIndex);
      }
    }
  }

  // Log sampled indices for reproducibility
  const sampledIndices = sample.map(s => s.index);
  console.log(`\n📊 Processing ${sample.length} conversations...`);
  console.log(`   Sampled indices: ${sampledIndices.join(', ')}\n`);

  const processedConversations = [];

  for (let i = 0; i < sample.length; i++) {
    const { index, conversationArray } = sample[i];
    const conversation = convertToConversationFormat(conversationArray, index);
    
    const preview = conversation.metadata.title.substring(0, 50);
    console.log(`Processing ${i + 1}/${sample.length}: "${preview}..."`);
    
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

    // Rate limiting (configurable via filters.rateLimitMs)
    if (i < sample.length - 1) {
      await new Promise(resolve => setTimeout(resolve, rateLimitMs));
    }
  }

  // Save processed conversations
  const outputDir = path.join(__dirname, '../data/conversations');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const timestamp = Date.now();
  const outputFile = path.join(outputDir, `sharegpt_sample_${timestamp}.json`);
  fs.writeFileSync(outputFile, JSON.stringify(processedConversations, null, 2));

  // Save summary with sampled indices for reproducibility
  const totalMarkers = processedConversations.reduce((sum, c) => sum + c.markers.length, 0);
  const avgMarkers = processedConversations.length > 0 ? totalMarkers / processedConversations.length : 0;
  
  const summary = {
    sampledIndices,
    totalConversations: processedConversations.length,
    totalMarkers,
    avgMarkers: avgMarkers.toFixed(2),
    timestamp: new Date().toISOString()
  };
  
  const summaryFile = path.join(outputDir, `sharegpt_sample_${timestamp}_summary.json`);
  fs.writeFileSync(summaryFile, JSON.stringify(summary, null, 2));

  console.log(`\n✅ Processed ${processedConversations.length} conversations`);
  console.log(`📁 Saved to: ${outputFile}`);
  console.log(`📊 Summary saved to: ${summaryFile}\n`);
  
  console.log('📈 Summary:');
  console.log(`   Total conversations: ${processedConversations.length}`);
  console.log(`   Total markers extracted: ${totalMarkers}`);
  console.log(`   Average markers per conversation: ${avgMarkers.toFixed(2)}`);
  console.log(`   Sampled indices: ${sampledIndices.join(', ')}`);

  return processedConversations;
}

