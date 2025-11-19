/**
 * Preload Counsel Chat Dataset from Hugging Face
 * Downloads and saves the full dataset locally for faster access
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATASET_URL = 'https://datasets-server.huggingface.co/rows?dataset=nbertagnolli%2Fcounsel-chat&config=default&split=train';
const OUTPUT_DIR = path.join(__dirname, '../data');
const DATASET_FILE = path.join(OUTPUT_DIR, 'counselchat_dataset.json');

/**
 * Fetch dataset from Hugging Face API
 * Fetches in batches to get the full dataset
 */
async function fetchFullDataset() {
  console.log('📥 Fetching Counsel Chat dataset from Hugging Face...\n');
  
  const allRows = [];
  let offset = 0;
  const batchSize = 100;
  let hasMore = true;
  let totalFetched = 0;

  while (hasMore) {
    try {
      const url = `${DATASET_URL}&offset=${offset}&length=${batchSize}`;
      console.log(`Fetching batch: ${offset} to ${offset + batchSize}...`);
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      if (!data.rows || !Array.isArray(data.rows) || data.rows.length === 0) {
        hasMore = false;
        break;
      }
      
      // Convert API response to array format
      const batch = data.rows.map(row => row.row);
      allRows.push(...batch);
      totalFetched += batch.length;
      
      console.log(`  ✓ Fetched ${batch.length} conversations (total: ${totalFetched})`);
      
      // Check if we got fewer rows than requested (end of dataset)
      if (batch.length < batchSize) {
        hasMore = false;
      } else {
        offset += batchSize;
        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 200));
      }
    } catch (error) {
      console.error(`Error fetching batch at offset ${offset}:`, error.message);
      hasMore = false;
    }
  }

  console.log(`\n✅ Fetched ${allRows.length} total conversations\n`);
  return allRows;
}

/**
 * Save dataset to local file
 */
function saveDataset(dataset) {
  // Ensure output directory exists
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  // Save full dataset
  fs.writeFileSync(
    DATASET_FILE,
    JSON.stringify(dataset, null, 2),
    'utf-8'
  );

  const fileSize = (fs.statSync(DATASET_FILE).size / 1024 / 1024).toFixed(2);
  console.log(`💾 Saved dataset to: ${DATASET_FILE}`);
  console.log(`   File size: ${fileSize} MB`);
  console.log(`   Conversations: ${dataset.length}\n`);
}

/**
 * Main function
 */
async function main() {
  try {
    console.log('🚀 Preloading Counsel Chat Dataset\n');
    console.log('This may take a few minutes depending on your connection...\n');

    // Fetch dataset
    const dataset = await fetchFullDataset();

    if (dataset.length === 0) {
      console.error('❌ No data fetched. Exiting.');
      process.exit(1);
    }

    // Save dataset
    saveDataset(dataset);

    // Print summary
    console.log('📊 Dataset Summary:');
    console.log(`   Total conversations: ${dataset.length}`);
    
    // Count by topic
    const topics = {};
    dataset.forEach(row => {
      const topic = row.topic || 'unknown';
      topics[topic] = (topics[topic] || 0) + 1;
    });
    
    console.log(`   Topics: ${Object.keys(topics).length}`);
    console.log('\n   Top topics:');
    Object.entries(topics)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .forEach(([topic, count]) => {
        console.log(`     ${topic}: ${count}`);
      });

    console.log('\n✅ Dataset preloaded successfully!');
    console.log(`\nThe dataset is now available at: ${DATASET_FILE}`);
    console.log('The backend will use this local file instead of fetching from the API.\n');
  } catch (error) {
    console.error('❌ Error preloading dataset:', error);
    process.exit(1);
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { fetchFullDataset, saveDataset };

