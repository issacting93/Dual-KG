# Dual-KG Application Architecture Explained

## 🎯 What This App Does

**Dual-KG** is an "Interaction Archaeology" system that analyzes relational dynamics in human-AI conversations. It uses **two knowledge graphs**:

1. **Domain KG**: The ontology (roles, stances, social moves, emotions, patterns)
2. **Conversation KG**: Tracks when/how these markers appear in actual conversations

---

## 🏗️ High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (React + TypeScript)            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │  AppObsidian │  │   Panes      │  │  Components │     │
│  │   (Main)     │→ │  (Views)     │→ │  (UI)       │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│         │                                                  │
│         │ HTTP API Calls                                  │
│         ▼                                                  │
└─────────────────────────────────────────────────────────────┘
                          │
                          │ REST API
                          ▼
┌─────────────────────────────────────────────────────────────┐
│              BACKEND (Express.js + Node.js)                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   Routes     │→ │   Services   │→ │  LLM Client │     │
│  │  (API)       │  │  (Business)  │  │  (OpenAI)   │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│         │                                                  │
│         │ Loads/Saves                                    │
│         ▼                                                  │
│  ┌──────────────────────────────────────────────┐        │
│  │         Data Storage (JSON Files)              │        │
│  │  - domainKG-v2.json (Domain ontology)         │        │
│  │  - conversations/*.json (Processed chats)     │        │
│  │  - sharegpt_dataset.json (Raw data)           │        │
│  └──────────────────────────────────────────────┘        │
└─────────────────────────────────────────────────────────────┘
```

---

## 📦 Frontend Architecture (`src/`)

### **Main Entry Point**
- **`main.tsx`**: Renders `AppObsidian` component

### **Core Component: `AppObsidian.tsx`**
The central orchestrator that:
- Manages application state (conversations, domain graph, UI state)
- Coordinates between panes and components
- Handles backend communication
- Manages workspace layout (multi-pane system)

**Key State:**
```typescript
- conversationGraph: Current conversation being analyzed
- domainGraph: The ontology (loaded from domainKG-v2.json)
- panes: Array of open workspace panes
- selectedNodeId: Currently selected node in 3D graph
- availableConversations: List of saved conversations
```

### **Panes** (`src/panes/`)
Different views of the same data:

1. **`ChatPane.tsx`**: Interactive chat interface
   - User types messages
   - Real-time marker extraction
   - Shows markers as they're detected

2. **`TimelinePane.tsx`**: Temporal view
   - Conversation flow over time
   - Marker occurrences along timeline
   - Utterance-by-utterance analysis

3. **`GraphPane.tsx`**: 3D network visualization
   - Domain graph rendered in 3D (Three.js)
   - User trajectory overlay
   - Pantheon-style layered layout
   - Interactive node selection

4. **`DatasetViewerPane.tsx`**: Browse processed datasets
   - View conversations from ShareGPT/Counsel Chat
   - Load and analyze pre-processed data

### **Components** (`src/components/`)

**Layout Components:**
- `Workspace.tsx`: Multi-pane container (Obsidian-style)
- `LeftSidebar.tsx`: Navigation, layer legend, dataset browser
- `RightSidebar.tsx`: Node details, conversation info
- `TopBar.tsx`: App header, commands
- `CommandPalette.tsx`: Quick actions (Ctrl/Cmd+P)

**Visualization Components:**
- `NetworkViz3D.tsx`: 3D graph renderer (React Three Fiber)
- `TimelineViz.tsx`: Timeline visualization
- `LayerDetailModal.tsx`: Layer information popup
- `NodeDetailsPanel.tsx`: Detailed node information

**Data Components:**
- `CounselChatBrowser.tsx`: Browse Counsel Chat dataset
- `DatasetSelector.tsx`: Choose dataset (ShareGPT, Counsel Chat, etc.)
- `DatasetConversationViewer.tsx`: View dataset conversations

### **Services** (`src/services/`)

1. **`conversationProcessor.ts`**: Core business logic
   - Processes new messages
   - Extracts markers via backend API
   - Manages conversation graph state
   - Provides analysis methods

2. **`markerExtractorBackend.ts`**: API client
   - Calls `/api/chat/extract-markers`
   - Handles streaming responses
   - Error handling and retries

3. **`conversationExport.ts`**: Import/export
   - Save conversations to JSON
   - Load conversations from backend
   - Export for analysis

### **Types** (`src/types/`)
TypeScript definitions:
- `domainGraph.ts`: Domain KG structure
- `userGraph.ts`: Conversation KG structure
- `layers.ts`: Layer organization types

### **Utils** (`src/utils/`)
- `layerOrganization.ts`: Pantheon layer utilities
- `graphLayouts.ts`: 3D layout algorithms

---

## 🔧 Backend Architecture (`backend/src/`)

### **Entry Point: `server.js`**
Express.js server that:
- Initializes services on startup
- Sets up API routes
- Loads domain graph
- Handles CORS and JSON parsing

**Initialization Flow:**
```
1. Load environment variables (.env)
2. Create GraphManager → loads domainKG-v2.json
3. Create ContextBuilder → uses GraphManager
4. Create LLMClient → uses OpenAI API key
5. Register routes
6. Start listening on port 3001
```

### **Routes** (`backend/src/routes/`)

1. **`graph.js`**: Graph operations
   - `GET /api/graph/domain` - Get domain graph
   - `GET /api/graph/conversations` - List saved conversations
   - `GET /api/graph/conversation/:id` - Get specific conversation
   - `POST /api/graph/conversation` - Save conversation

2. **`chat.js`**: Marker extraction
   - `POST /api/chat/extract-markers` - Extract markers from text
   - `POST /api/chat/extract-markers/stream` - Stream extraction

3. **`test.js`**: Dataset operations
   - `GET /api/test/browse-dataset` - Browse datasets (ShareGPT, Counsel Chat)
   - `POST /api/test/load-dataset` - Process and load conversations

### **Services** (`backend/src/`)

1. **`graphManager.js`**: Domain graph manager
   - Loads `domainKG-v2.json`
   - Provides node/edge access
   - Validates node IDs
   - Gets related nodes

2. **`contextBuilder.js`**: Context preparation
   - Auto-selects relevant domain nodes (keyword matching)
   - Builds system prompts for LLM
   - Formats domain context
   - Includes conversation history

3. **`llmClient.js`**: OpenAI API client
   - Calls GPT-4o-mini for marker extraction
   - Parses JSON responses
   - Validates markers
   - Supports streaming

4. **`loadShareGPT.js`**: ShareGPT dataset loader
   - Loads from Hugging Face or local file
   - Converts to Dual-KG format
   - Processes conversations (extracts markers)
   - Saves processed conversations

5. **`loadCounselChat.js`**: Counsel Chat dataset loader
   - Similar to ShareGPT loader
   - Handles Counsel Chat format
   - Topic filtering

---

## 🔄 Data Flow

### **Flow 1: Real-Time Chat Analysis**

```
User types message
    ↓
ChatPane → ConversationProcessor.processMessage()
    ↓
POST /api/chat/extract-markers
    ↓
Backend: ContextBuilder.buildExtractionContext()
    ↓
Backend: LLMClient.extractMarkers()
    ↓
OpenAI GPT-4o-mini API
    ↓
Markers returned (JSON)
    ↓
Frontend: Markers attached to utterance
    ↓
Conversation graph updated
    ↓
UI re-renders (Chat, Timeline, 3D Graph)
```

### **Flow 2: Dataset Batch Processing**

```
User clicks "Browse ShareGPT"
    ↓
GET /api/test/browse-dataset?dataset=sharegpt
    ↓
Backend: loadShareGPT.getAvailableConversations()
    ↓
Returns list of conversations
    ↓
User selects conversations
    ↓
POST /api/test/load-dataset
    ↓
Backend: loadShareGPT.loadAndProcessShareGPT()
    ↓
For each conversation:
  - Convert to Dual-KG format
  - Extract markers (LLM)
  - Save to backend/data/conversations/
    ↓
Frontend: Load processed conversations
    ↓
Display in DatasetViewerPane
```

### **Flow 3: 3D Graph Visualization**

```
GraphPane renders
    ↓
Loads domainGraph (from domainKG-v2.json)
    ↓
NetworkViz3D generates layout
    ↓
For each node:
  - Position based on dimension (Role, Stance, etc.)
  - Color from node.color
  - Size based on dimension
    ↓
Overlay conversation markers:
  - Find markers in conversationGraph
  - Map to domain nodes
  - Animate trajectory
    ↓
User clicks node
    ↓
setSelectedNodeId() → RightSidebar shows details
```

---

## 📊 Data Structures

### **Domain Graph** (`domainKG-v2.json`)
```json
{
  "version": "0.2.0",
  "nodes": [
    {
      "id": "role_seeker",
      "dimension": "Role",
      "label": "Help Seeker",
      "description": "...",
      "facets": { "power": "low", ... },
      "annotationHints": { ... },
      "evidenceSources": [ ... ],
      "color": "#5AB0FF",
      "status": "core"
    }
  ],
  "edges": [ ... ]
}
```

### **Conversation Graph** (in-memory, saved as JSON)
```json
{
  "conversationId": "conv_123",
  "userId": "user_123",
  "utterances": [
    {
      "id": "utt_1",
      "text": "I need help with...",
      "speaker": "human",
      "timestamp": "..."
    }
  ],
  "markers": [
    {
      "id": "marker_1",
      "utteranceId": "utt_1",
      "domainNodeId": "role_seeker",
      "confidence": 0.9,
      "extractedAt": "...",
      "manuallyVerified": false
    }
  ]
}
```

---

## 🎨 UI/UX Patterns

### **Obsidian-Inspired Workspace**
- **Multi-pane system**: Open multiple views simultaneously
- **Command palette**: Quick actions (Ctrl/Cmd+P)
- **Sidebars**: Left (navigation), Right (details)
- **Tabbed panes**: Switch between views

### **Visualization Styles**
1. **Pantheon Layers**: 3D concentric rings by dimension
2. **Timeline**: Linear flow with markers
3. **Network Graph**: Force-directed or layered layout

---

## 🔐 Security & Configuration

### **Environment Variables** (`.env`)
```
OPENAI_API_KEY=sk-...
PORT=3001
```

### **API Key Security**
- ✅ API key stored on backend only
- ✅ Frontend never sees API key
- ✅ All LLM calls go through backend

---

## 🚀 Key Features

1. **Real-Time Marker Extraction**: As you type, markers are detected
2. **Multi-View Analysis**: Same data, different perspectives
3. **Dataset Integration**: Load from ShareGPT, Counsel Chat
4. **3D Visualization**: Interactive domain graph exploration
5. **Pantheon Layout**: Archaeological-style layered visualization
6. **Conversation Management**: Save, load, switch between conversations

---

## 📝 File Organization

```
Dual-KG/
├── src/                    # Frontend
│   ├── AppObsidian.tsx    # Main app
│   ├── components/        # React components
│   ├── panes/            # Workspace views
│   ├── services/         # Business logic
│   ├── types/            # TypeScript types
│   └── data/             # Static data (domainKG-v2.json)
│
├── backend/               # Backend
│   ├── src/
│   │   ├── server.js      # Express server
│   │   ├── routes/       # API endpoints
│   │   ├── graphManager.js
│   │   ├── contextBuilder.js
│   │   ├── llmClient.js
│   │   ├── loadShareGPT.js
│   │   └── loadCounselChat.js
│   └── data/             # Data storage
│       ├── domainKG-v2.json
│       ├── sharegpt_dataset.json
│       └── conversations/
│
└── docs/                 # Documentation
```

---

## 🎯 Summary

**Dual-KG** is a research tool that:
1. **Extracts** relational markers from conversation text using LLM
2. **Visualizes** them in multiple ways (chat, timeline, 3D graph)
3. **Analyzes** patterns across conversations
4. **Manages** datasets and processed conversations

The architecture separates concerns:
- **Frontend**: UI, visualization, user interaction
- **Backend**: API, LLM integration, data processing
- **Data**: Domain ontology + conversation graphs

Everything revolves around the **dual knowledge graph** concept: the domain defines what to look for, the conversation graph tracks what was found.

