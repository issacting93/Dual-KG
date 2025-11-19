# Visualization Options for Dual-KG

**Based on conversation analysis methods and discussed ideas**

---

## 🎯 Current Visualizations

✅ **Timeline View** - Conversation flow with markers  
✅ **3D Network Graph** - Domain graph with user trajectory  
✅ **Animated Connection Lines** - Dynamic particle system

---

## 🆕 Additional Visualizations We Can Build

### 1. **Role/Stance Trajectory Chart** 📈
**What it shows:** How roles and stances change over time

**Visualization:**
- X-axis: Time / Utterance index
- Y-axis: Role/Stance categories
- Color-coded bars showing role/stance per utterance
- Lines connecting role changes

**Data source:** `getRoleTrajectory()`, `getStanceShifts()`

**Use case:** See role reversals, alignment, misalignment

---

### 2. **Stance Shift Timeline** 🔄
**What it shows:** When and how stances change

**Visualization:**
- Timeline with stance segments
- Arrows showing transitions
- Color-coded by stance type
- Annotations for shift points

**Data source:** `getStanceShifts()`

**Use case:** Identify moments of stance change, volatility

---

### 3. **Move Sequence Graph** 🔗
**What it shows:** Common patterns of social moves

**Visualization:**
- Node-link diagram
- Nodes = Social Moves
- Edges = Observed transitions
- Edge thickness = Frequency
- Interactive: Click to see examples

**Data source:** `getMoveSequences()`

**Use case:** Discover "grammar" of interaction, common patterns

---

### 4. **Marker Frequency Heatmap** 🔥
**What it shows:** Intensity of different markers over time

**Visualization:**
- Heatmap grid
- Rows = Marker types (roles, stances, moves, emotions)
- Columns = Time windows
- Color intensity = Frequency/confidence
- Hover for details

**Data source:** `getMarkerFrequency()`

**Use case:** See which markers are most active, when

---

### 5. **Pattern Detection Overlay** 🎯
**What it shows:** Detected interaction patterns

**Visualization:**
- Overlay on 3D graph
- Highlighted node clusters
- Pattern labels
- Confidence indicators
- Timeline of pattern emergence

**Data source:** Pattern detection algorithms

**Use case:** Identify recurring dynamics (dependency, resistance, etc.)

---

### 6. **Confidence Distribution Chart** 📊
**What it shows:** Distribution of marker confidence scores

**Visualization:**
- Histogram or violin plot
- X-axis: Confidence (0-1)
- Y-axis: Frequency
- Grouped by marker type
- Statistics (mean, median, std dev)

**Data source:** Marker confidence values

**Use case:** Assess extraction quality, identify low-confidence markers

---

### 7. **Role Co-occurrence Matrix** 🔲
**What it shows:** Which roles/stances appear together

**Visualization:**
- Matrix/heatmap
- Rows & columns = Roles/Stances
- Cell color = Co-occurrence frequency
- Interactive: Click to see examples

**Data source:** Marker co-occurrence analysis

**Use case:** Understand role relationships, common combinations

---

### 8. **Conversation Flow Diagram** 🌊
**What it shows:** Flow of conversation through different states

**Visualization:**
- Flowchart/Sankey diagram
- Nodes = Conversation states (role+stance combinations)
- Edges = Transitions
- Width = Frequency
- Color = Marker type

**Data source:** State transitions from markers

**Use case:** See conversation flow, identify common paths

---

### 9. **Marker Density Timeline** 📉
**What it shows:** Marker density over time

**Visualization:**
- Line chart
- X-axis: Time
- Y-axis: Marker count per utterance
- Multiple lines for different marker types
- Annotations for key moments

**Data source:** Marker counts per utterance

**Use case:** See when conversation is most "active" with markers

---

### 10. **Emotion Timeline** 😊
**What it shows:** Emotional trajectory through conversation

**Visualization:**
- Multi-line chart
- X-axis: Time
- Y-axis: Emotion intensity
- Lines for different emotions
- Color-coded by emotion type

