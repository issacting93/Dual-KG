# Pantheon Layer Architecture → Dual-KG Visualization Inspiration

## 🎯 Key Insights from Pantheon

### 1. **Layered Visualization Architecture**

Pantheon uses a **hierarchical layer system** where different visual elements represent different conceptual layers:

- **Layer 2: Trait Indicators** → Concentric trait ring
- **Layer 4: Character Ring** → Parametric ring
- **Layer 5: Cognitive Pulse** → Central sphere
- **Layer 6: Expression Lattice** → Particle system

**Key Principle:** Each layer has a **distinct visual representation** that maps to a **conceptual level** of the data.

---

## 🔄 How This Applies to Dual-KG

### Current State
Your Dual-KG currently shows:
- **All nodes** in one 3D space
- **All edges** connecting nodes
- **User trajectory** as a line
- **Marker heat** on nodes

### Proposed: Layer-Based Organization

Map your domain KG dimensions to visual layers:

```
┌─────────────────────────────────────────┐
│ Layer 1: Patterns (Outermost)           │
│ - Large, slow-moving structures         │
│ - Composed of roles/stances/moves       │
│ - Visual: Parametric rings or torus     │
├─────────────────────────────────────────┤
│ Layer 2: Roles (Middle Ring)           │
│ - Social positions users take           │
│ - Visual: Ring of spheres              │
├─────────────────────────────────────────┤
│ Layer 3: Stances (Inner Ring)          │
│ - Emotional/interpersonal positioning  │
│ - Visual: Smaller spheres, closer       │
├─────────────────────────────────────────┤
│ Layer 4: Social Moves (Core)           │
│ - Conversational actions               │
│ - Visual: Central particles            │
├─────────────────────────────────────────┤
│ Layer 5: Emotions (Atmosphere)         │
│ - Affective states                     │
│ - Visual: Ambient particles/glow       │
└─────────────────────────────────────────┘
```

---

## 🎨 Visual Layer Mapping

### **Layer 1: Patterns (Outermost)**
**Conceptual:** Recurring relational structures  
**Visual:** Large parametric rings or torus structures  
**Properties:**
- Slow rotation
- Large radius
- Composed of multiple nodes
- Shows composition relationships

**Example:**
```tsx
<ParametricRing
  type="pattern"
  nodes={patternNodes}
  composition={pattern.composition}
  radius={20}
  rotationSpeed={0.1}
/>
```

### **Layer 2: Roles (Middle Ring)**
**Conceptual:** Social positions (Help Seeker, Expert, Peer, etc.)  
**Visual:** Ring of spheres at medium distance  
**Properties:**
- Medium size
- Organized by power/solidarity facets
- Color-coded by role type

**Example:**
```tsx
<RoleRing
  nodes={roleNodes}
  radius={12}
  organizedBy="power"
/>
```

### **Layer 3: Stances (Inner Ring)**
**Conceptual:** Emotional/interpersonal positioning  
**Visual:** Smaller spheres, closer to center  
**Properties:**
- Smaller size
- Organized by face-threat/defensiveness
- More dynamic movement

**Example:**
```tsx
<StanceRing
  nodes={stanceNodes}
  radius={8}
  organizedBy="faceThreat"
/>
```

### **Layer 4: Social Moves (Core)**
**Conceptual:** Conversational actions  
**Visual:** Central particle system  
**Properties:**
- Small, fast-moving particles
- High density
- Shows frequency/intensity

**Example:**
```tsx
<ParticleSystem
  nodes={moveNodes}
  position="center"
  density={markerFrequency}
/>
```

### **Layer 5: Emotions (Atmosphere)**
**Conceptual:** Affective states  
**Visual:** Ambient glow/particles  
**Properties:**
- Subtle, atmospheric
- Color-coded by valence
- Intensity based on arousal

**Example:**
```tsx
<EmotionAtmosphere
  nodes={emotionNodes}
  valence="negative"
  arousal="high"
/>
```

---

## 🔍 Layer Selection & Detail Modal

### Pantheon's Approach
- Click a layer → Opens `LayerDetailModal`
- Shows layer metadata, sections, confidence
- Allows drilling into specific values

### Dual-KG Adaptation

**Layer Selection:**
```tsx
interface LayerSelection {
  id: 'patterns' | 'roles' | 'stances' | 'moves' | 'emotions';
  title: string;
  description: string;
  nodeCount: number;
  activeCount: number; // Nodes with markers in conversation
  nodes: DomainNode[];
}
```

**Layer Detail Modal:**
- Shows all nodes in that layer
- Filters by conversation markers
- Shows composition (for patterns)
- Shows facets (for v0.2 nodes)
- Shows annotation hints

---

## 🎛️ Scene Visibility Control

### Pantheon's Visibility System
```tsx
interface SceneElementsVisibility {
  centralSphere: boolean;
  ringOfDots: boolean;
  traitIndicators: boolean;
  particles: boolean;
  connectionLines: boolean;
  parametricRing: boolean;
}
```

### Dual-KG Adaptation
```tsx
interface GraphLayerVisibility {
  patterns: boolean;
  roles: boolean;
  stances: boolean;
  moves: boolean;
  emotions: boolean;
  edges: boolean;
  trajectory: boolean;
  activeOnly: boolean; // Only show nodes with markers
}
```

**Benefits:**
- Toggle layers on/off
- Focus on specific dimensions
- Reduce visual clutter
- Compare different layers

---

## 📊 Layer Legend & Navigation

### Pantheon's Layer Legend
Shows:
- Layer label
- Node count
- Description
- Active state (selected)
- Quick preview of nodes

