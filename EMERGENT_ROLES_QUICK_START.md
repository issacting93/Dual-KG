# Emergent Role Discovery - Quick Start

## 🎯 What Was Built

A complete system for discovering social roles that **emerge from conversation data** rather than being predefined. This transforms Dual-KG from a classification tool into a discovery tool.

---

## 🚀 How to Use

### 1. **Open Emergent Role Discovery**

- Press `Ctrl/Cmd + P` to open Command Palette
- Type "emergent" or "discover"
- Select "Open Emergent Role Discovery"

Or add it as a pane in your workspace.

### 2. **Discover Roles**

You have two options:

**Option A: Discover from All Conversations**
- Click "🔍 Discover from All Conversations"
- Analyzes all conversations in your backend
- Requires at least 5 conversations with markers

**Option B: Discover from Selected**
- If you have conversations selected, click "🔍 Discover from X Selected"
- Analyzes only those conversations
- Requires at least 3 conversations

### 3. **View Results**

**Cluster View** (default):
- 3D visualization of discovered roles
- Each sphere = an emergent role
- Size = how common (support)
- Color = primary marker dimension
- Position = marker composition in 3D space
- Connections = role relationships

**Comparison View**:
- Compare predefined roles with emergent roles
- See similarity scores
- View marker overlap
- Identify gaps in your ontology

---

## 📊 What You'll See

### Discovered Roles

Each emergent role includes:
- **Label**: Auto-generated name (e.g., "Collaborative Problem Solver")
- **Description**: Based on marker composition
- **Marker Profile**: Which markers (roles, stances, moves) define it
- **Discovery Metadata**:
  - Confidence: How confident we are this is a real role (0-1)
  - Support: How many conversations show this pattern
  - Stability: How consistent across conversations (0-1)
- **Exemplars**: Example conversations that match this role

### Relationships

- **CO_OCCURS_WITH**: Roles that appear together
- **TRANSITIONS_TO**: Roles that one transitions into
- **Strength**: How strong the relationship is (0-1)

---

## 🔧 Technical Details

### Discovery Method: Co-Occurrence Clustering

1. **Build Marker Profiles**: For each conversation, extract all markers
2. **Calculate Similarity**: Compare marker profiles using Jaccard similarity
3. **Cluster**: Group similar conversations together
4. **Generate Roles**: Create roles from clusters
5. **Find Relationships**: Discover how roles relate

### Parameters

- **minSupport**: Minimum conversations needed (default: 5)
- **similarityThreshold**: How similar conversations must be (default: 0.7)
- **minConfidence**: Minimum confidence for a role (default: 0.6)

---

## 📁 Files Created

### Backend
- `backend/src/services/emergentRoleDiscovery.js` - Discovery engine
- `backend/src/routes/emergentRoles.js` - API routes

### Frontend
- `src/types/emergentRoles.ts` - TypeScript types
- `src/services/emergentRoleService.ts` - API client
- `src/components/visualization/EmergentRoleCluster.tsx` - 3D visualization
- `src/components/analysis/RoleComparisonPanel.tsx` - Comparison view
- `src/components/analysis/EmergentRoleDiscovery.tsx` - Main UI component

---

## 🎨 Visualization Features

### Cluster View
- **Interactive 3D space**: Rotate, zoom, pan
- **Role spheres**: Click to select
- **Relationship lines**: Show connections
- **Labels**: Role names and stats
- **Color coding**: By dimension

### Comparison View
- **Predefined roles list**: Select to compare
- **Similarity scores**: Percentage match
- **Marker overlap**: Common vs. unique markers
- **Discovery stats**: Confidence, support, stability

---

## 💡 Use Cases

### 1. **Research: Discover Missing Roles**
- Find roles that aren't in your predefined ontology
- Validate or challenge your assumptions
- Build evidence-based role taxonomy

### 2. **Design: Understand User Behaviors**
- See actual patterns, not assumed ones
- Design for discovered behaviors
- Test designs against real patterns

### 3. **Analysis: Find Patterns**
- Identify unusual role combinations
- Track role transitions
- Understand role stability

---

## 🐛 Troubleshooting

### "Not enough conversations"
- Need at least 5 conversations with markers
- Process more conversations first
- Use "Discover from Selected" with fewer requirements

### "No roles discovered"
- Conversations might be too diverse
- Lower `similarityThreshold` (try 0.5)
- Lower `minSupport` (try 3)

### "Roles seem wrong"
- Check exemplar conversations
- Adjust parameters
- Review marker extraction quality

---

## 🔮 Next Steps

### Potential Enhancements
1. **Temporal Pattern Discovery**: Find role sequences
2. **Linguistic Feature Clustering**: Cluster by language patterns
3. **Role Evolution Tracking**: See how roles change over time
4. **Validation Tools**: Manually verify/refine roles
5. **Export/Import**: Save discovered roles
6. **Integration**: Add emergent roles to Domain KG

---

## 📚 Related Documentation

- `EMERGENT_ROLES_VISUALIZATION.md` - Full technical documentation
- `APP_ARCHITECTURE_EXPLAINED.md` - System architecture
- `MARKER_EXTRACTION_SUMMARY.md` - How markers are extracted

---

## 🎓 Research Questions This Enables

1. **Do predefined roles match reality?**
   - Compare discovered vs. assumed roles

2. **What roles are we missing?**
   - Find gaps in ontology

3. **How do roles evolve?**
   - Track changes over time

4. **What role combinations are common?**
   - Discover patterns

5. **Are roles stable or fluid?**
   - Measure consistency

---

**You now have a complete discovery system!** 🎉

Try it out:
1. Process some conversations (at least 5)
2. Open Emergent Role Discovery
3. Click "Discover from All Conversations"
4. Explore the results!

