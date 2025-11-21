# Conversation Classification System

**Current Implementation**: Heuristic-based classification with LLM marker extraction

---

## Overview: Two-Stage Classification

### Stage 1: Marker Extraction (LLM-Based)
**What**: Identifies relational markers from conversation text  
**How**: GPT-4o-mini analyzes text against Domain Knowledge Graph  
**Output**: Array of markers (roles, stances, moves, emotions, patterns)

### Stage 2: Role Emergence Classification (Heuristic-Based)
**What**: Positions roles in 2D space (Assigned vs. Emergent × Instrumental vs. Affective)  
**How**: Analyzes markers using constraint levels, role families, and frequency patterns  
**Output**: Role emergence data with positions, frequencies, and tensions

---

## Stage 1: Marker Extraction Pipeline

### 1. Conversation Processing

**Input**: Raw conversation (utterances from human and AI)

**Process**:
```javascript
// For CounselChat (single user message)
userMessage = conversation.utterances.find(u => u.speaker === 'human')?.text

// For ShareGPT (multi-turn)
combinedHumanText = humanUtterances.map(u => u.text).join('\n\n')
```

### 2. Context Building

**`ContextBuilder.buildExtractionContext()`**:
- **Auto-selects relevant domain nodes** based on message content
- **Builds system prompt** describing the Domain Knowledge Graph
- **Creates user message** with conversation text

**System Prompt** (from `contextBuilder.js`):
```
You are an interaction archaeology tool analyzing relational dynamics in human-AI conversations.

You have access to a Domain Knowledge Graph containing:
- **Roles**: Ways users position themselves (Help Seeker, Expert, Peer, Skeptic, Caretaker)
- **Stances**: Relational postures (Vulnerable, Defensive, Playful, Formal, Evaluative)
- **Social Moves**: Specific interaction behaviors (Self-Disclosure, Challenge, Boundary Setting, etc.)
- **Emotions**: Emotional states (Anxious, Frustrated, Hopeful, Amused)
- **Patterns**: Recurring dynamics (Dependency, Resistance, Parent-Child, Game Playing)

Your task:
1. Analyze user messages for relational markers
2. Only use markers from the provided domain ontology
3. Assign confidence scores (0.0-1.0) based on evidence strength
4. Be conservative - only mark what's clearly present

Output format: JSON array of { nodeId, confidence }
```

### 3. LLM Extraction

**`LLMClient.extractMarkers()`**:
- **Model**: GPT-4o-mini
- **Temperature**: 0.3 (low for consistency)
- **Format**: JSON object with `{ "markers": [...] }`
- **Validation**: Filters out markers not in domain graph

**Example Output**:
```json
{
  "markers": [
    { "nodeId": "role_seeker", "confidence": 0.8 },
    { "nodeId": "stance_vulnerable", "confidence": 0.7 },
    { "nodeId": "emotion_anxious", "confidence": 0.6 }
  ]
}
```

### 4. Marker Storage

Markers are attached to conversations:
```javascript
{
  id: "marker_<conversationId>_<timestamp>_<index>",
  utteranceId: "<utterance-id>",
  domainNodeId: "role_seeker",
  confidence: 0.8,
  extractedAt: "2025-01-20T...",
  manuallyVerified: false
}
```

---

## Stage 2: Role Emergence Classification

### Current Classification Logic (`roleEmergenceAnalysis.js`)

#### Step 1: Aggregate Markers by Role

```javascript
// Count occurrences of each role across conversations
roleCounts[roleId] = number of times this role appears
roleActivation[roleId] = array of { timestamp, confidence, conversationId }
```

#### Step 2: Determine Assigned vs. Emergent Score (X-axis)

**Primary Method**: Constraint Level from Role Matrix

```javascript
if (constraint.level === 'high' || constraint.level === 'medium') {
  assignedScore = 0.7-0.9  // Assigned (designer-intended)
} else if (constraint.level === 'collapsed') {
  assignedScore = 0.1-0.3  // Emergent (AI-only, user-driven)
} else {
  assignedScore = 0.4-0.6  // Hybrid (mixed)
}
```

