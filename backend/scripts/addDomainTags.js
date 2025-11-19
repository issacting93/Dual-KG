/**
 * Add Domain KG Tags to Counsel Chat Dataset
 * Analyzes conversations and adds tags based on domain knowledge graph nodes
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATASET_PATH = path.join(__dirname, '../data/counselchat_dataset.json');
const DOMAIN_KG_PATH = path.join(__dirname, '../data/domainKG-v2.json');

/**
 * Load domain knowledge graph
 */
function loadDomainKG() {
  const data = fs.readFileSync(DOMAIN_KG_PATH, 'utf-8');
  return JSON.parse(data);
}

/**
 * Extract keywords/phrases from domain graph nodes
 */
function extractDomainKeywords(domainKG) {
  const keywords = {
    roles: [],
    stances: [],
    socialMoves: [],
    emotions: [],
    patterns: []
  };

  domainKG.nodes.forEach(node => {
    const keyword = {
      id: node.id,
      label: node.label.toLowerCase(),
      type: node.type,
      description: (node.description || '').toLowerCase()
    };

    // Extract key terms from label and description
    const label = node.label.toLowerCase();
    const description = (node.description || '').toLowerCase();
    
    // Split into words, filter out common words and short words
    const commonWords = new Set(['the', 'is', 'at', 'which', 'on', 'a', 'an', 'as', 'are', 'was', 'were', 'been', 'be', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'should', 'could', 'may', 'might', 'must', 'can', 'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'or', 'and', 'but', 'if', 'to', 'of', 'in', 'for', 'with', 'by', 'from', 'about', 'into', 'through', 'during', 'including', 'against', 'among', 'throughout', 'despite', 'towards', 'upon', 'concerning', 'to', 'of', 'in', 'for', 'on', 'at', 'by', 'from', 'up', 'about', 'into', 'through', 'during', 'including', 'against', 'among', 'throughout', 'despite', 'towards', 'upon', 'concerning']);
    
    const labelWords = label.split(/\s+/).filter(w => w.length > 2 && !commonWords.has(w));
    const descWords = description.split(/\s+/).filter(w => w.length > 3 && !commonWords.has(w));
    
    // Extract key phrases (2-3 word combinations) from description
    const descPhrases = [];
    const descWordArray = description.split(/\s+/).filter(w => w.length > 2);
    for (let i = 0; i < descWordArray.length - 1; i++) {
      const phrase = `${descWordArray[i]} ${descWordArray[i + 1]}`;
      if (phrase.length > 5) descPhrases.push(phrase);
    }
    
    // Combine and deduplicate
    const terms = [
      label, // Full label (e.g., "help seeker")
      ...labelWords, // Individual words (e.g., "help", "seeker")
      ...descWords, // Words from description
      ...descPhrases.slice(0, 5) // Top phrases from description
    ].filter((term, index, self) => self.indexOf(term) === index && term.length > 2); // Remove duplicates and short terms

    keyword.terms = terms;
    
    // Map type to keywords array
    const typeKey = node.type.toLowerCase() + 's';
    if (!keywords[typeKey]) {
      keywords[typeKey] = [];
    }
    keywords[typeKey].push(keyword);
  });

  return keywords;
}

/**
 * Analyze conversation text for domain keywords
 */
function analyzeConversation(conversation, domainKeywords) {
  const tags = new Set();
  const questionText = (conversation.questionText || '').toLowerCase();
  const answerText = (conversation.answerText || '').toLowerCase();
  const fullText = questionText + ' ' + answerText;

  // Helper to check if text contains any of the terms
  const containsTerm = (terms, text) => {
    return terms.some(term => {
      // Check for whole word matches (more accurate)
      const regex = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
      return regex.test(text);
    });
  };

  // Check for role keywords
  domainKeywords.roles.forEach(role => {
    if (containsTerm(role.terms, fullText) || containsTerm([role.label], fullText)) {
      tags.add(`role:${role.label}`);
    }
  });

  // Check for stance keywords
  domainKeywords.stances.forEach(stance => {
    if (containsTerm(stance.terms, fullText) || containsTerm([stance.label], fullText)) {
      tags.add(`stance:${stance.label}`);
    }
  });

  // Check for social move keywords
  domainKeywords.socialmoves.forEach(move => {
    if (containsTerm(move.terms, fullText) || containsTerm([move.label], fullText)) {
      tags.add(`move:${move.label}`);
    }
  });

  // Check for emotion keywords
  domainKeywords.emotions.forEach(emotion => {
    if (containsTerm(emotion.terms, fullText) || containsTerm([emotion.label], fullText)) {
      tags.add(`emotion:${emotion.label}`);
    }
  });

  // Check for pattern keywords
  domainKeywords.patterns.forEach(pattern => {
    if (containsTerm(pattern.terms, fullText) || containsTerm([pattern.label], fullText)) {
      tags.add(`pattern:${pattern.label}`);
    }
  });

  return Array.from(tags);
}

/**
 * Main function
 */
async function main() {
  try {
    console.log('🏷️  Adding Domain KG Tags to Counsel Chat Dataset\n');

    // Load domain KG
    console.log('📖 Loading domain knowledge graph...');
    const domainKG = loadDomainKG();
    console.log(`✓ Loaded ${domainKG.nodes.length} domain nodes\n`);

    // Extract keywords
    console.log('🔍 Extracting domain keywords...');
    const domainKeywords = extractDomainKeywords(domainKG);
    console.log(`✓ Extracted keywords from ${domainKG.nodes.length} nodes\n`);

    // Load dataset
    console.log('📂 Loading dataset...');
    const dataset = JSON.parse(fs.readFileSync(DATASET_PATH, 'utf-8'));
    console.log(`✓ Loaded ${dataset.length} conversations\n`);

    // Process conversations
    console.log('🏷️  Analyzing conversations and adding tags...\n');
    let taggedCount = 0;

    const taggedDataset = dataset.map((conv, index) => {
      const tags = analyzeConversation(conv, domainKeywords);
      
      if (tags.length > 0) {
        taggedCount++;
        if ((index + 1) % 100 === 0) {
          console.log(`  Processed ${index + 1}/${dataset.length} conversations...`);
        }
      }

      return {
        ...conv,
        domainTags: tags,
        // Also add to existing tags if present
        tags: conv.tags ? [...new Set([...conv.tags, ...tags])] : tags
      };
    });

    console.log(`\n✓ Tagged ${taggedCount} conversations with domain tags\n`);

    // Save tagged dataset (overwrite original)
    console.log('💾 Saving tagged dataset...');
    
    // Backup original
    const backupPath = DATASET_PATH.replace('.json', '_backup.json');
    if (fs.existsSync(DATASET_PATH)) {
      fs.copyFileSync(DATASET_PATH, backupPath);
      console.log(`📦 Backup created: ${backupPath}`);
    }
    
    // Save to original location
    fs.writeFileSync(
      DATASET_PATH,
      JSON.stringify(taggedDataset, null, 2),
      'utf-8'
    );

    const fileSize = (fs.statSync(DATASET_PATH).size / 1024 / 1024).toFixed(2);
    console.log(`✓ Saved to: ${DATASET_PATH}`);
    console.log(`   File size: ${fileSize} MB\n`);

    // Print summary
    console.log('📊 Tag Summary:');
    const tagCounts = {};
    taggedDataset.forEach(conv => {
      conv.domainTags?.forEach(tag => {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1;
      });
    });

    console.log(`   Total unique tags: ${Object.keys(tagCounts).length}`);
    console.log('\n   Top tags:');
    Object.entries(tagCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20)
      .forEach(([tag, count]) => {
        console.log(`     ${tag}: ${count}`);
      });

    console.log('\n✅ Dataset tagging complete!');
    console.log(`\nTagged dataset saved to: ${DATASET_PATH}`);
    console.log(`Backup saved to: ${backupPath}`);
    console.log('The dataset now includes domainTags and updated tags fields.\n');
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { analyzeConversation, extractDomainKeywords };

