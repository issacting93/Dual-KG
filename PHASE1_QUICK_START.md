# Phase 1 Testing: Quick Start

**Status**: ✅ You have 5 conversations already processed with markers!

---

## 🚀 Quick Test (5 minutes)

### Step 1: Open the App
👉 **http://localhost:3000**

### Step 2: Open Role Emergence Visualization
1. Press **`Ctrl/Cmd + P`** (Command Palette)
2. Type: **"Open Role Emergence Visualization"**
3. Press Enter

### Step 3: Test All 4 Modes

Click through each mode button at the top:

1. **Role Space** - Should show roles in 2D space
2. **Tension Analysis** - Should show tension metrics
3. **Karbandi Mapping** - Should show 3D rings
4. **Comparison** - Should show human-human vs. human-AI

### Step 4: Check for Errors

**Browser Console** (`F12` → Console tab):
- [ ] No red errors
- [ ] Some warnings are OK

**Network Tab** (`F12` → Network tab):
- [ ] `/api/role-emergence/roles` → 200 OK
- [ ] `/api/role-emergence/karbandi-mapping` → 200 OK
- [ ] `/api/role-emergence/comparative` → 200 OK

---

## ✅ Success Criteria

- [ ] All 4 visualization modes load
- [ ] Can see roles/data in visualizations
- [ ] Can interact (hover, click, rotate)
- [ ] No critical errors

---

## 📊 Current Data Status

- **Conversations**: 5 available
- **Markers**: Already extracted (1-3 per conversation)
- **Roles**: Should appear in visualizations

**Note**: Current markers are from "Interaction Archaeology" domain (moves, stances, patterns). For "Emergent Social Roles" domain, you'd need to process with `domainId: "social-roles"`.

---

## 🐛 If You See Issues

### "No data" in visualizations
→ Check if API returns data:
```bash
curl http://localhost:3001/api/role-emergence/roles | jq 'length'
```

### Roles don't appear
→ The current conversations have markers like `move_self_disclose`, `stance_vulnerable`, etc. These are not "roles" in the role emergence sense. You may need to:
1. Process conversations with the social-roles domain, OR
2. The visualization should still work with any markers

### API errors
→ Check backend logs:
```bash
tail -f backend.log
```

---

## 📝 Document Findings

After testing, note:
- ✅ What works
- ⚠️ What seems off
- ❌ Any errors

Then we can move to Phase 2 or fix issues!

---

**Ready?** Open http://localhost:3000 and test! 🚀

