# Pantheon Visualization - User Guide

**Status:** ✅ Implemented
**Date:** 2025-11-18

---

## 🏛️ What is the Pantheon Visualization?

The **Pantheon Visualization** is a 3D architectural structure inspired by the Roman Pantheon, designed to organize your dual-KG domain graph into a beautiful, hierarchical dome structure.

### Key Features

1. **Hemispherical Dome** - A grand dome structure representing the architectural space of your knowledge graph
2. **Coffers** - Recessed panels in the dome (just like the real Pantheon)
3. **Central Oculus** - A glowing light source at the top of the dome
4. **Concentric Layers** - Nodes positioned on dome surface in concentric rings
5. **Hierarchical Organization** - Inner layers (Roles) at top, outer layers (Patterns) at bottom

---

## 🎨 Visual Structure

```
                    ☀️ Oculus (Golden Light)
                   /                        \
                  /                          \
          🔵 Roles (Inner, Higher)
               /                      \
        🟣 Stances (Mid-Inner)
            /                   \
      🩷 Social Moves (Mid)
        /                     \
   🟠 Emotions (Mid-Outer)
    /                       \
🟡 Patterns (Outer, Lower)
─────────────────────────────────
         Dome Base
```

### Layer Positions

| Layer | Position | Radius | Color | Meaning |
|-------|----------|--------|-------|---------|
| **Roles** | Top-Inner | 25% | Blue 🔵 | Core social positions |
| **Stances** | Mid-Inner | 40% | Purple 🟣 | Emotional postures |
| **Social Moves** | Middle | 60% | Pink 🩷 | Conversational actions |
| **Emotions** | Mid-Outer | 75% | Orange 🟠 | Affective states |
| **Patterns** | Outer-Lower | 90% | Yellow 🟡 | Recurring dynamics |

---

## 🚀 How to Use

### 1. Open the Pantheon Visualization

1. Launch your Dual-KG app
2. Open a **3D Graph** pane (or create one via Command Palette: `Cmd/Ctrl + P` → "Open 3D Graph Pane")
3. In the top controls, select **"Pantheon Layers"** from the Layout dropdown

   ```
   Layout: [Pantheon Layers ▼]
   ```

### 2. Interact with the Dome

**Camera Controls:**
- **Rotate**: Click + Drag
- **Zoom**: Scroll wheel
- **Pan**: Right-click + Drag (or Shift + Click + Drag)

**Node Interaction:**
- **Click a node** → Opens node details in right sidebar
- **Hover over node** → Cursor changes to pointer

### 3. Explore Layers

**Toggle Layer Visibility:**
```
Layers: ☑ patterns  ☑ roles  ☑ stances  ☑ moves  ☑ emotions
```

- **Check/Uncheck** layer names to show/hide specific dimensions
- Use **"Active Only"** to show only nodes with markers in current conversation

### 4. Understand the Structure

**Dome Shape:**
- Nodes are positioned on a hemispherical surface
- Inner layers (Roles) are at the top of the dome
- Outer layers (Patterns) are at the bottom
- Forms a bowl/amphitheater shape

**Visual Elements:**
- **Golden Oculus** - Central light source at the dome apex
- **Coffers** - Architectural panels in the dome (subtle brown)
- **Rings** - Subtle guide rings for each layer
- **Nodes** - Spheres positioned on dome surface
- **Edges** - Connections between related nodes
- **Trajectory** - Green line showing user's path through conversation

---

## 🎯 What Makes It Special?

### Architectural Inspiration

The Roman Pantheon is one of the best-preserved ancient buildings, featuring:
- A perfect hemisphere dome
- Coffered ceiling (stepped recessed panels)
- Central oculus (circular opening letting in light)
- Sense of grandeur and structure

### Why This Works for Dual-KG

1. **Hierarchical Clarity**
   - Roles (core identities) at top
   - Patterns (complex dynamics) at bottom
   - Clear visual hierarchy

2. **Archaeological Metaphor**
   - "Strata" of interaction
   - Layers of meaning
   - Excavating conversational dynamics

3. **Spatial Organization**
   - Easy to navigate
   - Clear grouping by dimension
   - Beautiful structure

4. **Emotional Resonance**
   - Dome creates sense of enclosure
   - Oculus brings "light" (insight)
   - Architectural beauty aids understanding

---

## 🎨 Customization

### Adjust Dome Properties

Edit `src/components/NetworkViz3D.tsx`:

```tsx
<PantheonDome
  radius={18}              // Dome size (default: 18)
  height={14}              // Dome vertical offset (default: 14)
  cofferRows={5}           // Number of coffer rows (default: 5)
  cofferColumns={16}       // Coffers per row (default: 16)
  color="#8b7355"          // Dome color (brownish)
  opacity={0.12}           // Transparency (default: 0.12)
  oculusRadius={2.5}       // Oculus size (default: 2.5)
  oculusGlowIntensity={1.5}// Light brightness (default: 1.5)
  oculusColor="#ffd700"    // Oculus color (gold)
  animationSpeed={0.3}     // Breathing animation speed
/>
```

### Adjust Layer Configuration

Edit `src/utils/graphLayouts.ts` in the `generatePantheonLayout` function:

