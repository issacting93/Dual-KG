#!/usr/bin/env node
/**
 * Preload ShareGPT Dataset
 * Downloads and caches ShareGPT dataset locally for faster access
 * 
 * Usage: node scripts/preloadShareGPT.js [limit]
 *   limit: Number of conversations to download (default: 1000, max recommended: 10000)
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATASET_PATH = path.join(__dirname, '../data/sharegpt_dataset.json');
const DATASET_URL = 'https://datasets-server.huggingface.co/rows';
const DATASET_NAME = 'anon8231489123/ShareGPT_Vicuna_unfiltered';

async function fetchShareGPTChunk(offset, length) {
  const url = `${DATASET_URL}?dataset=${encodeURIComponent(DATASET_NAME)}&config=default&split=train&offset=${offset}&length=${length}`;
  
  console.log(`📥 Fetching conversations ${offset} to ${offset + length}...`);
  
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }
  
  const data = await response.json();
  if (!data.rows || !Array.isArray(data.rows)) {
    throw new Error('Unexpected API response format');
  }
  
  return data.rows.map(row => row.row);
}

async function fetchFullDataset(limit = 1000) {
  console.log(`\n🚀 Preloading ShareGPT Dataset (limit: ${limit})\n`);
  console.log('   This may take a while...\n');
  
  const allConversations = [];
  const chunkSize = 100; // Hugging Face API limit per request
  const chunks = Math.ceil(limit / chunkSize);
  
  for (let i = 0; i < chunks; i++) {
    const offset = i * chunkSize;
    const length = Math.min(chunkSize, limit - offset);
    
    if (length <= 0) break;
    
    try {
      const chunk = await fetchShareGPTChunk(offset, length);
      allConversations.push(...chunk);
      
      console.log(`   ✓ Fetched ${chunk.length} conversations (${allConversations.length}/${limit})`);
      
      // Rate limiting - be nice to the API
      if (i < chunks - 1) {
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    } catch (error) {
      console.error(`   ✗ Error fetching chunk ${i + 1}:`, error.message);
      break;
    }
  }
  
  return allConversations;
}

function saveDataset(dataset) {
  const dir = path.dirname(DATASET_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  
  // Backup existing file if it exists
  if (fs.existsSync(DATASET_PATH)) {
    const backupPath = DATASET_PATH.replace('.json', `_backup_${Date.now()}.json`);
    fs.copyFileSync(DATASET_PATH, backupPath);
    console.log(`\n📦 Backed up existing dataset to: ${backupPath}`);
  }
  
  fs.writeFileSync(DATASET_PATH, JSON.stringify(dataset, null, 2));
  const fileSize = (fs.statSync(DATASET_PATH).size / 1024 / 1024).toFixed(2);
  console.log(`\n✅ Saved ${dataset.length} conversations to: ${DATASET_PATH}`);
  console.log(`   File size: ${fileSize} MB\n`);
}

async function main() {
  const limit = parseInt(process.argv[2]) || 1000;
  
  if (limit > 10000) {
    console.warn('⚠️  Warning: Large limits may take a very long time and use significant disk space.');
    console.warn('   Recommended maximum: 10,000 conversations\n');
  }
  
  try {
    const dataset = await fetchFullDataset(limit);
    
    if (dataset.length === 0) {
      console.error('❌ No conversations fetched. Check your internet connection.');
      process.exit(1);
    }
    
    saveDataset(dataset);
    
    console.log('🎉 Preload complete!');
    console.log('   The dataset is now cached locally and will load faster.\n');
  } catch (error) {
    console.error('\n❌ Error preloading dataset:', error.message);
    process.exit(1);
  }
}

main();

