# Dual-KG User Flows Analysis

**Date:** 2025-11-17  
**Focus:** Different user personas and their workflows  
**Status:** Comprehensive user journey mapping

---

## User Personas

### 1. **Research Analyst** 👩‍🔬
**Goal:** Analyze conversation datasets for research papers  
**Context:** Working with large datasets, needs statistical analysis  
**Tech Level:** High

### 2. **Interaction Designer** 🎨
**Goal:** Understand user-AI dynamics to improve product design  
**Context:** Testing specific scenarios, iterating on designs  
**Tech Level:** Medium

### 3. **Developer/Engineer** 👨‍💻
**Goal:** Test marker extraction, validate system, debug  
**Context:** Building/testing the system itself  
**Tech Level:** Very High

### 4. **Student/Learner** 🎓
**Goal:** Learn about human-AI interaction concepts  
**Context:** Educational use, exploring examples  
**Tech Level:** Low-Medium

### 5. **Demo Presenter** 🎤
**Goal:** Showcase system capabilities quickly  
**Context:** Conference demo, presentation  
**Tech Level:** Medium

---

## Current User Flows

### Flow A: Interactive Chat Analysis (Current Primary Flow)

```
1. Open app
   ↓
2. See empty chat interface
   ↓
3. Type message → Send
   ↓
4. Wait for marker extraction
   ↓
5. See markers appear in chat
   ↓
6. Switch to Timeline/3D view
   ↓
7. Continue conversation
   ↓
8. Export when done
```

**Issues:**
- ❌ No guidance on what to do first
- ❌ Unclear what markers mean
- ❌ No way to test with real data quickly
- ❌ Limited to one conversation at a time

---

### Flow B: Dataset Analysis (Partially Supported)

```
1. Click "Browse Counsel Chat"
   ↓
2. See list of conversations
   ↓
3. Select conversations
   ↓
4. Process (backend does work)
   ↓
5. Files saved to disk
   ↓
6. Manual import needed
   ↓
7. View in app
```

**Issues:**
- ❌ Disconnected workflow (browse → process → import)
- ❌ No preview before processing
- ❌ Can't see results immediately
- ❌ No batch comparison
- ❌ Files saved but not automatically loaded

---

### Flow C: Import Existing Conversation (Basic)

```
1. Click "Import Conversation"
   ↓
2. Select JSON file
   ↓
3. Load into app
   ↓
4. View in Timeline/3D
```

**Issues:**
- ❌ No preview before import
- ❌ No validation
- ❌ Overwrites current conversation
- ❌ No way to compare multiple

---

## Missing User Flows

### Flow D: Research Analysis Workflow ❌ NOT SUPPORTED

**Research Analyst needs:**
```
1. Load multiple conversations
   ↓
2. Compare patterns across conversations
   ↓
3. Generate statistics
   ↓
4. Export analysis
   ↓
5. Create visualizations for paper
```

**Current State:** Can't do this - only one conversation at a time

---

### Flow E: Scenario Testing Workflow ❌ NOT SUPPORTED

**Interaction Designer needs:**
```
1. Create test scenario
   ↓
2. Run conversation
   ↓
3. See markers
   ↓
4. Adjust scenario
   ↓
5. Compare before/after
   ↓
6. Export findings
```

**Current State:** Can test but can't compare iterations

---

### Flow F: Learning/Exploration Workflow ❌ NOT SUPPORTED

**Student needs:**
```
1. See example conversation
   ↓
2. Understand what markers mean
   ↓
3. Explore different marker types
   ↓
4. See patterns
   ↓
5. Try own conversation
```

**Current State:** No examples, no explanations

---

### Flow G: Quick Demo Workflow ❌ NOT SUPPORTED

**Demo Presenter needs:**
```
1. Load pre-configured demo
   ↓
2. Show key features quickly
   ↓
3. Impressive visualizations
   ↓
4. Smooth transitions
```

**Current State:** No demo mode, requires setup

---

## Persona-Specific Needs

### 👩‍🔬 Research Analyst

**Primary Workflow:**
- Import multiple conversations
- Batch analysis
- Statistical summaries
- Pattern detection across corpus
- Export for papers

