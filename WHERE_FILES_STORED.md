# Where Processed Conversations Are Stored

## Location

**Directory:**
```
AI-Design/Dual-KG/backend/data/conversations/
```

**Full Path:**
```
/Users/zac/Documents/Documents-it/Obsidian-Notes/AI-Design/Dual-KG/backend/data/conversations/
```

## File Naming

**Format:** `counselchat_sample_<timestamp>.json`

**Example:**
```
counselchat_sample_1734451200000.json
```

The timestamp is generated using `Date.now()` when the file is saved.

---

## When Files Are Saved

### ✅ Saved to Disk:
- When using `loadAndProcessCounselChat()` with topic filtering or sample size
- Files are saved after all conversations are processed
- Location is logged to console: `📁 Saved to: <path>`

### ❌ NOT Saved to Disk:
- When using `loadSpecificConversations()` (by questionID)
  - This function only returns data, doesn't save files
  - Data is returned via API response only

---

## File Structure

Each saved file contains an array of conversation objects:

```json
[
  {
    "conversationId": "counselchat_0",
    "userId": undefined,
    "utterances": [...],
    "markers": [...],
    "metadata": {
      "title": "...",
      "topic": "...",
      "questionID": 123,
      "createdAt": "...",
      "updatedAt": "..."
    }
  },
  ...
]
```

---

## Check if Files Exist

**In terminal:**
```bash
ls -la "/Users/zac/Documents/Documents-it/Obsidian-Notes/AI-Design/Dual-KG/backend/data/conversations/"
```

**Or navigate to:**
```
AI-Design/Dual-KG/backend/data/conversations/
```

---

## Note

If the directory is empty, it means:
1. Processing hasn't completed yet (still running)
2. You're using `loadSpecificConversations()` which doesn't save files
3. Processing failed before saving

Check the backend console logs for the save message:
```
📁 Saved to: /path/to/file.json
```

