# Visualization Improvements - Lines & Connections

**Date:** 2025-11-17  
**Status:** ✅ Enhanced edge and connection visibility

---

## What Was Improved

### 1. Edge Lines (Connections Between Nodes)

**Before:**
- Gray color (#888) - hard to see
- Low opacity (0.3) - very faint
- Same thickness for all edges
- No distinction by edge type

**After:**
- **Color-coded by edge type:**
  - 🟢 **Green** (`#4ade80`) - `LEADS_TO` relationships (positive, directional)
  - 🔴 **Red** (`#f87171`) - `CONFLICTS_WITH` relationships (conflicts)
  - 🔵 **Blue** (`#60a5fa`) - `CO_OCCURS_WITH` relationships (co-occurrence)
  - 🟣 **Purple** (`#a78bfa`) - `IS_TYPE_OF` relationships (hierarchy)
- **Higher opacity** (0.7-0.8) - much more visible
- **Variable thickness** based on edge weight
- **Thicker default lines** (2-4px) for better visibility

### 2. User Trajectory (Conversation Path)

**Before:**
- Bright green (#00ff00) but thin (2px)
- Could be hard to follow

**After:**
- **Brighter cyan-green** (`#00ff88`) - more visible
- **Thicker line** (4px) - easier to follow
- **Higher opacity** (0.9) - stands out clearly

### 3. Node Spheres

**Before:**
- Small minimum size
- Subtle glow

**After:**
- **Larger minimum size** (0.6 base scale) - easier to see
- **Outer glow ring** - adds depth and visibility
- **Enhanced emissive glow** - nodes stand out more
- **Text outline** - labels more readable

### 4. Lighting

**Before:**
- Basic 2-point lighting
- Could be dim

**After:**
- **Enhanced ambient light** (0.6 intensity)
- **Brighter point lights** (1.2 intensity)
- **Additional top light** - better overall illumination
- **Better contrast** - edges and nodes more visible

---

## Visual Legend

### Edge Types:
- 🟢 **Green lines** = `LEADS_TO` (e.g., "vulnerable stance leads to self-disclosure")
- 🔴 **Red lines** = `CONFLICTS_WITH` (e.g., "defensive conflicts with vulnerable")
- 🔵 **Blue lines** = `CO_OCCURS_WITH` (e.g., "seeker role co-occurs with vulnerable stance")
- 🟣 **Purple lines** = `IS_TYPE_OF` (e.g., "dependency pattern is type of role")

### Line Thickness:
- Thicker lines = Higher edge weight (stronger relationship)
- Thinner lines = Lower edge weight (weaker relationship)

### User Trajectory:
- **Bright cyan-green line** = Path through nodes activated in conversation
- Shows how the conversation flows through the domain graph

---

## Technical Details

### Edge Rendering:
```typescript
// Color and opacity based on edge type
LEADS_TO: Green (#4ade80), opacity 0.8, thickness 2-4px
CONFLICTS_WITH: Red (#f87171), opacity 0.8, thickness 2-4px
CO_OCCURS_WITH: Blue (#60a5fa), opacity 0.7, thickness 1.5-3px
IS_TYPE_OF: Purple (#a78bfa), opacity 0.7, thickness 2-3px
```

### Node Rendering:
- Base scale: 0.6 (minimum visible size)
- Heat-based scaling: +0.4 for active nodes
- Glow ring: +0.15 radius with 0.25 opacity
- Enhanced emissive intensity: 0.4-1.0 based on marker frequency

---

## Result

**Much more visible connections!** 🎉

- Edges are now clearly visible with color coding
- Easy to distinguish relationship types
- User trajectory stands out prominently
- Nodes are more prominent and readable
- Better overall visual clarity

---

## Next Steps (Optional)

If you want even more visibility:

1. **Add arrows** to show edge direction (for LEADS_TO)
2. **Add edge labels** showing relationship type
3. **Add hover tooltips** with edge details
4. **Add edge animation** (pulsing or flowing)
5. **Add edge selection** (click to highlight path)

Let me know if you'd like any of these additional enhancements!

