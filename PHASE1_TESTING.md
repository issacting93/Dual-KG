# Phase 1 Testing: Basic Functionality

**Time**: 10 minutes  
**Goal**: Verify system works end-to-end

---

## ✅ Step 1: Process 2-3 Conversations (5 min)

### Option A: Via UI (Recommended)

1. **Open the app**: http://localhost:3000
2. **Look in left sidebar** for conversations
3. **Click "⚡ Process"** button next to each conversation
4. **Wait** for each to complete (10-30 seconds each)
5. **Check** for success message showing marker count

**What to look for**:
- ✅ Processing completes without errors
- ✅ Success message shows marker count > 0
- ✅ No error toasts appear

### Option B: Via API (For Testing)

```bash
# Get list of available conversations
curl http://localhost:3001/api/graph/conversations | jq '.[0:3] | .[].conversationId'

# Process conversation 1 (replace CONVERSATION_ID)
curl -X POST http://localhost:3001/api/graph/conversation/CONVERSATION_ID/process \
  -H "Content-Type: application/json" \
  -d '{"domainId": "interaction"}' | jq '.markersCount'

# Process conversation 2
# Process conversation 3
```

**Expected Result**: Each returns `{"success": true, "markersCount": N}` where N > 0

---

## ✅ Step 2: Open Role Emergence Visualization (1 min)

1. **Press** `Ctrl/Cmd + P` (Command Palette)
2. **Type**: "Open Role Emergence Visualization"
3. **Press Enter** or click the option
4. **Wait** for pane to open

**What to look for**:
- ✅ Pane opens without errors
- ✅ Visualization area is visible
- ✅ Mode buttons appear at top

---

## ✅ Step 3: Verify All 4 Modes Load (3 min)

### Mode 1: Role Space (2D Mapping)
1. **Click** "Role Space" button (or it may be default)
2. **Check**:
   - [ ] 2D coordinate system visible
   - [ ] Quadrants labeled (Safe, Warm, Cautious, Danger)
   - [ ] Roles appear as dots/nodes
   - [ ] Can hover over roles (tooltip appears)
   - [ ] Can click roles (selection works)

**Expected**: Roles positioned in 2D space based on assigned/emergent and instrumental/affective scores

### Mode 2: Tension Analysis
1. **Click** "Tension Analysis" button
2. **Check**:
   - [ ] Visualization loads
   - [ ] Can select a role (if roles available)
   - [ ] Asymmetry metrics display
   - [ ] Human-Human vs. Human-AI comparison shows
   - [ ] Tension heatmap displays

**Expected**: Shows tension metrics for selected role, comparison between contexts

### Mode 3: Karbandi Mapping
1. **Click** "Karbandi Mapping" button
2. **Check**:
   - [ ] 3D rings display
   - [ ] Can rotate view (mouse drag)
   - [ ] Can zoom (scroll)
   - [ ] Roles positioned in rings
   - [ ] Legend shows ring meanings
   - [ ] Role labels visible

**Expected**: 3D concentric rings with roles positioned by stability/acceptability

### Mode 4: Comparison
1. **Click** "Comparison" button
2. **Check**:
   - [ ] Side-by-side view works
   - [ ] Can switch to overlay view (if available)
   - [ ] Can switch to divergence view (if available)
   - [ ] Collapsed roles identified
   - [ ] Divergence metrics calculated

**Expected**: Comparison between human-human and human-AI role landscapes

---

## ✅ Step 4: Check for Errors (1 min)

### Browser Console
1. **Open** Developer Tools (`F12` or `Cmd+Option+I`)
2. **Go to** Console tab
3. **Check** for:
   - ❌ Red errors
   - ⚠️ Yellow warnings (some are OK)
   - ✅ No critical errors

### Network Tab
1. **Go to** Network tab
2. **Refresh** the visualization
3. **Check** API calls:
   - ✅ `/api/role-emergence/roles` returns 200
   - ✅ `/api/role-emergence/karbandi-mapping` returns 200
   - ✅ `/api/role-emergence/comparative` returns 200
   - ❌ No 500 errors

### Backend Logs
```bash
# Check backend logs for errors
tail -20 backend.log
```

**What to look for**:
- ❌ No critical errors
- ⚠️ Warnings are OK (e.g., "No conversations found")
- ✅ Processing messages appear

---

## 📝 Test Results Checklist

### Processing
- [ ] Conversation 1 processed successfully
- [ ] Conversation 2 processed successfully
- [ ] Conversation 3 processed successfully
- [ ] Markers extracted (> 0 per conversation)

### Visualization
- [ ] Role Emergence pane opens
- [ ] Role Space mode loads
- [ ] Tension Analysis mode loads
- [ ] Karbandi Mapping mode loads
- [ ] Comparison mode loads

### Errors
- [ ] No console errors
- [ ] No API errors (500s)
- [ ] No backend crashes
- [ ] No frontend crashes

### Data
- [ ] Roles appear in visualizations
- [ ] Can interact with visualizations
- [ ] Data makes sense (even if positions seem off)

---

## 🐛 Common Issues & Quick Fixes

### Issue: "No data" in visualizations
**Fix**: Process at least one conversation first

### Issue: Roles don't appear
**Check**: 
```bash
curl http://localhost:3001/api/role-emergence/roles | jq 'length'
```
If 0, need to process more conversations

### Issue: API returns 500 error
**Check backend logs**:
```bash
tail -f backend.log
```

### Issue: Visualization doesn't load
**Check browser console** for JavaScript errors

---

## 📊 Document Your Findings

After completing Phase 1, note:

**✅ What Works**:
1. _______________
2. _______________

**⚠️ Issues Found**:
1. _______________
2. _______________

**📝 Notes**:
- Roles detected: _______
- Processing time: _______
- Any errors: _______

---

## ✅ Phase 1 Complete!

If all 4 modes load and you can see data, **Phase 1 is successful!**

**Next**: Move to Phase 2 (Data Validation) or document findings first.

---

**Ready?** Start with Step 1 above! 🚀

