# Testing Guide - Option 1: Test Everything

**Goal:** Validate the entire Dual-KG system end-to-end  
**Time:** ~20 minutes

---

## Part 1: Test Basic Chat (5 minutes)

### Step 1.1: Verify Backend is Running

**Check backend status:**
```bash
curl http://localhost:3001/health
```

**Expected response:**
```json
{
  "status": "ok",
  "domainGraph": {
    "loaded": true,
    "nodes": 24,
    "edges": 7
  }
}
```

**If backend is not running:**
```bash
cd backend
npm run dev
```

---

### Step 1.2: Verify Frontend is Running

**Open browser:** http://localhost:3000

**Check for:**
- ✅ Green "✓ Backend Connected" badge (top right)
- ✅ Chat interface on the left
- ✅ Timeline/3D view on the right
- ✅ Statistics cards at the top

**If frontend is not running:**
```bash
# From project root
npm run dev
```

---

### Step 1.3: Test Message Sending

**Test Case 1: Vulnerable/Seeking Help**
1. Type: "I'm really frustrated with this problem and don't know what to do"
2. Press Enter
3. **Expected:**
   - Message appears in chat
   - Markers appear below (e.g., `emotion_frustrated`, `role_seeker`, `stance_vulnerable`)
   - Success toast notification
   - Timeline view updates
   - Statistics update

**Test Case 2: Skeptical/Challenging**
1. Type: "I'm not sure I believe that. Can you prove it?"
2. Press Enter
3. **Expected:**
   - Markers like `role_skeptic`, `move_challenge`

**Test Case 3: Playful/Experimental**
1. Type: "Let's see what happens if we try this crazy idea!"
2. Press Enter
3. **Expected:**
   - Markers like `stance_playful`, `move_test_limits`

---

### Step 1.4: Test Timeline View

1. Click "Timeline" button (if not already selected)
2. **Check:**
   - ✅ Messages appear in chronological order
   - ✅ Markers are visible below each message
   - ✅ Human messages on right, AI on left
   - ✅ Marker colors match node types

---

### Step 1.5: Test 3D Network View

1. Click "3D Network" button
2. **Check:**
   - ✅ Domain graph nodes visible (colored spheres)
   - ✅ Nodes arranged by type (layers)
   - ✅ User trajectory visible (green line)
   - ✅ Can rotate/zoom with mouse
   - ✅ Nodes glow based on marker frequency

**Interactions:**
- Left-click + drag: Rotate
- Right-click + drag: Pan
- Scroll: Zoom

---

### Step 1.6: Test Export/Import

**Export:**
1. Click "📥 Export Conversation" button
2. **Expected:** JSON file downloads
3. **Check file:** Should contain conversation data

**Import:**
1. Click "📤 Import Conversation" button
2. Select the exported file
3. **Expected:**
   - Conversation loads
   - All messages visible
   - All markers visible
   - Success toast notification

---

## Part 2: Test with Counsel Chat (10 minutes)

### Step 2.1: Install Dependencies

```bash
cd backend
npm install
```

**Expected:** Installs `@huggingface/datasets` package

---

### Step 2.2: Process Sample Conversations

**Option A: Using curl**
```bash
curl -X POST http://localhost:3001/api/test/load-counsel-chat \
  -H "Content-Type: application/json" \
  -d '{"sampleSize": 10}'
```

**Option B: Using test script**
```bash
chmod +x TEST_COUNSEL_CHAT.sh
./TEST_COUNSEL_CHAT.sh
```

**Expected output:**
- Processing messages in backend terminal
- JSON response with conversation summaries
- Files saved to `backend/data/conversations/`

**Note:** Takes 1-2 minutes (10 API calls)

---

### Step 2.3: Import and Visualize

1. **Find saved file:**
   ```bash
   ls -la backend/data/conversations/
   ```
   Look for: `counselchat_sample_[timestamp].json`

2. **Import in app:**
   - Click "📤 Import Conversation"
   - Navigate to `backend/data/conversations/`
   - Select the JSON file
   - **Expected:** Conversation loads with all markers

3. **Visualize:**
   - Check timeline view
   - Check 3D network view
   - Verify markers are correct

---

## Part 3: Identify Issues

### Common Issues to Check

**Backend Issues:**
- [ ] API key errors
- [ ] Rate limiting
- [ ] Missing dependencies
- [ ] Port conflicts

**Frontend Issues:**
- [ ] Markers not appearing
- [ ] Timeline not updating
- [ ] 3D view not loading
- [ ] Export/import failing
- [ ] Toast notifications not showing

**Data Issues:**
- [ ] Incorrect markers extracted
- [ ] Missing markers
- [ ] Low confidence scores
- [ ] Wrong node IDs

---

## Part 4: Fix Issues

### If Markers Don't Appear

**Check:**
1. Browser console (F12) for errors
2. Backend logs for API errors
3. Network tab for failed requests
4. API key is valid

**Fix:**
- Verify `OPENAI_API_KEY` in `backend/.env`
- Check backend is running
- Check frontend can reach backend

### If 3D View Doesn't Load

**Check:**
1. Browser console for Three.js errors
2. Check if WebGL is enabled
3. Try different browser

**Fix:**
- Update browser
- Enable WebGL
- Check for GPU drivers

### If Import/Export Fails

**Check:**
1. File format is valid JSON
2. File structure matches expected format
3. Browser console for errors

**Fix:**
- Validate JSON structure
- Check file permissions
- Try different file

---

## Testing Checklist

### Basic Functionality
- [ ] Backend health check works
- [ ] Frontend loads correctly
- [ ] Backend status badge shows "Connected"
- [ ] Can send messages
- [ ] Markers appear for messages
- [ ] Timeline view works
- [ ] 3D network view works
- [ ] Export works
- [ ] Import works
- [ ] Toast notifications appear

### Counsel Chat Integration
- [ ] Dependencies installed
- [ ] Can load dataset
- [ ] Can process conversations
- [ ] Markers extracted correctly
- [ ] Files saved correctly
- [ ] Can import processed conversations
- [ ] Visualizations work with imported data

### Edge Cases
- [ ] Empty message handling
- [ ] Very long messages
- [ ] Special characters
- [ ] Multiple rapid messages
- [ ] Backend disconnection handling
- [ ] Invalid import file handling

---

## Expected Results

**After testing, you should have:**
- ✅ Working chat interface
- ✅ Markers extracted correctly
- ✅ Timeline visualization working
- ✅ 3D network visualization working
- ✅ 10 processed Counsel Chat conversations
- ✅ Export/import working
- ✅ List of any issues found

---

## Next Steps After Testing

1. **If issues found:** Fix them first
2. **If everything works:** Move to Option 2 (Polish visualizations)
3. **Document findings:** Note what works well, what needs improvement

---

**Ready to start testing?** Let's go! 🧪

