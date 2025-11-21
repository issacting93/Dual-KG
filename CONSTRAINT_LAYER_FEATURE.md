# Constraint/Tension Layer Feature

**Date:** 2025-01-19  
**Feature:** Visualizing bounded personhood and role constraints in the 5×5 Role Matrix

---

## Overview

This feature adds a **constraint/tension layer** to the Role Matrix visualization, making visible the theoretical concept of "bounded personhood" and how it explains why emergent roles proliferate in human-AI interactions.

## Theoretical Foundation

Based on the paper "Emergent Social Roles in Human-AI Interactions: A Social Role Theory Perspective", this feature visualizes:

- **High Constraint:** Roles that are strongly constrained in human-human interaction (require ethical reciprocity, institutional boundaries)
- **Medium Constraint:** Roles with moderate boundaries
- **Low Constraint:** Roles with flexible boundaries
- **Collapsed:** Roles that are only possible in AI (would be role conflicts in human-human)

The key insight: Human-AI interactions lack the constraints (ethical reciprocity, mutual vulnerability, institutional boundaries) that limit role combinations in human-human relationships. This explains why emergent roles proliferate so wildly in AI-mediated conversations.

## Implementation

### 1. Type Definitions (`src/types/roleMatrix.ts`)

Added:
- `ConstraintLevel` type: `'high' | 'medium' | 'low' | 'collapsed'`
- `RoleType` type: `'constrained' | 'collapsed' | 'hybrid'`
- `ConstraintMetadata` interface with:
  - `level`: Constraint level
  - `type`: Role type classification
  - `isCollapsed`: Whether this represents a collapsed role
  - `constraintReason`: Explanation
  - `humanConstraints`: List of constraints that prevent this in human-human

### 2. Data Structure (`src/data/roleMatrix.json`)

Added `constraint` property to matrix roles. Examples:

- **Confidante** (collapsed): Represents unlimited emotional labor without reciprocity
- **Emotional Supporter** (high constraint, hybrid): Can exist in both but manifests differently
- **Task Planner** (low constraint): Common role with minimal constraints

### 3. Visualization (`src/components/visualization/RoleMatrixGrid.tsx`)

**New Features:**
- ✅ Toggle to show/hide constraint layer
- ✅ Filter by constraint level (all, collapsed, high, medium, low)
- ✅ Visual indicators:
  - Border colors based on constraint level
  - Dashed borders for collapsed roles
  - Background tints
  - Legend showing constraint levels
- ✅ Enhanced tooltips with constraint information
- ✅ Detailed constraint info in selected role panel

**Visual Encoding:**
- **Collapsed (Purple, Dashed):** `#8B5CF6` - AI-only roles
- **High Constraint (Red):** `#EF4444` - Strongly constrained
- **Medium Constraint (Orange):** `#F59E0B` - Moderately constrained
- **Low Constraint (Green):** `#10B981` - Weakly constrained

## Usage

1. **Open Role Matrix:** Navigate to the Role Matrix pane
2. **Toggle Constraint Layer:** Check "Show Constraint/Tension Layer"
3. **Filter Roles:** Use dropdown to filter by constraint level
4. **View Details:** Click on a role to see detailed constraint information
5. **Hover for Info:** Hover over roles to see constraint level in tooltip

## Example Roles with Constraints

### Collapsed Roles (AI-only)
- **Confidante:** Users can demand unlimited emotional labor without reciprocity

### High Constraint Roles
- **Emotional Supporter:** Requires boundaries and can cause burnout in humans

### Low Constraint Roles
- **Task Planner:** Common, low-stakes role with minimal ethical constraints

## Connection to Paper

This feature directly implements the theoretical framework from:
- **"Bounded Personhood" section:** Why constraints collapse in AI
- **"Role Compression/Collapse" concept:** Visualizing which roles are collapsed
- **Constraint comparison table:** Making the Human-Human vs Human-AI differences visible

## Future Enhancements

- [ ] Add constraint metadata to all 25 roles
- [ ] Show constraint evolution over time (temporal dimension)
- [ ] Highlight role combinations that would be conflicts in human-human
- [ ] Export constraint analysis for research
- [ ] Connect to conversation analysis (detect collapsed roles in real conversations)

---

**Related:**
- [[Emergent Social Roles in Human-AI Interactions - Social Role Theory Perspective]]
- [[Emergent Social Roles - Critical Feedback & Revision Notes]]
- Role Matrix Visualization Component