**Fallback Method**: Frequency Analysis
```javascript
// If no constraint data available
frequency = count / totalConversations
if (frequency > 0.5) {
  assignedScore = 0.6 + (frequency * 0.3)  // Common = likely assigned
} else {
  assignedScore = 0.3 + (frequency * 0.3)  // Rare = likely emergent
}
```

**Classification**:
- `assignedScore > 0.7` → **Assigned** (designer-intended)
- `assignedScore < 0.3` → **Emergent** (user-driven)
- Otherwise → **Hybrid**

#### Step 3: Determine Instrumental vs. Affective Score (Y-axis)

**Method**: Role Family ID from Role Matrix

```javascript
if (roleFamilyId.includes('social_emotional') || 
    roleFamilyId.includes('relational')) {
  affectiveScore = 0.7-0.9  // Affective (relationship-focused)
} else if (roleFamilyId.includes('task') || 
           roleFamilyId.includes('informational')) {
  affectiveScore = 0.1-0.3  // Instrumental (task-focused)
} else {
  affectiveScore = 0.5  // Mixed
}
```

**Classification**:
- `affectiveScore > 0.6` → **Affective** (relationship-focused)
- `affectiveScore < 0.4` → **Instrumental** (task-focused)
- Otherwise → **Mixed**

#### Step 4: Calculate Additional Metrics

**Frequency**:
```javascript
frequency = count / totalConversations
// How often this role appears across all conversations
```

**Activation Strength**:
```javascript
avgConfidence = average of all marker confidences for this role
activationStrength = min(1, frequency * avgConfidence)
// How strongly this role is activated when it appears
```

**Stability**:
```javascript
timeSpan = lastTimestamp - firstTimestamp
stability = min(1, (count / timeSpan) * 1000000)
// How consistently this role appears over time
```

**Tension Score**:
```javascript
if (constraint.level === 'collapsed') {
  tensionScore = 0.8  // High tension (AI-only roles)
} else if (constraint.level === 'high') {
  tensionScore = 0.6  // Medium tension
} else {
  tensionScore = 0.3  // Low tension
}
```

---

## Current Limitations

### 1. **Heuristic-Based Classification**

**Problem**: Classification relies on:
- Pre-defined constraint levels in `roleMatrix.json`
- Role family IDs (string matching)
- Simple frequency calculations

**Impact**: 
- May not accurately reflect actual conversation patterns
- Doesn't analyze conversation content deeply
- Limited to roles already in the role matrix

### 2. **No Content Analysis**

**Problem**: Classification doesn't analyze:
- Actual conversation text content
- User behavior patterns
- Contextual cues
- Temporal dynamics within conversations

**Impact**:
- Can't detect truly emergent roles not in the matrix
- May misclassify roles based on surface-level heuristics
- Doesn't capture role evolution within a conversation

### 3. **Static Role Matrix Dependency**

**Problem**: Classification depends on `roleMatrix.json` having:
- Constraint metadata for each role
- Role family IDs
- Pre-defined role definitions

**Impact**:
- New roles not in matrix can't be classified
- Roles without constraint data get default scores
- Can't discover completely novel roles

### 4. **No LLM-Based Role Detection**

**Problem**: Role emergence classification doesn't use LLM to:
- Analyze conversation content for role patterns
- Detect assigned vs. emergent from context
- Identify instrumental vs. affective from language

**Impact**:
- Less accurate classification
- Can't leverage semantic understanding
- Misses nuanced role distinctions

---

## Example Classification Flow

### Example Conversation:
```
Human: "I'm really struggling with this problem. Can you help me understand it?"
AI: "I'd be happy to help. What specific aspect are you finding difficult?"
Human: "I just feel so overwhelmed and don't know where to start."
```

### Stage 1: Marker Extraction
```json
{
  "markers": [
    { "nodeId": "role_seeker", "confidence": 0.9 },
    { "nodeId": "stance_vulnerable", "confidence": 0.8 },
    { "emotion_anxious", "confidence": 0.7 }
  ]
}
```