```tsx
const layerConfig = [
  { dimension: 'Role',       radiusFraction: 0.25, color: '#60a5fa' },
  { dimension: 'Stance',     radiusFraction: 0.40, color: '#a78bfa' },
  { dimension: 'SocialMove', radiusFraction: 0.60, color: '#f472b6' },
  { dimension: 'Emotion',    radiusFraction: 0.75, color: '#fb923c' },
  { dimension: 'Pattern',    radiusFraction: 0.90, color: '#fbbf24' }
];
```

**Parameters:**
- `radiusFraction`: How far from center (0.0 to 1.0)
- `color`: Hex color for that layer's nodes

---

## 📊 Comparison with Other Layouts

| Feature | Pantheon Layers | Rings | Force-Directed |
|---------|----------------|-------|----------------|
| **Hierarchy** | ✅ Clear vertical/radial | ✅ Clear radial | ❌ Emergent |
| **Aesthetics** | ✅✅✅ Architectural | ✅✅ Structured | ✅ Organic |
| **Dome Structure** | ✅ Yes | ❌ No | ❌ No |
| **Layer Separation** | ✅✅ Dome surface | ✅ Concentric | ❌ Mixed |
| **Navigation** | ✅✅ Spatial logic | ✅ Radial logic | ❌ Unpredictable |
| **Symbolism** | ✅✅✅ Archaeological | ✅ Organizational | ✅ Network |

---

## 🧪 Technical Details

### How It Works

1. **Layout Algorithm** (`src/utils/graphLayouts.ts`):
   - Groups nodes by dimension (Role, Stance, Move, Emotion, Pattern)
   - Calculates position on hemisphere using sphere equation: `x² + y² + z² = r²`
   - Each layer gets a `radiusFraction` (0.25 to 0.90 of dome radius)
   - Height calculated using: `y = sqrt(r² - x² - z²)`

2. **Dome Component** (`src/components/visualization/PantheonDome.tsx`):
   - Creates hemisphere geometry using `THREE.SphereGeometry`
   - Generates coffers (recessed boxes) positioned on dome surface
   - Adds oculus ring and glow effect
   - Subtle breathing animation using Perlin noise

3. **Integration** (`src/components/NetworkViz3D.tsx`):
   - Detects `pantheonLayers` layout type
   - Renders PantheonDome component
   - Positions nodes from layout algorithm
   - Adds subtle ring guides for each layer

### Performance

- **Geometry**: Static dome geometry (no per-frame updates except animation)
- **Nodes**: Standard node rendering (same as other layouts)
- **Lighting**: One point light at oculus + ambient lights
- **FPS**: Should maintain 60fps on modern GPUs

---

## 💡 Tips for Best Experience

### 1. Start with All Layers Visible
Get the full picture of the dome structure first.

### 2. Use "Active Only" to Focus
When you have a conversation loaded, toggle "Active Only" to see only the nodes that appear in that conversation.

### 3. Rotate to Different Angles
- **Top View**: See concentric organization
- **Side View**: See vertical hierarchy
- **Angle View**: Best overall perspective

### 4. Compare with Other Layouts
Try switching between Pantheon Layers and Rings to see the difference.

### 5. Watch the Oculus
The golden light pulses gently - it's the "eye" of your knowledge graph!

---

## 🎓 Conceptual Benefits

### 1. **Archaeology Metaphor**
- Strata of interaction
- Excavating meaning layer by layer
- Temporal depth

### 2. **Architectural Clarity**
- Structure aids understanding
- Grand scale creates gravitas
- Beauty enhances engagement

### 3. **Hierarchical Organization**
- Inner = fundamental (Roles)
- Outer = complex (Patterns)
- Natural cognitive mapping

### 4. **Spatial Reasoning**
- "Roles are at the top"
- "Patterns form the outer ring"
- Easy mental model

---

## 🐛 Troubleshooting

**Dome not appearing?**
1. Make sure you selected "Pantheon Layers" layout
2. Check browser console for WebGL errors
3. Try refreshing the page

**Performance issues?**
1. Close other panes to reduce load
2. Use "Active Only" to show fewer nodes
3. Reduce browser window size

**Dome looks weird?**
1. Try rotating camera to different angle
2. Check if WebGL is supported in your browser
3. Update graphics drivers

---

## 🚀 Future Enhancements

Potential additions (not yet implemented):

- **Interactive Coffers** - Click coffers to see pattern compositions
- **Layer Highlighting** - Hover over layer to highlight all nodes in that layer
- **Oculus Intensity** - Adjust based on conversation sentiment
- **Dome Transparency** - Slider to adjust dome visibility
- **Multiple Domes** - Compare different conversations side-by-side

---

## 📚 Learn More

**Architecture References:**
- [Roman Pantheon on Wikipedia](https://en.wikipedia.org/wiki/Pantheon,_Rome)
- Photos of the Pantheon's interior and dome structure

**Related Documentation:**
- [PANTHEON_LAYER_INSPIRATION.md](./PANTHEON_LAYER_INSPIRATION.md) - Design philosophy
- [PARAMETRIC_STRUCTURE.md](./PARAMETRIC_STRUCTURE.md) - Parametric rings
- [ARCHITECTURE_ANALYSIS.md](./ARCHITECTURE_ANALYSIS.md) - System architecture

---

**Enjoy exploring your conversations within the Pantheon!** 🏛️✨

The dome awaits your excavation of relational dynamics.
