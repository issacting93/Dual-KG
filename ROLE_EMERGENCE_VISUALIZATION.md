# Role Emergence Visualization System

## Overview

This document describes the comprehensive visualization system for analyzing emergent social roles in human-AI interactions, based on the research paper "Emergent Social Roles in Human–AI Interactions: A Social Role Theory Perspective."

## Core Visualizations

### 1. Role Emergence Space (2D Mapping)

**Concept**: Two-axis mapping showing role positions based on:
- **X-axis**: Designer Intent (Assigned) ←→ User-Driven (Emergent)
- **Y-axis**: Instrumental (Task-focused) ←→ Affective (Relationship-focused)

**Quadrants**:
- **Bottom-Right (Assigned + Instrumental)**: Safe Zone (Green) - "Functioning as designed"
- **Top-Right (Assigned + Affective)**: Warm Zone (Yellow) - "Designed for emotional connection"
- **Bottom-Left (Emergent + Instrumental)**: Cautious Zone (Blue) - "Creative repurposing"
- **Top-Left (Emergent + Affective)**: Danger Zone (Red) - "Emotional attachment beyond design"

**Visual Properties**:
- **Node Size**: Frequency/prevalence of role in interactions
- **Node Color**: 
  - Blue = Assigned roles (designer intent)
  - Orange = Emergent roles (user-driven)
  - Purple = Hybrid (both assigned and emergent)
- **Glow Intensity**: Strength of role activation (how much conversation time spent in this role)
- **Trajectories**: Animated paths showing role migration over time

**Use Cases**:
- Individual user view: Shows single user's role constellation over time
- Aggregate view: Density heatmap of where all users' roles cluster
- Reveals most common role migrations and unexpected "attractor states"

### 2. Tension Asymmetry Lens

**Concept**: Side-by-side network graphs comparing the same role in human-human vs. human-AI context.

**Visual Encoding**:
- **Edge Types**:
  - Solid bidirectional arrows (⟷): Reciprocal relationship properties
  - Solid unidirectional arrows (→): One-way relationship properties
  - Dashed arrows (⤍): Weak or simulated properties
  - X-marked dashed arrows (⤍⃠): Absent properties
- **Edge Colors**:
  - Green: Healthy, balanced exchanges
  - Yellow: Asymmetric but manageable
  - Red: Problematic asymmetries (exploitation risk)
- **Node Properties**:
  - Human nodes: Organic, irregular shapes (showing individual variability)
  - AI nodes: Geometric, perfect shapes (showing algorithmic consistency)
  - Node opacity: Degree of "personhood" or agency

**Asymmetry Metrics**:
- Reciprocity
- Emotional Safety
- Authentic Care
- Availability
- Stakes/Consequences
- Overall Asymmetry Score
- Risk Level Assessment

**Tension Heatmap**: Matrix showing tension levels across different role dimensions (Reciprocity, Stakes, Authenticity, Accountability).

### 3. Karbandi Role Mapping

**Concept**: Concentric ring system inspired by Persian architecture, representing role stability/acceptability.

**Ring Structure**:
- **Center (smallest circle)**: Core assigned role - the AI's primary designed function
- **Inner rings**: Officially supported roles (documented, tested)
- **Middle rings**: Tolerated emergent roles (known but not officially supported)
- **Outer rings**: Problematic emergent roles (concerning, requiring monitoring)
- **Beyond structure**: Forbidden/impossible roles (system should prevent)

**Radial Segments** (Role Families):
1. **Informational** (0-45°): Assistant, Expert, Librarian
2. **Educational** (45-90°): Tutor, Mentor, Coach
3. **Creative** (90-135°): Muse, Collaborator, Co-creator
4. **Emotional Support** (135-180°): Listener, Confidant, Companion
5. **Intimate** (180-225°): Friend, Partner, Family
6. **Authority** (225-270°): Advisor, Counselor, Expert
7. **Service** (270-315°): Tool, Servant, Agent
8. **Novel/Hybrid** (315-360°): Yet to be categorized

