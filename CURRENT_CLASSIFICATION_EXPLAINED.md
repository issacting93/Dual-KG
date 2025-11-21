# Current Classification System: How It Works

**Date**: 2025-01-20  
**Status**: Heuristic-based classification (not LLM-based)

---

## 🎯 Overview

The system classifies roles in **two dimensions**:
1. **X-axis**: Assigned (Designer Intent) ←→ Emergent (User-Driven)
2. **Y-axis**: Instrumental (Task-focused) ←→ Affective (Relationship-focused)

---

## 📊 Current Classification Logic

### Step 1: Look Up Role in Role Matrix

```javascript
// Check if role exists in roleMatrix.json
const roleMatrixEntry = roleMatrix?.matrix?.find(r => r.roleId === roleId);
const constraint = roleMatrixEntry?.constraint;
```

**What happens**:
- Searches `roleMatrix.json` for the role ID
- If found: Uses constraint level and role family data
- If NOT found: Falls back to frequency-based heuristics

### Step 2: Calculate Assigned vs. Emergent Score (X-axis)

#### **Method A: Constraint Level** (if role found in matrix)

```javascript
if (constraint.level === 'high' || constraint.level === 'medium') {
  assignedScore = 0.7 + random(0.2)  // 0.7-0.9 (Assigned)
} else if (constraint.level === 'collapsed') {
  assignedScore = 0.1 + random(0.2)  // 0.1-0.3 (Emergent)
} else {
  assignedScore = 0.4 + random(0.2)  // 0.4-0.6 (Hybrid)
}
```

**Logic**:
- **High/Medium constraint** = Designer-intended roles (therapist, teacher) → **Assigned**
- **Collapsed constraint** = AI-only roles (perfect confidant) → **Emergent**
- **Low constraint** = Flexible roles (friend, helper) → **Hybrid**

#### **Method B: Frequency Analysis** (if role NOT in matrix)

```javascript
frequency = count / totalConversations

if (frequency > 0.5) {
  assignedScore = 0.6 + (frequency * 0.3)  // Common = likely assigned
} else {
  assignedScore = 0.3 + (frequency * 0.3)  // Rare = likely emergent
}
```

**Logic**:
- **High frequency** (>50% of conversations) = Common role → Likely **Assigned**
- **Low frequency** (<50%) = Rare role → Likely **Emergent**

**Classification**:
- `assignedScore > 0.7` → **"assigned"** (designer-intended)
- `assignedScore < 0.3` → **"emergent"** (user-driven)
- Otherwise → **"hybrid"**

### Step 3: Calculate Instrumental vs. Affective Score (Y-axis)

#### **Method A: Role Family** (if role found in matrix)

```javascript
const roleFamilyId = roleMatrixEntry.roleFamilyId;

if (roleFamilyId.includes('social_emotional') || 
    roleFamilyId.includes('relational')) {
  affectiveScore = 0.7 + random(0.2)  // 0.7-0.9 (Affective)
} else if (roleFamilyId.includes('task') || 
           roleFamilyId.includes('informational')) {
  affectiveScore = 0.1 + random(0.2)  // 0.1-0.3 (Instrumental)
} else {
  affectiveScore = 0.5  // Mixed
}
```

**Logic**:
- **Social/Emotional/Relational** families → **Affective** (relationship-focused)
- **Task/Informational** families → **Instrumental** (task-focused)
- Otherwise → **Mixed**

#### **Method B: Default** (if role NOT in matrix)

```javascript
affectiveScore = 0.5  // Default to middle (mixed)
```

**Classification**:
- `affectiveScore > 0.6` → **"affective"** (relationship-focused)
- `affectiveScore < 0.4` → **"instrumental"** (task-focused)
- Otherwise → **"mixed"**

---

## 🔍 Current Data Example

### Example: `move_self_disclose`

**Current Classification**:
```json
{
  "roleId": "move_self_disclose",
  "assignedScore": 0.78,
  "affectiveScore": 0.5,
  "origin": "assigned",
  "orientation": "mixed",
  "frequency": 0.6,
  "constraintLevel": null
}
```

**How it was classified**:
1. ✅ Role NOT found in `roleMatrix.json` → Uses **Method B (Frequency)**
2. **Assigned Score**: 
   - Frequency = 0.6 (appears in 60% of conversations)
   - Since frequency > 0.5 → `assignedScore = 0.6 + (0.6 * 0.3) = 0.78`
   - Result: **"assigned"** (because 0.78 > 0.7)
3. **Affective Score**:
   - No role family data → Default to `0.5`
   - Result: **"mixed"** (because 0.5 is between 0.4 and 0.6)

**Position**: X=0.78 (Assigned), Y=0.5 (Mixed) → **Top-Right quadrant**

---

## 📋 Current Markers and Their Classification

Based on your 5 conversations, here are the 6 roles detected:

