# Test Now: Step-by-Step Guide

**Time**: 15 minutes  
**Goal**: Validate the role emergence visualization system

---

## ✅ Pre-Flight Check

1. **Backend running?**
   ```bash
   curl http://localhost:3001/health
   ```
   Should return: `{"status":"ok",...}`

2. **Frontend running?**
   Open: http://localhost:3000
   Should see the app interface

3. **Conversations available?**
   - You have 5 conversation files in `backend/data/conversations/`
   - They may or may not have markers yet

---

## 🚀 Quick Test (5 minutes)

### Step 1: Process a Conversation via UI

1. **Open the app**: http://localhost:3000
2. **Find a conversation** in the left sidebar
3. **Click "⚡ Process"** button next to it
4. **Wait** for processing (10-30 seconds)
5. **Check** for success message or marker count

**What to look for**:
- ✅ Processing completes without errors
- ✅ Marker count increases
- ✅ No error toasts

### Step 2: Test API Endpoint

```bash
# Test if role emergence data is available
curl http://localhost:3001/api/role-emergence/roles | jq 'length'

# If returns 0, you need to process more conversations
# If returns > 0, you have data!
```

### Step 3: Open Visualization

1. **Press** `Ctrl/Cmd + P` (Command Palette)
2. **Type**: "Open Role Emergence Visualization"
3. **Select** the option
4. **Check** if data appears

**What to look for**:
- ✅ Roles appear in Role Space
- ✅ Can switch between visualization modes
- ✅ No console errors

---

## 📊 What to Test

### Test 1: Role Space (2D Mapping)
- [ ] Roles appear as dots in 2D space
- [ ] Quadrants are color-coded (Safe, Warm, Cautious, Danger)
- [ ] Hover shows role name
- [ ] Click selects role
- [ ] Roles positioned logically (assigned on right, emergent on left)

### Test 2: Tension Analysis
- [ ] Can select a role
- [ ] Asymmetry metrics display
- [ ] Human-Human vs. Human-AI comparison shows
- [ ] Tension heatmap displays
- [ ] Risk level assessment shown

### Test 3: Karbandi Mapping
- [ ] 3D rings display
- [ ] Can rotate/zoom
- [ ] Roles positioned in rings
- [ ] Legend shows ring meanings
- [ ] Role labels visible

### Test 4: Comparison View
- [ ] Side-by-side view works
- [ ] Overlay view works
- [ ] Divergence view works
- [ ] Collapsed roles identified
- [ ] Divergence metrics calculated

---

## 🐛 Common Issues & Quick Fixes

### Issue: "No data" or empty visualizations

**Check 1**: Are conversations processed?
```bash
# Check if conversations have markers
curl http://localhost:3001/api/graph/conversations | jq '.[0].markers | length'
```

**Fix**: Process at least one conversation via UI

**Check 2**: Does API return data?
```bash
curl http://localhost:3001/api/role-emergence/roles
```

**If empty `[]`**: Need to process conversations first

### Issue: Roles in unexpected positions

**This is expected** with current heuristic classification. Document which roles seem wrong for future improvement.

### Issue: Backend errors

**Check logs**:
```bash
tail -f backend.log
```

**Common causes**:
- OpenAI API key not set
- Network issues
- Invalid conversation format

---

## 📝 Test Results Template

**Date**: _______________  
**Conversations Processed**: _______  
**Roles Detected**: _______  

### Visualization Status
- [ ] Role Space: ✅ / ❌
- [ ] Tension Analysis: ✅ / ❌
- [ ] Karbandi Mapping: ✅ / ❌
- [ ] Comparison: ✅ / ❌

### Issues Found
1. _______________
2. _______________

### What Works Well
1. _______________
2. _______________

### Classification Accuracy
- Roles in expected quadrants: ___ / ___
- Tension metrics reasonable: Yes / No / Unknown
- Positions make sense: Yes / No / Partially

---

## 🎯 Next Steps Based on Results

### If Everything Works ✅
→ Proceed to implement LLM-based classification

### If Issues Found ⚠️
→ Document issues and fix critical ones first

### If Data Quality Poor 📊
→ Note which roles are misclassified for algorithm improvement

---

## 💡 Pro Tips

1. **Start with one conversation** - Don't process all at once
2. **Check browser console** - Look for errors (F12)
3. **Check backend logs** - `tail -f backend.log`
4. **Test with different conversation types** - Emotional, task-oriented, mixed
5. **Document everything** - What works, what doesn't, what's confusing

---

**Ready?** Start with Step 1 above!

