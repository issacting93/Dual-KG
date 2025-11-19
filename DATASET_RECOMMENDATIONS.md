# Better Dataset Sources for Visualization

## Current Dataset
- **Counsel Chat** (`nbertagnolli/counsel-chat`): 2,780 therapy conversations
  - Good for: Emotional states, vulnerability, help-seeking
  - Limitations: Only human-therapist, not human-AI interactions

## Recommended Hugging Face Datasets

### 1. **Human-AI Interaction Datasets**

#### **ShareGPT** (`anon8231489123/ShareGPT_Vicuna_unfiltered`)
- **Size**: Millions of conversations
- **Type**: Human-AI conversations (ChatGPT, Claude, etc.)
- **Why Better**: Actual human-AI interactions, diverse topics, shows real user behaviors
- **Link**: https://huggingface.co/datasets/anon8231489123/ShareGPT_Vicuna_unfiltered

#### **OpenAssistant Conversations** (`OpenAssistant/oasst1`)
- **Size**: 161,443 messages
- **Type**: Human-AI assistant conversations
- **Why Better**: Structured conversations, role annotations, diverse interaction patterns
- **Link**: https://huggingface.co/datasets/OpenAssistant/oasst1

#### **Alpaca-GPT4** (`tatsu-lab/alpaca_gpt4`)
- **Size**: 52K instruction-following conversations
- **Type**: Human-AI instruction interactions
- **Why Better**: Shows how users guide/control AI, good for "prompting" moves
- **Link**: https://huggingface.co/datasets/tatsu-lab/alpaca_gpt4

### 2. **Conversation Analysis Datasets**

#### **DailyDialog** (`daily_dialog`)
- **Size**: 13,118 conversations
- **Type**: Daily conversations with emotion labels
- **Why Better**: Pre-labeled emotions, stances, social moves
- **Link**: https://huggingface.co/datasets/daily_dialog

#### **Empathetic Dialogues** (`empathetic_dialogues`)
- **Size**: 24,850 conversations
- **Type**: Emotional support conversations
- **Why Better**: Emotion labels, empathy markers, good for stance analysis
- **Link**: https://huggingface.co/datasets/empathetic_dialogues

#### **PersonaChat** (`bavard/personachat_truecased`)
- **Size**: 164,356 utterances
- **Type**: Persona-based conversations
- **Why Better**: Shows role-playing, identity performance, stance shifts
- **Link**: https://huggingface.co/datasets/bavard/personachat_truecased

### 3. **Social Interaction Datasets**

#### **ConvAI2** (`conv_ai_2`)
- **Size**: 19,907 conversations
- **Type**: Engaging conversations with personality
- **Why Better**: Personality markers, social roles, relationship building
- **Link**: https://huggingface.co/datasets/conv_ai_2

#### **BlendedSkillTalk** (`blended_skill_talk`)
- **Size**: 4,500 conversations
- **Type**: Multi-skill conversations (empathy, knowledge, personality)
- **Why Better**: Shows different interaction modes, role switching
- **Link**: https://huggingface.co/datasets/blended_skill_talk

## Best Options for Your Visualization

### **Top Recommendation: ShareGPT**
- ✅ Real human-AI conversations
- ✅ Massive scale (millions)
- ✅ Diverse interaction patterns
- ✅ Shows actual user behaviors with AI
- ⚠️ May need filtering for quality

### **Second Choice: OpenAssistant**
- ✅ Structured format
- ✅ Role annotations included
- ✅ Good quality control
- ✅ Diverse topics
- ⚠️ Smaller than ShareGPT

### **For Emotion/Stance Analysis: Empathetic Dialogues**
- ✅ Pre-labeled emotions
- ✅ Empathy markers
- ✅ Good for stance detection
- ⚠️ Not human-AI, but good for training

## Implementation Notes

To switch datasets, you'll need to:

1. **Update `loadCounselChat.js`** to load from new dataset
2. **Adapt data format** - each dataset has different structure
3. **Update filtering** - different metadata fields
4. **Test marker extraction** - ensure your LLM prompts work with new data

## Quick Start: ShareGPT

```javascript
// Example: Load ShareGPT dataset
const response = await fetch(
  'https://datasets-server.huggingface.co/rows?dataset=anon8231489123%2FShareGPT_Vicuna_unfiltered&config=default&split=train&offset=0&length=100'
);
```

The dataset structure is:
```json
{
  "conversations": [
    {"from": "human", "value": "..."},
    {"from": "gpt", "value": "..."}
  ]
}
```

This maps well to your `utterances` format with `speaker: 'human' | 'ai'`.