**Key Features Needed:**
- [ ] Multi-conversation view
- [ ] Comparison tools
- [ ] Aggregate statistics
- [ ] Pattern clustering
- [ ] Export to publication formats

**Pain Points:**
- Can only analyze one conversation at a time
- No way to see patterns across dataset
- Manual work to compare conversations
- No statistical summaries

---

### 🎨 Interaction Designer

**Primary Workflow:**
- Test specific interaction scenarios
- See how design changes affect markers
- Compare different approaches
- Understand user roles/stances
- Iterate quickly

**Key Features Needed:**
- [ ] Scenario templates
- [ ] A/B comparison view
- [ ] Quick iteration tools
- [ ] Role/stance visualization
- [ ] Export design insights

**Pain Points:**
- No way to save/compare scenarios
- Can't see before/after
- No templates for common scenarios
- Hard to understand what markers mean for design

---

### 👨‍💻 Developer/Engineer

**Primary Workflow:**
- Test marker extraction accuracy
- Validate system behavior
- Debug issues
- Test edge cases
- Monitor performance

**Key Features Needed:**
- [ ] Test suite interface
- [ ] Validation tools
- [ ] Debug mode
- [ ] Performance metrics
- [ ] Error logging

**Pain Points:**
- No validation framework
- Hard to test systematically
- No way to see extraction quality
- Limited debugging tools

---

### 🎓 Student/Learner

**Primary Workflow:**
- Explore example conversations
- Learn marker concepts
- Understand patterns
- Try own examples
- See visualizations

**Key Features Needed:**
- [ ] Guided tutorial
- [ ] Example conversations
- [ ] Concept explanations
- [ ] Interactive learning
- [ ] Visual guides

**Pain Points:**
- No onboarding
- Unclear what things mean
- No examples to learn from
- Steep learning curve

---

### 🎤 Demo Presenter

**Primary Workflow:**
- Quick setup
- Impressive visuals
- Smooth demo flow
- Key features highlighted
- Professional appearance

**Key Features Needed:**
- [ ] Demo mode
- [ ] Pre-loaded examples
- [ ] Presentation view
- [ ] Smooth animations
- [ ] Export demo visuals

**Pain Points:**
- Requires setup before demo
- No "wow" factor immediately
- Hard to show key features quickly
- No presentation mode

---

## Recommended Flow Improvements

### Priority 1: Multi-Conversation Support 🔴 CRITICAL

**For:** Research Analysts, Interaction Designers

**New Flow:**
```
1. Conversation Manager sidebar
   ↓
2. Create/Import multiple conversations
   ↓
3. Switch between conversations
   ↓
4. Compare side-by-side
   ↓
5. Aggregate analysis
```

**Implementation:**
- [ ] Conversation list sidebar
- [ ] Multi-conversation state management
- [ ] Comparison view
- [ ] Aggregate statistics

---

### Priority 2: Guided Onboarding 🔴 CRITICAL

**For:** Students, New Users, Demo Presenters

**New Flow:**
```
1. Welcome screen with options:
   - "I'm new - show me examples"
   - "I know what I'm doing"
   - "Load demo"
   ↓
2. If new:
   - Interactive tutorial
   - Example conversation
   - Concept explanations
   ↓
3. If experienced:
   - Skip to main interface
   ↓
4. If demo:
   - Pre-loaded impressive example
```

**Implementation:**
- [ ] Welcome modal
- [ ] Tutorial system
- [ ] Example conversations
- [ ] Demo mode

---

### Priority 3: Dataset Analysis Workflow 🟡 HIGH

**For:** Research Analysts

**New Flow:**
```
1. Browse dataset
   ↓
2. Preview conversations
   ↓
3. Select multiple
   ↓
4. Process (with progress)
   ↓
5. Auto-load into app
   ↓
6. View in comparison mode
   ↓
7. Generate analysis
```

**Implementation:**
- [ ] Preview before processing
- [ ] Auto-import after processing
- [ ] Progress indicators
- [ ] Batch comparison view

---

### Priority 4: Scenario Testing Workflow 🟡 HIGH

**For:** Interaction Designers

