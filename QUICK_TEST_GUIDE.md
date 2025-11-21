# Quick Test Guide: Role Emergence Visualization

**Goal**: Test the system with real data in 15 minutes

---

## Step 1: Check What Data You Have (2 min)

```bash
# Check if conversations have markers
cd backend/data/conversations
ls -la *.json

# Check one conversation for markers
cat counselchat_questionIDs_1763397325333.json | jq '.markers | length'
```

**Expected**: Conversations should have a `markers` array with at least some entries.

---

## Step 2: Verify Backend is Running (1 min)

```bash
# Check backend health
curl http://localhost:3001/health

# Test role emergence endpoint
curl http://localhost:3001/api/role-emergence/roles | jq '.[0:3]'
```

**Expected**: 
- Health check returns `{"status":"ok",...}`
- Roles endpoint returns array (may be empty if no processed conversations)

---

## Step 3: Process a Conversation (5 min)

### Option A: Via UI (Easiest)

1. Open http://localhost:3000
2. In left sidebar, find a conversation
3. Click the "⚡ Process" button
4. Wait for processing (10-30 seconds)
5. Check for success message

### Option B: Via API (For Testing)

```bash
# Get list of conversations
curl http://localhost:3001/api/graph/conversations | jq '.[0].conversationId'

# Process a conversation (replace CONVERSATION_ID)
curl -X POST http://localhost:3001/api/graph/conversation/CONVERSATION_ID/process \
  -H "Content-Type: application/json" \
  -d '{"domainId": "interaction"}' | jq '.markersCount'
```

**Expected**: Returns `{"success": true, "markersCount": N}`

---

## Step 4: Test Visualizations (5 min)

1. **Open Role Emergence Visualization**:
   - Press `Ctrl/Cmd + P`
   - Type "Open Role Emergence Visualization"
   - Or click menu item

2. **Test Each Mode**:
   - **Role Space**: Should show roles in 2D space
   - **Tension Analysis**: Click a role to see metrics
   - **Karbandi Mapping**: 3D rings with roles
   - **Comparison**: Human-Human vs. Human-AI

3. **Check for Issues**:
   - Empty visualizations? → No data processed yet
   - Errors in console? → Check backend logs
   - Roles in wrong positions? → Classification issue

---

## Step 5: Document Findings (2 min)

**Quick Checklist**:
- [ ] At least 1 conversation processed
- [ ] API returns role data
- [ ] Role Space shows roles
- [ ] Tension Analysis works
- [ ] Karbandi Mapping displays
- [ ] Comparison view works

**Issues Found**:
1. _______________
2. _______________

**What Works Well**:
1. _______________
2. _______________

---

## Common Issues & Quick Fixes

### Issue: "No data" in visualizations
**Fix**: Process at least one conversation first

### Issue: API returns empty array `[]`
**Fix**: 
- Check if conversations have markers: `jq '.markers' conversation.json`
- If no markers, process the conversation
- Check backend logs for errors

### Issue: Roles in unexpected positions
**Expected**: This is normal with heuristic classification
**Note**: Document which roles seem wrong for future LLM improvement

### Issue: Backend errors
**Fix**: 
- Check `backend.log` for details
- Verify OpenAI API key is set
- Check backend is running: `curl http://localhost:3001/health`

---

## Test Data Recommendations

**Good Test Conversations**:
- ✅ Emotional support conversations (should show affective roles)
- ✅ Task-oriented conversations (should show instrumental roles)
- ✅ Mixed conversations (should show role transitions)

**To Find Good Conversations**:
- Look for conversations with personal language → affective roles
- Look for conversations asking for help → instrumental roles
- Look for conversations with multiple topics → role transitions

---

## Next Steps After Testing

1. **If everything works**: Proceed to LLM-based classification
2. **If issues found**: Document and fix critical issues first
3. **If data quality poor**: Note which roles are misclassified

---

**Ready?** Start with Step 1 and work through each step!