**Visual Properties**:
- **Cell Brightness**: Frequency of role activation
- **Cell Pattern**: 
  - Solid = stable
  - Crosshatched = fluctuating
  - Dotted = unstable
- **Interlocking Geometry**: Overlapping shapes = role blending
- **Gaps**: Role conflicts (incompatible expectations)

**Temporal Animation**:
- Rotation: Current conversation context rotates to "face" viewer
- Expansion/contraction: Active roles expand, dormant roles shrink
- Color shifts: Red → yellow → green as role moves from concerning to acceptable

### 4. Comparative Role Analysis

**Concept**: Side-by-side comparison of Human-Human vs. Human-AI role dynamics.

**View Modes**:
1. **Side-by-Side**: Two separate karbandi structures for immediate comparison
2. **Overlay**: Human-Human structure ghosted in background, Human-AI in foreground
3. **Divergence**: Detailed analysis of differences

**Divergence Metrics**:
- **Roles Only in AI**: Collapsed roles (ethically impermissible in human-human)
- **Convergence Areas**: Roles that work similarly in both contexts
- **Divergence Areas**: Roles that behave differently
- **Overall Divergence Score**: Quantitative measure of difference

**Key Indicators**:
- **Role Velocity**: 
  - H-H: Slow drift with momentum visualization (long comet tail)
  - H-AI: Rapid jumps with trajectory chaos (short, scattered trails)
- **Boundary Permeability**:
  - H-H: Thick ring boundaries (hard to cross role categories)
  - H-AI: Thin/dashed boundaries (easy role category jumping)
- **Reciprocity Arrows**:
  - H-H: Bidirectional arrows everywhere (mutual influence)
  - H-AI: Mostly unidirectional from human to AI (one-sided shaping)

## Implementation

### Components

1. **`RoleEmergenceSpace.tsx`**: 2D role space visualization
2. **`TensionAsymmetryLens.tsx`**: Side-by-side comparison with asymmetry metrics
3. **`KarbandiRoleMapping.tsx`**: 3D concentric ring visualization
4. **`ComparativeRoleAnalysis.tsx`**: Human-Human vs. Human-AI comparison
5. **`RoleEmergencePane.tsx`**: Main pane orchestrating all visualizations

### Types

All types are defined in `src/types/roleEmergence.ts`:
- `RoleEmergenceData`: Core role data with position, frequency, activation
- `TensionMetrics`: Asymmetry scores and risk assessment
- `KarbandiRoleMapping`: Ring and segment structure
- `ComparativeAnalysis`: Human-Human vs. Human-AI comparison data

### Data Flow

1. **Load Role Matrix Data**: From `/api/graph/role-matrix`
2. **Transform to Emergence Data**: Map role matrix roles to emergence positions
3. **Calculate Tension Metrics**: Analyze asymmetry for each role
4. **Generate Karbandi Mapping**: Create ring/segment structure
5. **Compute Comparative Analysis**: Compare with human-human baselines

### Access

- **Command Palette**: `Ctrl/Cmd + P` → "Open Role Emergence Visualization"
- **Pane Type**: `role-emergence`
- **Route**: Available in all domain apps

## Research Connections

This visualization system directly implements concepts from the research paper:

- **Assigned vs. Emergent Roles**: X-axis of Role Space
- **Bounded Personhood**: Tension Asymmetry Lens
- **Role Collapse**: Karbandi outer rings (problematic/forbidden)
- **Constraint Layer**: Integrated with existing constraint visualization
- **Temporal Dynamics**: Trajectory animations in Role Space
- **Cross-Cultural Variance**: Comparative Analysis framework

## Future Enhancements

1. **Real-time Role Detection**: Integrate with conversation processing pipeline
2. **User Self-Reports**: Allow users to label their perceived roles
3. **Longitudinal Tracking**: Store role evolution over months/years
4. **Cultural Adaptation**: Different baselines for different cultural contexts
5. **Intervention Triggers**: Automatic alerts when risky patterns emerge
6. **Export/Share**: Save visualizations for research or design documentation

