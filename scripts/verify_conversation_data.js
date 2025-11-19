#!/usr/bin/env node
/**
 * Verify conversation data matches domain graph
 */

import { readFile } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function verifyConversation() {
  try {
    // Load domain graph
    const domainPath = path.join(__dirname, '../backend/data/domainKG-v2.json');
    const domainData = await readFile(domainPath, 'utf-8');
    const domainGraph = JSON.parse(domainData);
    
    // Load conversation
    const convPath = path.join(__dirname, '../backend/data/conversations/counselchat_questionIDs_1763512839454.json');
    const convData = await readFile(convPath, 'utf-8');
    const conversations = JSON.parse(convData);
    
    console.log('📊 Verification Report\n');
    console.log('='.repeat(60));
    
    // Domain Graph Info
    console.log('\n📚 Domain Graph:');
    console.log(`  Total Nodes: ${domainGraph.nodes.length}`);
    console.log(`  Total Edges: ${domainGraph.edges.length}`);
    
    const nodeIds = new Set(domainGraph.nodes.map(n => n.id));
    console.log(`  Node IDs: ${Array.from(nodeIds).slice(0, 5).join(', ')}...`);
    
    // Conversation Info
    console.log('\n💬 Conversation Data:');
    console.log(`  Format: ${Array.isArray(conversations) ? 'Array' : 'Object'}`);
    console.log(`  Count: ${Array.isArray(conversations) ? conversations.length : 1}`);
    
    const conversation = Array.isArray(conversations) ? conversations[0] : conversations;
    console.log(`  Conversation ID: ${conversation.conversationId}`);
    console.log(`  Utterances: ${conversation.utterances.length}`);
    console.log(`  Markers: ${conversation.markers.length}`);
    
    // Verify Markers
    console.log('\n🏷️  Marker Verification:');
    const markerNodeIds = conversation.markers.map(m => m.domainNodeId);
    console.log(`  Marker Node IDs: ${markerNodeIds.join(', ')}`);
    
    let allMatch = true;
    const missing = [];
    const found = [];
    
    markerNodeIds.forEach(markerId => {
      const exists = nodeIds.has(markerId);
      if (exists) {
        found.push(markerId);
        const node = domainGraph.nodes.find(n => n.id === markerId);
        console.log(`  ✓ ${markerId} → ${node.label} (${node.dimension})`);
      } else {
        missing.push(markerId);
        console.log(`  ✗ ${markerId} → NOT FOUND in domain graph`);
        allMatch = false;
      }
    });
    
    console.log('\n📈 Summary:');
    console.log(`  Markers found: ${found.length}/${markerNodeIds.length}`);
    console.log(`  Markers missing: ${missing.length}`);
    console.log(`  All match: ${allMatch ? '✅ YES' : '❌ NO'}`);
    
    if (missing.length > 0) {
      console.log('\n⚠️  Missing node IDs:');
      missing.forEach(id => console.log(`    - ${id}`));
    }
    
    // Check if nodes would be visible
    console.log('\n👁️  Visibility Check:');
    const roleNodes = domainGraph.nodes.filter(n => n.dimension === 'Role');
    const moveNodes = domainGraph.nodes.filter(n => n.dimension === 'SocialMove');
    
    console.log(`  Role nodes in domain: ${roleNodes.length}`);
    console.log(`  SocialMove nodes in domain: ${moveNodes.length}`);
    
    const visibleRoles = roleNodes.filter(n => found.includes(n.id));
    const visibleMoves = moveNodes.filter(n => found.includes(n.id));
    
    console.log(`  Visible Role nodes: ${visibleRoles.length}`);
    console.log(`  Visible SocialMove nodes: ${visibleMoves.length}`);
    
    console.log('\n' + '='.repeat(60));
    console.log(allMatch ? '✅ All markers match domain graph!' : '❌ Some markers are missing from domain graph');
    
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

verifyConversation();