**New Flow:**
```
1. Create scenario template
   ↓
2. Run conversation
   ↓
3. Save as "Version A"
   ↓
4. Modify scenario
   ↓
5. Run again → "Version B"
   ↓
6. Compare A vs B
   ↓
7. Export comparison
```

**Implementation:**
- [ ] Scenario templates
- [ ] Version management
- [ ] A/B comparison
- [ ] Export comparisons

---

### Priority 5: Learning Mode 🟢 MEDIUM

**For:** Students

**New Flow:**
```
1. Select "Learning Mode"
   ↓
2. Choose topic:
   - "What are roles?"
   - "Understanding stances"
   - "Social moves explained"
   ↓
3. Interactive examples
   ↓
4. Quiz/validation
   ↓
5. Try your own
```

**Implementation:**
- [ ] Learning mode toggle
- [ ] Concept explanations
- [ ] Interactive examples
- [ ] Progress tracking

---

## Flow-Specific UX Improvements

### For Research Analysts

**Dashboard View:**
- [ ] Overview of all conversations
- [ ] Quick stats per conversation
- [ ] Filter/search conversations
- [ ] Bulk operations

**Analysis Tools:**
- [ ] Pattern detection across corpus
- [ ] Statistical summaries
- [ ] Clustering visualization
- [ ] Export analysis reports

---

### For Interaction Designers

**Scenario Builder:**
- [ ] Template library
- [ ] Quick scenario creation
- [ ] Save/load scenarios
- [ ] Version comparison

**Design Insights:**
- [ ] Role distribution charts
- [ ] Stance transition diagrams
- [ ] Move frequency analysis
- [ ] Export design reports

---

### For Developers

**Testing Interface:**
- [ ] Test case management
- [ ] Validation suite
- [ ] Performance metrics
- [ ] Debug console

**Quality Tools:**
- [ ] Extraction accuracy metrics
- [ ] Confidence distribution
- [ ] Error logging
- [ ] System health dashboard

---

### For Students

**Learning Interface:**
- [ ] Guided tutorials
- [ ] Concept glossary
- [ ] Example gallery
- [ ] Progress tracking

**Interactive Learning:**
- [ ] Step-by-step walkthroughs
- [ ] Interactive examples
- [ ] Quiz questions
- [ ] Achievement badges

---

### For Demo Presenters

**Demo Mode:**
- [ ] One-click demo setup
- [ ] Pre-configured examples
- [ ] Presentation view
- [ ] Smooth animations

**Visual Polish:**
- [ ] Impressive default view
- [ ] Key features highlighted
- [ ] Export demo visuals
- [ ] Fullscreen mode

---

## Implementation Roadmap

### Phase 1: Core Multi-User Support (Week 1-2)
1. Conversation management (list, switch, create)
2. Multi-conversation state
3. Basic comparison view
4. Welcome/onboarding

### Phase 2: Persona-Specific Features (Week 3-4)
5. Research dashboard
6. Scenario builder
7. Learning mode
8. Demo mode

### Phase 3: Advanced Workflows (Week 5-6)
9. Batch analysis
10. Pattern clustering
11. Statistical summaries
12. Export formats

---

## Quick Wins by Persona

### Research Analyst:
- ✅ Multi-conversation list (2 days)
- ✅ Basic comparison (3 days)
- ✅ Aggregate stats (2 days)

### Interaction Designer:
- ✅ Scenario templates (2 days)
- ✅ A/B comparison (3 days)
- ✅ Quick save/load (1 day)

### Student:
- ✅ Welcome tutorial (2 days)
- ✅ Example conversations (1 day)
- ✅ Concept tooltips (1 day)

### Demo Presenter:
- ✅ Demo mode toggle (1 day)
- ✅ Pre-loaded example (1 day)
- ✅ Presentation view (2 days)

---

## Next Steps

**Which user flow should we prioritize?**

**Recommended order:**
1. **Multi-conversation support** - Unlocks research workflow
2. **Guided onboarding** - Improves all user types
3. **Dataset analysis workflow** - Critical for researchers
4. **Scenario testing** - Important for designers

**Tell me which persona/workflow you want to focus on first!** 🚀

