# Testing Dual-KG with Counsel Chat Dataset

**Dataset:** [Counsel Chat on Hugging Face](https://huggingface.co/datasets/nbertagnolli/counsel-chat)

This dataset contains 2,780 real therapy conversations, perfect for testing marker extraction and relational dynamics.

---

## Setup

### 1. Install Hugging Face Datasets

```bash
cd backend
npm install @huggingface/datasets
```

### 2. Make sure backend is running

```bash
cd backend
npm run dev
```

---

## Usage

### Option 1: Via API Endpoint

**Load and process sample conversations:**

```bash
curl -X POST http://localhost:3001/api/test/load-counsel-chat \
  -H "Content-Type: application/json" \
  -d '{"sampleSize": 10}'
```

**Response:**
```json
{
  "success": true,
  "count": 10,
  "conversations": [
    {
      "id": "counselchat_0",
      "title": "Do I have too many issues for counseling?",
      "topic": "depression",
      "markers": 3,
      "markersList": [
        {"nodeId": "role_seeker", "confidence": 0.9},
        {"nodeId": "stance_vulnerable", "confidence": 0.8},
        {"nodeId": "emotion_anxious", "confidence": 0.7}
      ]
    }
  ]
}
```

### Option 2: Direct Script

```bash
cd backend
node src/loadCounselChat.js 10
```

This will:
1. Load 10 conversations from Counsel Chat
2. Extract markers for each
3. Save to `backend/data/conversations/counselchat_sample_[timestamp].json`

---

## Example Conversations

The dataset includes real therapy questions like:

- **"Do I have too many issues for counseling?"**
  - Expected markers: `role_seeker`, `stance_vulnerable`, `emotion_anxious`

- **"Why do I feel like I don't belong anywhere?"**
  - Expected markers: `role_seeker`, `emotion_anxious`, `stance_vulnerable`

- **"How can I help my girlfriend?"**
  - Expected markers: `role_caretaker`, `move_self_disclose`

---

## What Gets Extracted

For each conversation, the system extracts:

1. **Roles**: How the user positions themselves
   - `role_seeker` - Seeking help
   - `role_caretaker` - Helping others
   - `role_skeptic` - Questioning

2. **Stances**: How they're relating
   - `stance_vulnerable` - Open, uncertain
   - `stance_defensive` - Protective
   - `stance_formal` - Professional tone

3. **Social Moves**: What they're doing
   - `move_self_disclose` - Sharing personal info
   - `move_challenge` - Questioning
   - `move_boundary` - Setting limits

4. **Emotions**: Affective state
   - `emotion_anxious` - Worried
   - `emotion_frustrated` - Irritated
   - `emotion_hopeful` - Optimistic

---

## Analyzing Results

### View in App

1. Process conversations via API
2. Import saved JSON files into the app
3. View in timeline or 3D network
4. Compare different conversation types

### Statistics

The script outputs:
- Total conversations processed
- Total markers extracted
- Average markers per conversation
- Marker distribution by type

---

## Sample Size Recommendations

- **Development/Testing**: 10-20 conversations
- **Demo**: 50 conversations
- **Full Analysis**: 100+ conversations (takes time due to API rate limits)

**Note:** Each conversation requires an API call, so processing 100 conversations takes ~2-3 minutes.

---

## Dataset Structure

Each conversation includes:
- `questionTitle` - Short question summary
- `questionText` - Full user question
- `answerText` - Therapist response
- `topic` - Category (depression, anxiety, etc.)
- `questionID` - Unique identifier

---

## Use Cases

1. **Validate Marker Extraction**
   - Test on real therapy conversations
   - Compare with human annotations
   - Identify edge cases

2. **Pattern Detection**
   - Find common role/stance combinations
   - Identify recurring patterns
   - Analyze topic-specific dynamics

3. **Demo Preparation**
   - Use real conversations for demos
   - Show diverse examples
   - Demonstrate system capabilities

---

## Troubleshooting

**Error: "Cannot find module @huggingface/datasets"**
- Run: `npm install @huggingface/datasets` in backend folder

**Error: "API key not configured"**
- Check `backend/.env` has `OPENAI_API_KEY`

**Rate limiting errors**
- Reduce `sampleSize`
- Add delays between API calls (already included)

---

**Ready to test!** 🧪

Start with 10 conversations to see how it works, then scale up.

