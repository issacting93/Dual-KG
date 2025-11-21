# Constraint/Tension Layer Visualization Guide

**Date:** 2025-01-19  
**Feature:** Multiple visualization modes for exploring bounded personhood and role constraints

---

## Overview

The constraint/tension layer can be visualized in **multiple ways** to help understand how bounded personhood affects role formation in human-AI interactions. Each visualization mode reveals different aspects of the constraint landscape.

---

## Accessing the Visualizations

1. **Open Role Matrix Pane:** Navigate to the Role Matrix (5×5 Grid) pane
2. **Toggle View Mode:** Click "Constraint Layer Visualizations" button at the top
3. **Select Visualization Mode:** Choose from three visualization modes

---

## Visualization Modes

### 1. **Heatmap View** (Default)

**What it shows:**
- Constraint intensity as color saturation
- Each cell colored by constraint level with intensity based on constraint strength
- Quick visual scan of which roles are most/least constrained

**Visual Encoding:**
- **Color = Constraint Level:**
  - Purple = Collapsed (AI-only)
  - Red = High Constraint
  - Orange = Medium Constraint
  - Green = Low Constraint
- **Intensity = Constraint Strength:**
  - Brighter = Higher constraint intensity
  - Darker = Lower constraint intensity

**Use Cases:**
- Quick overview of constraint distribution
- Identifying patterns in constraint levels
- Comparing constraint intensity across role families

**Example:** A bright purple cell indicates a highly collapsed role (only possible in AI), while a dim green cell shows a weakly constrained role that exists in both contexts.

---

### 2. **3D Landscape View**

**What it shows:**
- Constraint as height (Z-axis) in a 3D landscape
- Interactive 3D visualization you can rotate and zoom
- Ground plane representing the base grid

**Visual Encoding:**
- **Height = Constraint Intensity:**
  - Taller bars = Higher constraint (collapsed/high)
  - Shorter bars = Lower constraint (low)
- **Color = Constraint Level:**
  - Same color scheme as heatmap
- **Position = Grid Location:**
  - X-axis = Psychological Function (column)
  - Z-axis = Role Family (row)

**Use Cases:**
- Understanding constraint as a "landscape" or "terrain"
- Seeing constraint peaks (collapsed roles) and valleys (low constraint roles)
- Spatial understanding of constraint distribution
- Interactive exploration of the constraint space

**Controls:**
- **Rotate:** Click and drag
- **Zoom:** Scroll wheel
- **Pan:** Right-click and drag (or middle mouse button)

**Example:** Purple peaks represent collapsed roles that "tower" above the landscape, showing they're only possible in the unconstrained AI context.

---

### 3. **Comparison View**

**What it shows:**
- Side-by-side comparison: Human-Human (constrained) vs Human-AI (collapsed/unconstrained)
- Direct visual contrast of what's possible in each context

**Visual Encoding:**
- **Left Panel (Human-Human):**
  - Shows constrained roles (high, medium, low)
  - Grayed out cells = roles that don't exist or are problematic
  - Solid borders = constrained boundaries
- **Right Panel (Human-AI):**
  - Shows collapsed roles (purple/dashed)
  - All roles visible (constraints removed)
  - Dashed borders = collapsed boundaries

**Use Cases:**
- Understanding what roles are impossible in human-human
- Seeing the "expansion" of role space in AI context
- Teaching/explaining the bounded personhood concept
- Identifying which roles are "new" to AI context

**Key Insight:** The comparison makes visible the theoretical claim that AI removes constraints, allowing role combinations that would be ethically problematic or impossible in human relationships.

---

## Constraint Levels Explained

### **Collapsed (Purple, Dashed)**
- **Meaning:** Only possible in AI context
- **Why:** Would be role conflict or ethically problematic in human-human
- **Example:** Confidante role where user demands unlimited emotional labor without reciprocity

### **High Constraint (Red)**
- **Meaning:** Strongly constrained in human-human
- **Why:** Requires ethical reciprocity, institutional boundaries, mutual vulnerability
- **Example:** Emotional Supporter - can cause burnout, requires boundaries

### **Medium Constraint (Orange)**
- **Meaning:** Moderately constrained
- **Why:** Some boundaries exist but are flexible
- **Example:** Roles that require negotiation but aren't strictly prohibited

### **Low Constraint (Green)**
- **Meaning:** Weakly constrained
- **Why:** Minimal ethical or institutional boundaries
- **Example:** Task Planner - common, low-stakes role

---

## Interpreting the Visualizations

### Patterns to Look For

1. **Clusters of Collapsed Roles:**
   - If you see many purple cells clustered together, that role family × psychological function intersection tends to produce AI-only roles
   - Suggests this combination is particularly constrained in human-human contexts

2. **Constraint Gradients:**
   - Look for smooth transitions from high to low constraint
   - May indicate natural role evolution paths

3. **Isolated High Constraint:**
   - Single red/orange cells surrounded by green
   - Suggests this specific role is uniquely constrained

4. **Comparison View Patterns:**
   - Many purple cells in Human-AI panel = many roles only possible with AI
   - Empty cells in Human-Human panel = roles that don't exist in constrained context

---

## Technical Details

### Color Scheme
```typescript
const CONSTRAINT_COLORS = {
  'collapsed': '#8B5CF6',  // Purple
  'high': '#EF4444',       // Red
  'medium': '#F59E0B',     // Orange
  'low': '#10B981'         // Green
};
```

### Intensity Mapping
```typescript
const CONSTRAINT_INTENSITY = {
  'collapsed': 1.0,  // 100% intensity
  'high': 0.8,       // 80% intensity
  'medium': 0.5,     // 50% intensity
  'low': 0.2         // 20% intensity
};
```

---

## Integration with Paper

These visualizations directly implement concepts from:
- **"Bounded Personhood" section:** Visualizing why constraints collapse
- **"Role Compression/Collapse" concept:** Showing collapsed roles
- **Constraint comparison table:** Making Human-Human vs Human-AI differences visible

---

## Future Enhancements

- [ ] **Temporal Animation:** Show constraint evolution over time
- [ ] **Role Trajectory Visualization:** Animate role transitions with constraint changes
- [ ] **Export Options:** Save visualizations as images/PDFs
- [ ] **Custom Color Schemes:** User-selectable color palettes
- [ ] **Statistical Overlays:** Show constraint distribution statistics
- [ ] **Interactive Filtering:** Filter by specific constraint properties
- [ ] **Comparison with Real Data:** Overlay actual conversation data showing which roles appear

---

## Usage Tips

1. **Start with Heatmap:** Get overview of constraint distribution
2. **Explore in 3D:** Rotate and zoom to understand spatial relationships
3. **Compare Contexts:** Use comparison view to see the difference
4. **Click Roles:** Get detailed constraint information in any view
5. **Switch Modes:** Different modes reveal different insights

---

**Related:**
- [[CONSTRAINT_LAYER_FEATURE.md]] - Feature implementation details
- [[Emergent Social Roles in Human-AI Interactions - Social Role Theory Perspective]] - Theoretical foundation
- Role Matrix Grid Component - Standard grid view