**Data source:** Emotion markers over time

**Use case:** Track emotional journey, identify emotional shifts

---

### 11. **Comparison View** ⚖️
**What it shows:** Compare multiple conversations side-by-side

**Visualization:**
- Split view with multiple timelines
- Synchronized scrolling
- Highlight differences
- Statistics comparison panel

**Data source:** Multiple conversation graphs

**Use case:** Compare different conversations, find patterns across conversations

---

### 12. **Marker Network (2D Force-Directed)** 🕸️
**What it shows:** Relationships between markers

**Visualization:**
- Force-directed graph
- Nodes = Markers
- Edges = Co-occurrence or sequence
- Node size = Frequency
- Interactive: Drag, zoom, filter

**Data source:** Marker relationships

**Use case:** Explore marker relationships, find clusters

---

### 13. **Volatility Chart** 📈
**What it shows:** How much roles/stances change (volatility)

**Visualization:**
- Line chart
- X-axis: Time
- Y-axis: Volatility score
- Peaks = High change rate
- Annotations for volatile moments

**Data source:** Rate of role/stance changes

**Use case:** Identify unstable periods, measure conversation stability

---

### 14. **Marker Confidence Over Time** 📊
**What it shows:** How marker confidence changes

**Visualization:**
- Scatter plot or line chart
- X-axis: Time
- Y-axis: Confidence
- Points colored by marker type
- Trend lines

**Data source:** Marker confidence per utterance

**Use case:** Assess extraction quality over time, identify low-confidence periods

---

### 15. **Role Dominance Chart** 👑
**What it shows:** Which roles dominate at different times

**Visualization:**
- Stacked area chart
- X-axis: Time
- Y-axis: Percentage
- Stacked segments = Different roles
- Color-coded

**Data source:** Role distribution over time

**Use case:** See role balance, identify dominant roles

---

## 🎨 Implementation Priority

### High Priority (Most Useful)
1. **Role/Stance Trajectory Chart** - Core analysis feature
2. **Marker Frequency Heatmap** - Quick overview
3. **Stance Shift Timeline** - Key insights
4. **Move Sequence Graph** - Pattern discovery

### Medium Priority (Nice to Have)
5. **Pattern Detection Overlay** - Advanced analysis
6. **Confidence Distribution** - Quality assessment
7. **Emotion Timeline** - Emotional analysis
8. **Comparison View** - Multi-conversation analysis

### Low Priority (Future)
9. **Volatility Chart** - Advanced metrics
10. **Role Dominance Chart** - Detailed analysis
11. **Marker Network (2D)** - Alternative to 3D
12. **Conversation Flow Diagram** - Complex visualization

---

## 🛠️ Implementation Notes

### Libraries to Use
- **Recharts** - For charts (timeline, heatmap, etc.)
- **D3.js** - For custom visualizations (force-directed, Sankey)
- **React Three Fiber** - Already used for 3D
- **Victory** - Alternative charting library

### Data Processing
- Most methods already exist in `ConversationProcessor`
- Need to add pattern detection algorithms
- Need to add comparison utilities

### UI Integration
- Add as new pane types
- Can be opened via command palette
- Can be added as tabs
- Can be shown in right sidebar

---

## 🚀 Quick Wins

**Easiest to implement (use existing data):**
1. Role/Stance Trajectory Chart (data exists, just need chart)
2. Marker Frequency Heatmap (simple data transformation)
3. Confidence Distribution (histogram from existing data)

**Most impactful:**
1. Role/Stance Trajectory Chart
2. Comparison View
3. Pattern Detection Overlay

---

## 💡 Recommendations

**Start with:**
1. **Role/Stance Trajectory Chart** - High value, uses existing data
2. **Marker Frequency Heatmap** - Quick overview, easy to implement
3. **Stance Shift Timeline** - Visualizes key insights

**Then add:**
4. **Move Sequence Graph** - Pattern discovery
5. **Comparison View** - Multi-conversation analysis

---

**Which visualizations would you like to implement first?** 🎨