### Dual-KG Adaptation

**Left Sidebar Layer Legend:**
```tsx
<div className="layer-legend">
  {layers.map(layer => (
    <div
      key={layer.id}
      className={`layer-line ${selectedLayer === layer.id ? 'is-active' : ''}`}
      onClick={() => selectLayer(layer.id)}
    >
      <strong>{layer.title}</strong>
      <span>
        {layer.activeCount} / {layer.nodeCount} active
      </span>
      <p>{layer.description}</p>
    </div>
  ))}
</div>
```

---

## 🎯 Implementation Strategy

### Phase 1: Layer Organization
1. **Group nodes by dimension** (Role, Stance, Move, Emotion, Pattern)
2. **Create layer metadata** (title, description, visual properties)
3. **Update layout system** to position by layer

### Phase 2: Layer Visibility
1. **Add visibility controls** to GraphPane
2. **Toggle layers** on/off
3. **Filter by active nodes** per layer

### Phase 3: Layer Selection
1. **Click layer legend** → Select layer
2. **Show layer detail modal** with all nodes
3. **Click node in modal** → Select node (shows in right sidebar)

### Phase 4: Enhanced Visuals
1. **Patterns** → Parametric rings/torus
2. **Roles** → Organized ring
3. **Stances** → Inner ring
4. **Moves** → Central particles
5. **Emotions** → Ambient atmosphere

---

## 🔗 Integration with Existing Features

### Node Clicking
- **Click node** → Shows in right sidebar (already implemented)
- **Click layer** → Shows layer detail modal
- **Click node in modal** → Selects node

### Right Sidebar
- **Shows node details** (already implemented)
- **Add layer context** → "This node is in the Roles layer"
- **Show layer composition** → For patterns

### Conversation Data
- **Marker heat** → Per layer
- **Trajectory** → Shows path through layers
- **Active nodes** → Filter by layer

---

## 📋 Example: Layer-Based Graph Structure

```tsx
<Scene3D>
  {/* Layer 1: Patterns (Outermost) */}
  {visibility.patterns && (
    <PatternLayer
      nodes={patternNodes}
      radius={20}
      composition={true}
    />
  )}

  {/* Layer 2: Roles (Middle) */}
  {visibility.roles && (
    <RoleLayer
      nodes={roleNodes}
      radius={12}
      organizedBy="power"
    />
  )}

  {/* Layer 3: Stances (Inner) */}
  {visibility.stances && (
    <StanceLayer
      nodes={stanceNodes}
      radius={8}
      organizedBy="faceThreat"
    />
  )}

  {/* Layer 4: Moves (Core) */}
  {visibility.moves && (
    <MoveLayer
      nodes={moveNodes}
      position="center"
      density={markerFrequency}
    />
  )}

  {/* Layer 5: Emotions (Atmosphere) */}
  {visibility.emotions && (
    <EmotionLayer
      nodes={emotionNodes}
      ambient={true}
    />
  )}

  {/* Connections between layers */}
  {visibility.edges && (
    <InterLayerConnections
      fromLayer="roles"
      toLayer="moves"
      edges={domainGraph.edges}
    />
  )}

  {/* User trajectory through layers */}
  {visibility.trajectory && (
    <UserTrajectory
      conversationGraph={conversationGraph}
      layers={layers}
    />
  )}
</Scene3D>
```

---

## 🎨 Visual Hierarchy Benefits

### 1. **Conceptual Clarity**
- Each layer = one dimension
- Clear visual separation
- Easy to understand structure

### 2. **Progressive Disclosure**
- Show all layers → Overview
- Hide layers → Focus on specific dimension
- Select layer → Drill into details

### 3. **Composition Visibility**
- Patterns show their composition
- See how roles/stances/moves combine
- Visual hierarchy matches conceptual hierarchy

### 4. **Interaction Archaeology**
- Trajectory shows path through layers
- See role shifts → stance changes → move sequences
- Temporal patterns across layers

---

## 🚀 Quick Wins

### 1. Add Layer Visibility Toggles
```tsx
// In GraphPane controls
<div>
  <label>
    <input type="checkbox" checked={visibility.patterns} />
    Patterns
  </label>
  <label>
    <input type="checkbox" checked={visibility.roles} />
    Roles
  </label>
  // ... etc
</div>
```

### 2. Group Nodes by Dimension
```tsx
const nodesByLayer = useMemo(() => {
  return {
    patterns: domainGraph.nodes.filter(n => n.type === 'Pattern'),
    roles: domainGraph.nodes.filter(n => n.type === 'Role'),
    stances: domainGraph.nodes.filter(n => n.type === 'Stance'),
    moves: domainGraph.nodes.filter(n => n.type === 'SocialMove'),
    emotions: domainGraph.nodes.filter(n => n.type === 'Emotion')
  };
}, [domainGraph]);
```

### 3. Layer Legend in Left Sidebar
```tsx
// In LeftSidebar
<div className="layer-legend">
  {Object.entries(nodesByLayer).map(([layer, nodes]) => (
    <div key={layer} onClick={() => selectLayer(layer)}>
      <strong>{layer}</strong>
      <span>{nodes.length} nodes</span>
    </div>
  ))}
</div>
```

---

## 🎯 Next Steps

1. **Implement layer grouping** → Organize nodes by dimension
2. **Add visibility controls** → Toggle layers on/off
3. **Create layer legend** → Show layer overview
4. **Add layer detail modal** → Drill into layer details
5. **Enhance visuals** → Different representations per layer

---

**The Pantheon layered approach will make your Dual-KG visualization more organized, clearer, and easier to explore!** 🚀

