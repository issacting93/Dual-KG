# Testing Plan: Role Emergence Visualization System

**Date**: 2025-01-20  
**Goal**: Validate current system with real conversation data

---

## Pre-Testing Checklist

- [x] Backend server running on port 3001
- [x] Frontend server running on port 3000
- [x] API endpoints accessible
- [ ] At least 5 conversations processed with markers
- [ ] Role matrix data available

---

## Test Scenarios

### Test 1: Basic Data Flow

**Objective**: Verify conversations are processed and data flows correctly

**Steps**:
1. Open app: http://localhost:3000
2. Select a conversation from left sidebar
3. Click "⚡ Process" button
4. Wait for processing to complete
5. Check browser console for errors
6. Open Role Emergence Visualization
7. Verify data appears

**Expected Results**:
- ✅ Conversation processes successfully
- ✅ Markers are extracted
- ✅ API returns role data
- ✅ Visualizations display data

**Actual Results**:
- [ ] Notes: _______________

---

### Test 2: Role Space Visualization

**Objective**: Verify 2D mapping displays correctly

**Steps**:
1. Open Role Emergence Visualization
2. Select "Role Space" mode
3. Observe role positions
4. Hover over roles to see tooltips
5. Click on a role to select it
6. Check if roles are in expected quadrants

**Expected Results**:
- ✅ Roles appear in 2D space
- ✅ Quadrants are color-coded correctly
- ✅ Tooltips show role information
- ✅ Selection works
- ✅ Roles positioned logically (assigned roles on right, emergent on left)

**Actual Results**:
- [ ] Roles appear: Yes / No
- [ ] Positions make sense: Yes / No / Partially
- [ ] Issues: _______________

---

### Test 3: Tension Analysis

**Objective**: Verify tension metrics are calculated correctly

**Steps**:
1. Open Role Emergence Visualization
2. Select "Tension Analysis" mode
3. Select a role (if none available, note it)
4. Review asymmetry metrics
5. Check human-human vs. human-AI comparison
6. Review tension heatmap

**Expected Results**:
- ✅ Roles with high tension are available
- ✅ Metrics display correctly
- ✅ Comparison shows differences
- ✅ Heatmap shows tension levels

**Actual Results**:
- [ ] Roles available: Yes / No
- [ ] Metrics accurate: Yes / No / Unknown
- [ ] Issues: _______________

---

### Test 4: Karbandi Mapping

**Objective**: Verify 3D ring visualization works

**Steps**:
1. Open Role Emergence Visualization
2. Select "Karbandi Mapping" mode
3. Interact with 3D visualization (rotate, zoom)
4. Check if roles are in appropriate rings
5. Verify segment colors
6. Check role labels

**Expected Results**:
- ✅ 3D visualization loads
- ✅ Can rotate/zoom
- ✅ Roles positioned in rings
- ✅ Collapsed roles in outer rings
- ✅ Assigned roles in inner rings

**Actual Results**:
- [ ] Visualization loads: Yes / No
- [ ] Interactions work: Yes / No
- [ ] Ring positions logical: Yes / No
- [ ] Issues: _______________

---

### Test 5: Comparative Analysis

**Objective**: Verify human-human vs. human-AI comparison

**Steps**:
1. Open Role Emergence Visualization
2. Select "Comparison" mode
3. Try all three view modes (side-by-side, overlay, divergence)
4. Check divergence metrics
5. Verify collapsed roles are identified

**Expected Results**:
- ✅ All view modes work
- ✅ Divergence metrics display
- ✅ Collapsed roles identified
- ✅ Comparison shows meaningful differences

**Actual Results**:
- [ ] View modes work: Yes / No
- [ ] Divergence calculated: Yes / No
- [ ] Collapsed roles found: Yes / No
- [ ] Issues: _______________

---

### Test 6: API Endpoints

**Objective**: Verify all API endpoints return correct data

**Steps**:
1. Test each endpoint with curl or browser
2. Check response format
3. Verify data structure matches frontend expectations

**Endpoints to Test**:
```bash
# 1. Roles endpoint
curl http://localhost:3001/api/role-emergence/roles

# 2. Tension endpoint (replace roleId)
curl http://localhost:3001/api/role-emergence/tension/role_seeker

# 3. Karbandi mapping
curl http://localhost:3001/api/role-emergence/karbandi-mapping

# 4. Comparative analysis
curl http://localhost:3001/api/role-emergence/comparative

# 5. Trajectories (if user data available)
curl http://localhost:3001/api/role-emergence/trajectories/user123
```

**Expected Results**:
- ✅ All endpoints return 200 status
- ✅ Data structure matches TypeScript types
- ✅ No errors in responses
- ✅ Data makes sense

**Actual Results**:
- [ ] Endpoint 1: ✅ / ❌ Notes: _______
- [ ] Endpoint 2: ✅ / ❌ Notes: _______
- [ ] Endpoint 3: ✅ / ❌ Notes: _______
- [ ] Endpoint 4: ✅ / ❌ Notes: _______
- [ ] Endpoint 5: ✅ / ❌ Notes: _______

---

### Test 7: Edge Cases

**Objective**: Test error handling and edge cases

**Scenarios**:
1. **No conversations processed**
   - Expected: Helpful "No data" message
   - Actual: _______________

2. **Empty conversation (no markers)**
   - Expected: Handled gracefully
   - Actual: _______________

3. **API failure**
   - Expected: Error message shown
   - Actual: _______________

4. **Invalid role ID**
   - Expected: 404 or error message
   - Actual: _______________

5. **Large dataset (10+ conversations)**
   - Expected: Performance acceptable
   - Actual: _______________

---

## Data Collection

### Conversation Types to Test

- [ ] **Task-oriented**: User asking for help with specific task
- [ ] **Emotional support**: User sharing personal problems
- [ ] **Creative collaboration**: User brainstorming ideas
- [ ] **Information seeking**: User asking factual questions
- [ ] **Mixed**: Conversation with multiple interaction types

### Metrics to Record

For each conversation:
- **Processing time**: How long to extract markers
- **Markers extracted**: Number and types
- **Roles detected**: Which roles appear
- **Position accuracy**: Do roles appear in expected quadrants?
- **Tension scores**: Are they reasonable?

---

## Issues Log

### Critical Issues (Blockers)
1. _______________
2. _______________

### Medium Issues (Affects usability)
1. _______________
2. _______________

### Minor Issues (Polish)
1. _______________
2. _______________

---

## Test Results Summary

**Date**: _______________  
**Tester**: _______________  
**Conversations Tested**: _______  
**Visualizations Tested**: _______  

**Overall Status**:
- [ ] ✅ System works as expected
- [ ] ⚠️ Works with minor issues
- [ ] ❌ Major issues found

**Key Findings**:
1. _______________
2. _______________
3. _______________

**Recommendations**:
1. _______________
2. _______________
3. _______________

---

## Next Steps After Testing

Based on test results:

1. **If system works well**: Proceed to LLM-based classification
2. **If issues found**: Fix critical issues first
3. **If data quality poor**: Improve classification algorithms
4. **If performance issues**: Optimize before adding features

---

**Ready to test?** Follow the scenarios above and document your findings!

