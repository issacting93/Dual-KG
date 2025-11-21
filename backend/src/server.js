import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GraphManager } from './graphManager.js';
import { ContextBuilder } from './contextBuilder.js';
import { LLMClient } from './llmClient.js';
import { createGraphRoutes } from './routes/graph.js';
import { createChatRoutes } from './routes/chat.js';
import testRoutes from './routes/test.js';
import emergentRolesRoutes from './routes/emergentRoles.js';
import roleEmergenceRoutes from './routes/roleEmergence.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize services
const graphManager = new GraphManager();
const contextBuilder = new ContextBuilder(graphManager);
const llmClient = new LLMClient(process.env.OPENAI_API_KEY);

// Initialize graph on startup
async function initialize() {
  try {
    console.log('\n🚀 Initializing Dual-KG backend...\n');
    await graphManager.initialize();
    console.log('✓ Backend ready\n');
  } catch (error) {
    console.error('❌ Failed to initialize:', error);
    process.exit(1);
  }
}

// Routes
app.use('/api/graph', createGraphRoutes(graphManager));
app.use('/api/chat', createChatRoutes(contextBuilder, llmClient, graphManager));
app.use('/api/test', testRoutes);
app.use('/api/emergent-roles', emergentRolesRoutes);
app.use('/api/role-emergence', roleEmergenceRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    domainGraph: {
      loaded: !!graphManager.domainGraph,
      nodes: graphManager.domainGraph?.nodes.length || 0,
      edges: graphManager.domainGraph?.edges.length || 0
    }
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'Dual-KG Backend API',
    version: '0.2.0',
    endpoints: {
      health: 'GET /health',
      domainGraph: 'GET /api/graph/domain',
      extractMarkers: 'POST /api/chat/extract-markers',
      saveConversation: 'POST /api/graph/conversation'
    }
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
initialize().then(() => {
  app.listen(PORT, () => {
    console.log(`┌─────────────────────────────────────────────┐`);
    console.log(`│  Dual-KG Backend Server                     │`);
    console.log(`├─────────────────────────────────────────────┤`);
    console.log(`│  Running on: http://localhost:${PORT}        │`);
    console.log(`│  Health:     http://localhost:${PORT}/health │`);
    console.log(`└─────────────────────────────────────────────┘\n`);

    if (process.env.OPENAI_API_KEY === 'your_api_key_here' || !process.env.OPENAI_API_KEY) {
      console.log('⚠️  WARNING: API key not configured!');
      console.log('   Please set OPENAI_API_KEY in backend/.env\n');
    }
  });
});
