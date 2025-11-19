# How Markers/Tags Are Added to Conversations

## Overview
Markers are **relational tags** extracted from conversation text that identify roles, stances, social moves, emotions, and patterns from the Domain Knowledge Graph. They're added automatically using LLM-based extraction.

---

## Process Flow

### 1. **Input: User Message**
- Human utterance text is received
- For batch processing (ShareGPT/Counsel Chat), all human utterances are combined

### 2. **Context Building** (`ContextBuilder`)
- **Auto-selects relevant domain nodes** based on:
  - Keyword matching (extracts meaningful words >3 chars, excludes stop words)
  - Recent conversation history (last 5 messages)
  - Previously activated markers (temporal relevance)
  - Falls back to baseline nodes if no matches found

- **Builds system prompt** that includes:
  - Task description (analyze relational dynamics)
  - Available domain nodes (filtered by relevance)
  - Recent conversation context
  - Output format instructions

### 3. **LLM Extraction** (`LLMClient.extractMarkers`)
- Calls **OpenAI GPT-4o-mini** (or GPT-4) with:
  - System prompt (from ContextBuilder)
  - User message to analyze
  - Domain graph for validation
  - Temperature: 0.3 (consistent JSON)
  - Response format: JSON object

- **LLM analyzes** the message and returns:
  ```json
  {
    "markers": [
      { "nodeId": "role_seeker", "confidence": 0.8 },
      { "nodeId": "stance_vulnerable", "confidence": 0.7 }
    ]
  }
  ```

### 4. **Validation & Filtering**
- Validates markers against domain graph:
  - ✅ `nodeId` exists in domain graph
  - ✅ `confidence` is a number between 0.0-1.0
  - Invalid markers are filtered out

### 5. **Marker Creation**
Each valid marker becomes a `MarkerOccurrence`:
```javascript
{
  id: `marker_${conversationId}_${timestamp}_${index}`,
  utteranceId: firstHumanUtterance.id,
  sourceUtteranceIds: [/* all human utterance IDs */], // For ShareGPT
  domainNodeId: marker.nodeId, // e.g., "role_seeker"
  confidence: marker.confidence, // 0.0-1.0
  extractedAt: new Date().toISOString(),
  manuallyVerified: false
}
```

### 6. **Attachment to Conversation**
- Markers are added to `conversation.markers[]`
- For batch processing: attached to first human utterance
- For real-time: attached to the specific utterance being processed

---

## Two Processing Modes

### **A. Real-Time Processing** (Live conversations)
**Location**: `src/services/conversationProcessor.ts`

1. User sends message → `processMessage()` called
2. Utterance created
3. If `speaker === 'human'`:
   - Build context from last 5 messages
   - Call backend API: `POST /api/chat/extract-markers`
   - Backend uses `ContextBuilder` + `LLMClient`
   - Markers returned and attached to utterance
4. Conversation graph updated

### **B. Batch Processing** (Dataset loading)
**Location**: `backend/src/loadShareGPT.js`, `backend/src/loadCounselChat.js`

1. Load dataset (ShareGPT or Counsel Chat)
2. Convert to Dual-KG format
3. For each conversation:
   - Combine all human utterances
   - Build extraction context
   - Extract markers via `LLMClient.extractMarkers()`
   - Attach markers to first human utterance
   - Save processed conversation to file

---

## Key Components

### `ContextBuilder` (`backend/src/contextBuilder.js`)
- **Auto-selects** relevant domain nodes (keyword matching + temporal relevance)
- **Formats** domain context for LLM prompt
- **Builds** complete extraction context

### `LLMClient` (`backend/src/llmClient.js`)
- **Calls OpenAI API** (GPT-4o-mini)
- **Parses JSON response** (handles multiple formats)
- **Validates** markers against domain graph
- **Streaming support** for real-time UI

### `GraphManager` (`backend/src/graphManager.js`)
- Provides domain graph access
- Validates node IDs
- Gets related nodes for context

---

## Example Flow

```
User message: "I'm really struggling with this problem and don't know what to do..."

1. ContextBuilder auto-selects:
   - role_seeker (keyword: "struggling", "don't know")
   - stance_vulnerable (keyword: "struggling")
   - emotion_anxious (keyword: "struggling")

2. LLM receives:
   System: "You are an interaction archaeology tool... Available markers: role_seeker: Help Seeker, stance_vulnerable: Vulnerable/Open..."
   User: "Analyze: 'I'm really struggling...'"

3. LLM returns:
   { "markers": [
       { "nodeId": "role_seeker", "confidence": 0.9 },
       { "nodeId": "stance_vulnerable", "confidence": 0.8 }
     ] }

4. Markers created:
   - marker_conv123_1234567890_0 → role_seeker (0.9)
   - marker_conv123_1234567890_1 → stance_vulnerable (0.8)

5. Attached to conversation.markers[]
```

---

## Configuration

- **Model**: `gpt-4o-mini` (configurable in `llmClient.js`)
- **Temperature**: 0.3 (for consistent JSON)
- **Max tokens**: 1000
- **Auto-select**: Enabled by default (can be disabled)
- **Context window**: Last 5 messages for real-time, all human utterances for batch

---

## Notes

- **Markers are conversation-level** for batch processing (ShareGPT combines all human text)
- **Markers are utterance-level** for real-time processing
- **Confidence scores** indicate how certain the LLM is about the marker
- **Manual verification** flag allows human reviewers to correct/validate markers
- **Invalid markers** are silently filtered (must exist in domain graph)

