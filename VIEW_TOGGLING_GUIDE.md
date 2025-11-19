# View Toggling & Data Loading Guide

**Date:** 2025-11-17  
**Status:** ✅ Implemented

---

## How to Toggle Views

### Method 1: Command Palette (Recommended)

1. **Press `Ctrl/Cmd + P`** to open command palette
2. **Type** the view name:
   - "chat" → Open Chat Pane
   - "timeline" → Open Timeline Pane
   - "graph" → Open 3D Graph Pane
3. **Press Enter** to open

### Method 2: Multiple Panes

- You can have **multiple panes open at once**
- Each pane appears as a **tab** at the top
- **Click tabs** to switch between panes
- **Click ×** on a tab to close that pane

### Method 3: Keyboard Shortcuts (Future)

- `Ctrl/Cmd + 1` - Chat view
- `Ctrl/Cmd + 2` - Timeline view
- `Ctrl/Cmd + 3` - Graph view

---

## How to Load Conversations from Backend

### Automatic Loading

Conversations are **automatically loaded** when:
- Backend connects
- App starts (if backend is already connected)

### Manual Loading

1. **Click "🔄 Load from Backend"** button in left sidebar
2. Or use **Command Palette** (`Ctrl/Cmd + P`) → "Load Conversations from Backend"

### Loading a Specific Conversation

1. **Click on a conversation** in the left sidebar
2. The conversation loads and all panes update
3. You'll see a success toast notification

---

## Left Sidebar Features

### Conversations List

Shows:
- **Current Conversation** (at top)
- **All saved conversations** from backend
- **Metadata** for each:
  - Title
  - Utterance count
  - Marker count
  - Last updated

### Actions

- **+ New Conversation** - Create a fresh conversation
- **🔄 Load from Backend** - Refresh conversation list
- **📤 Import File** - Import from local JSON file

---

## Backend API Endpoints

### List Conversations
```
GET /api/graph/conversations
```

**Response:**
```json
{
  "success": true,
  "count": 3,
  "conversations": [
    {
      "id": "counselchat_q0",
      "conversationId": "counselchat_q0",
      "title": "Do I have too many issues for counseling?",
      "updatedAt": "2025-11-17T16:35:22.933Z",
      "utteranceCount": 2,
      "markerCount": 1,
      "topic": "depression"
    }
  ]
}
```

### Load Conversation
```
GET /api/graph/conversation/:conversationId
```

**Response:**
```json
{
  "conversationId": "counselchat_q0",
  "utterances": [...],
  "markers": [...],
  "metadata": {...}
}
```

---

## Workflow Examples

### Example 1: Switch Between Conversations

1. Click a conversation in left sidebar
2. All panes update automatically
3. Continue working with new conversation

### Example 2: Compare Two Conversations

1. Open Timeline pane (Command Palette → "timeline")
2. Load first conversation
3. Open another Timeline pane (Command Palette → "timeline")
4. Load second conversation
5. Compare side-by-side

### Example 3: Analyze Multiple Views

1. Open Chat pane
2. Open Timeline pane
3. Open 3D Graph pane
4. Switch between tabs to see different views
5. All show the same conversation data

---

## Current Features

✅ **View Toggling** - Multiple panes with tabs  
✅ **Conversation Loading** - From backend automatically  
✅ **Conversation Switching** - Click to load  
✅ **Auto-refresh** - Conversations load on backend connect  
✅ **Metadata Display** - Shows utterance/marker counts  
✅ **Command Palette** - Quick access to all features

---

## Tips

1. **Use Command Palette** for quick view switching (`Ctrl/Cmd + P`)
2. **Keep multiple panes open** to see different views simultaneously
3. **Click conversations** in sidebar to switch quickly
4. **Use "Load from Backend"** to refresh the list after processing new conversations

---

**Everything is ready to use!** 🚀

Refresh your browser and try:
- `Ctrl/Cmd + P` → "Open 3D Graph Pane"
- Click "🔄 Load from Backend" in sidebar
- Click a conversation to load it