| Role ID | Label | Assigned Score | Affective Score | Origin | Orientation | How Classified |
|---------|-------|---------------|-----------------|--------|-------------|----------------|
| `move_self_disclose` | Move Self Disclose | 0.78 | 0.5 | assigned | mixed | Frequency (0.6) → Assigned |
| `stance_vulnerable` | Stance Vulnerable | ~0.5 | 0.5 | hybrid | mixed | Frequency → Hybrid, Default affective |
| `role_skeptic` | Role Skeptic | ~0.5 | 0.5 | hybrid | mixed | Frequency → Hybrid, Default affective |
| `move_resist` | Move Resist | ~0.5 | 0.5 | hybrid | mixed | Frequency → Hybrid, Default affective |
| `pattern_dependency` | Pattern Dependency | ~0.5 | 0.5 | hybrid | mixed | Frequency → Hybrid, Default affective |
| (6th role) | ... | ... | ... | ... | ... | ... |

**Note**: Most roles are classified as **"hybrid"** and **"mixed"** because:
- They're NOT in `roleMatrix.json` (so no constraint/role family data)
- They use frequency-based fallback
- Frequency is moderate (0.4-0.6), so scores cluster around 0.5

---

## ⚠️ Current Limitations

### 1. **No Content Analysis**
- Classification doesn't read conversation text
- Doesn't understand context or meaning
- Only uses marker counts and metadata

### 2. **Limited Role Matrix Coverage**
- Current markers (`move_*`, `stance_*`, `pattern_*`) are NOT in `roleMatrix.json`
- They're from "Interaction Archaeology" domain, not "Emergent Social Roles"
- So they all use fallback frequency method

### 3. **Heuristic-Based, Not Semantic**
- Doesn't understand what "self-disclosure" means
- Doesn't know if it's more assigned or emergent
- Just uses frequency as a proxy

### 4. **Random Variation**
- Uses `Math.random()` for some scores
- Same role might get slightly different scores each time
- Not deterministic

### 5. **No LLM Classification**
- Doesn't use GPT to analyze conversation content
- Doesn't leverage semantic understanding
- Misses nuanced role distinctions

---

## 🎯 What This Means for Your Data

### Current Situation:
- ✅ **Markers extracted**: LLM successfully identified markers from conversations
- ⚠️ **Classification is generic**: Most roles classified as "hybrid/mixed" because:
  - They're not in `roleMatrix.json`
  - Frequency is moderate
  - No semantic analysis

### What You're Seeing:
- Roles positioned in **middle of the 2D space** (around 0.5, 0.5)
- Most roles labeled as **"hybrid"** and **"mixed"**
- Limited differentiation between roles

### Why:
- The classification system is designed for **"Emergent Social Roles"** domain
- Your current markers are from **"Interaction Archaeology"** domain
- They don't match the role matrix structure

---

## 🔄 To Get Better Classification

### Option 1: Process with Social Roles Domain
```bash
# Process conversations with social-roles domain
curl -X POST http://localhost:3001/api/graph/conversation/CONV_ID/process \
  -H "Content-Type: application/json" \
  -d '{"domainId": "social-roles"}'
```

This will extract markers that match the social roles domain KG, which should align better with `roleMatrix.json`.

### Option 2: Add Current Markers to Role Matrix
Add entries to `roleMatrix.json` for:
- `move_self_disclose`
- `stance_vulnerable`
- `role_skeptic`
- etc.

Then they'll use constraint-based classification instead of frequency fallback.

### Option 3: Implement LLM-Based Classification
Use GPT to analyze conversation content and classify roles semantically (future improvement).

---

## 📊 Classification Flow Diagram

```
Marker Extracted (e.g., "move_self_disclose")
    ↓
Look up in roleMatrix.json
    ↓
Found? ──No──→ Use Frequency Method
    │              ↓
   Yes         frequency = 0.6
    ↓          assignedScore = 0.6 + (0.6 * 0.3) = 0.78
Use Constraint Method    ↓
    ↓          Result: "assigned" (0.78 > 0.7)
Check constraint.level
    ↓
High/Medium → assignedScore = 0.7-0.9
Collapsed → assignedScore = 0.1-0.3
Low → assignedScore = 0.4-0.6
    ↓
Check roleFamilyId
    ↓
Social/Relational → affectiveScore = 0.7-0.9
Task/Info → affectiveScore = 0.1-0.3
Other → affectiveScore = 0.5
    ↓
Final Position: (assignedScore, affectiveScore)
```

---

## ✅ Summary

**Current Classification**:
- ✅ Works for roles in `roleMatrix.json` (uses constraint/role family)
- ⚠️ Falls back to frequency for roles NOT in matrix
- ⚠️ No semantic/content analysis
- ⚠️ Limited differentiation (most roles end up "hybrid/mixed")

**For Your Current Data**:
- Markers are from "Interaction Archaeology" domain
- They're NOT in `roleMatrix.json`
- So they use frequency-based fallback
- Results in generic "hybrid/mixed" classifications

**Next Steps**:
1. Test with social-roles domain to get better alignment
2. Or add current markers to role matrix
3. Or implement LLM-based classification (future)

---

**Last Updated**: 2025-01-20