### Stage 2: Role Classification

**For `role_seeker`**:

1. **Check Role Matrix**:
   - `roleMatrixEntry.roleFamilyId` = `"task_oriented_roles"`
   - `roleMatrixEntry.constraint.level` = `"low"`

2. **Calculate Assigned Score**:
   - Constraint level = "low" → `assignedScore = 0.4-0.6` (hybrid)
   - Since it's a common role → `assignedScore = 0.6`

3. **Calculate Affective Score**:
   - Role family = "task_oriented" → `affectiveScore = 0.1-0.3` (instrumental)
   - `affectiveScore = 0.2`

4. **Result**:
   - **Position**: X=0.6 (slightly assigned), Y=0.2 (instrumental)
   - **Quadrant**: Bottom-Right (Assigned + Instrumental) = Safe Zone
   - **Origin**: Hybrid
   - **Orientation**: Instrumental

---

## Data Sources

### 1. Domain Knowledge Graph
- **Location**: `backend/data/domainKG-v2.json` or `socialRolesDomainKG.json`
- **Contains**: All available roles, stances, moves, emotions, patterns
- **Used for**: Marker extraction (LLM validates against this)

### 2. Role Matrix
- **Location**: `backend/data/roleMatrix.json`
- **Contains**: 
  - Role families and psychological functions
  - Constraint levels (collapsed, high, medium, low)
  - Role metadata
- **Used for**: Classification heuristics

### 3. Processed Conversations
- **Location**: `backend/data/conversations/*.json`
- **Contains**: Conversations with extracted markers
- **Used for**: Role emergence analysis

---

## Classification Accuracy

### Current Accuracy Estimates:

| Classification Aspect | Method | Estimated Accuracy |
|----------------------|--------|-------------------|
| **Marker Detection** | LLM (GPT-4o-mini) | ~75-85% |
| **Assigned vs. Emergent** | Constraint heuristics | ~60-70% |
| **Instrumental vs. Affective** | Role family matching | ~65-75% |
| **Frequency Calculation** | Simple counting | ~90%+ |
| **Tension Metrics** | Constraint-based | ~50-60% |

**Overall**: The system is functional but could be significantly improved with:
- LLM-based role classification
- Content analysis
- Better heuristics
- Machine learning models

---

## Future Improvements

### 1. **LLM-Based Role Classification** (High Priority)
```javascript
// Instead of heuristics, use LLM to classify:
const classification = await llmClient.classifyRole({
  roleId: "role_seeker",
  conversationText: "...",
  markers: [...],
  domainGraph: domainGraph
});

// Returns: { assignedScore, affectiveScore, reasoning }
```

### 2. **Content Analysis** (High Priority)
- Analyze conversation text for role indicators
- Detect language patterns (formal vs. casual, emotional vs. factual)
- Identify role transitions within conversations

### 3. **Pattern-Based Classification** (Medium Priority)
- Learn from conversation patterns
- Cluster similar role usages
- Identify role combinations and transitions

### 4. **Temporal Analysis** (Medium Priority)
- Track role evolution within conversations
- Detect role shifts and triggers
- Analyze role stability over time

### 5. **User Behavior Analysis** (Low Priority)
- Analyze user interaction patterns
- Detect role-seeking behaviors
- Identify role negotiation patterns

---

## Current Classification Summary

**What Works**:
- ✅ Marker extraction (LLM-based, reasonably accurate)
- ✅ Basic role positioning (using constraint levels)
- ✅ Frequency and activation calculations
- ✅ Integration with role matrix data

**What Needs Improvement**:
- ⚠️ Assigned vs. Emergent classification (too heuristic)
- ⚠️ Instrumental vs. Affective classification (too simplistic)
- ⚠️ Tension metrics (not based on actual conversation analysis)
- ⚠️ No discovery of novel roles
- ⚠️ Limited temporal analysis

**Next Steps**:
1. Implement LLM-based role classification
2. Add content analysis for better positioning
3. Improve tension metrics with conversation analysis
4. Add role discovery capabilities

---

**Last Updated**: 2025-01-20

