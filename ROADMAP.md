# Dual-KG Development Roadmap

**Target:** DIS 2026 Conference Demo
**Timeline:** 8 weeks
**Current Status:** ✅ Phase 0 Complete → Ready for Phase 1

---

## Roadmap Overview

```
Week 1-2   Week 3     Week 4     Week 5-6    Week 7-8
  │          │          │           │           │
  ▼          ▼          ▼           ▼           ▼
┌────┐    ┌────┐    ┌────┐     ┌─────┐     ┌─────┐
│ P1 │───→│ P2 │───→│ P3 │────→│ P4  │────→│ P5  │
└────┘    └────┘    └────┘     └─────┘     └─────┘
Backend   Enhanced  Batch      Visual      Demo
Security  Schema    Analysis   Polish      Ready

Current: ✅ Phase 0 (Setup Complete)
```

---

## Phase 0: Foundation ✅ COMPLETE

**Status:** Done
**Completion Date:** 2025-11-16

### What Was Built
- ✅ Full TypeScript type system
- ✅ Domain knowledge graph (23 nodes, 7 edges)
- ✅ Marker extraction service (Anthropic API)
- ✅ Conversation processor with analysis methods
- ✅ React components (Chat, Timeline, 3D Network)
- ✅ Main application with dual visualizations
- ✅ Complete documentation suite

### Key Achievements
- Clean architecture (Grade: A-)
- 3D visualization with React Three Fiber
- Real-time marker extraction
- Trajectory analysis
- Pattern detection foundation

### Next Actions
→ Proceed to Phase 1 (Backend Migration)

---

## Phase 1: Backend Migration 🔴 CURRENT

**Timeline:** Week 1-2 (14 days)
**Priority:** Critical
**Estimated Effort:** 40-60 hours

### Goals
1. **Security:** Move API key from client to server
2. **Architecture:** Separate frontend/backend concerns
3. **Scalability:** Enable server-side features
4. **Production:** Prepare for deployment

### Tasks

#### Week 1
- [ ] Day 1-2: Backend project setup
  - [ ] Create `backend/` directory structure
  - [ ] Initialize npm project
  - [ ] Install dependencies (Express, Anthropic SDK, etc.)
  - [ ] Set up environment configuration

- [ ] Day 3-4: Core services implementation
  - [ ] Implement `GraphManager` class
  - [ ] Implement `ContextBuilder` with auto-selection
  - [ ] Implement `LLMClient` wrapper
  - [ ] Move domain graph to `backend/data/`

- [ ] Day 5-7: API endpoints
  - [ ] Create graph routes (GET /api/graph/domain, etc.)
  - [ ] Create chat routes (POST /api/chat/extract-markers)
  - [ ] Implement Express server
  - [ ] Test all endpoints with curl/Postman

#### Week 2
- [ ] Day 8-10: Frontend migration
  - [ ] Update Vite proxy configuration
  - [ ] Refactor `markerExtractor.ts` to use backend API
  - [ ] Update `conversationProcessor.ts` to pass history
  - [ ] Remove Anthropic SDK from frontend dependencies
  - [ ] Move API key to `backend/.env`

- [ ] Day 11-12: Testing & validation
  - [ ] End-to-end marker extraction test
  - [ ] Verify API key not in frontend bundle
  - [ ] Performance testing
  - [ ] Error handling verification

- [ ] Day 13-14: Documentation & cleanup
  - [ ] Update README.md
  - [ ] Update SETUP_GUIDE.md
  - [ ] Add backend setup instructions
  - [ ] Create deployment guide

### Success Criteria
- ✅ Backend server runs independently
- ✅ All marker extraction via backend API
- ✅ API key secured in `backend/.env`
- ✅ Frontend proxy working correctly
- ✅ No functionality loss
- ✅ Performance equal or better

### Documentation
- Primary: `BACKEND_MIGRATION_GUIDE.md`
- Reference: `ENHANCEMENT_PLAN.md` (Phase 1)

---

## Phase 2: Enhanced User Graph Schema 🟡 PLANNED

**Timeline:** Week 3 (7 days)
**Priority:** High
**Estimated Effort:** 20-30 hours

### Goals
1. Add richer data types to user graph
2. Implement automated pattern detection
3. Generate conversation summaries
4. Enable goal tracking

### New Types to Implement

#### 1. IdentifiedPattern
```typescript
interface IdentifiedPattern {
  id: string;
  label: string;
  description: string;
  evidence: string[];        // utterance IDs
  linkedConcepts: string[];  // domain node IDs
  confidence: number;
  detectedAt: string;
}
```

#### 2. Goal
```typescript
interface Goal {
  id: string;
  label: string;
  status: 'active' | 'completed' | 'abandoned';
  createdAt: string;
  relatedPatterns: string[];
  strategies: string[];      // domain node IDs
}
```

#### 3. ConversationSummary
```typescript
interface ConversationSummary {
  id: string;
  timestamp: string;
  keyInsights: string[];
  dominantRoles: Array<{ nodeId: string; frequency: number }>;
  dominantStances: Array<{ nodeId: string; frequency: number }>;
}
```

### Tasks
- [ ] Update type definitions
- [ ] Implement pattern detection algorithm
- [ ] Implement summary generation
- [ ] Add backend routes for patterns/goals
- [ ] Update frontend to display patterns
- [ ] Test with real conversations
- [ ] Validate pattern accuracy

### Success Criteria
- ✅ Pattern detection finds meaningful co-occurrences
- ✅ Summaries accurately reflect conversation
- ✅ Goals can be created and tracked
- ✅ Patterns displayed in visualizations

---

## Phase 3: Batch Processing & Comparison 🟡 PLANNED

**Timeline:** Week 4 (7 days)
**Priority:** Medium-High
**Estimated Effort:** 20-30 hours

### Goals
1. Process multiple conversations at once
2. Compare conversations quantitatively
3. Export/import with anonymization
4. Aggregate cross-conversation statistics

### Features

#### 1. Batch Marker Extraction
- Upload multiple conversation files
- Extract markers for all utterances
- Progress tracking UI
- Error handling and recovery

#### 2. Conversation Comparison
- Calculate similarity scores
- Identify unique vs. shared markers
- Compare trajectories
- Statistical analysis

#### 3. Export/Import
- JSON export with metadata
- Anonymization pipeline
- Batch import
- Data validation

### Tasks
- [ ] Implement batch extraction API
- [ ] Create comparison algorithm
- [ ] Build export/anonymization pipeline
- [ ] Create import validation
- [ ] Build comparison UI component
- [ ] Add aggregate statistics dashboard
- [ ] Performance optimization for large batches

### Success Criteria
- ✅ Can process 10+ conversations in batch
- ✅ Comparison results meaningful and accurate
- ✅ Export includes all necessary data
- ✅ Anonymization removes personal info
- ✅ Import validates and handles errors

---

## Phase 4: Visualization Enhancements 🟢 PLANNED

**Timeline:** Week 5-6 (14 days)
**Priority:** Medium
**Estimated Effort:** 30-40 hours

### Goals
1. Make visualizations demo-ready
2. Add interactive features
3. Implement pattern overlays
4. Polish UI/UX

### Features

#### Week 5: 3D Enhancements
- [ ] Pattern overlay (connecting nodes)
- [ ] Trajectory animations
- [ ] Interactive node inspection
- [ ] Camera presets
- [ ] Screenshot/video export
- [ ] Performance optimizations

#### Week 6: UI Polish
- [ ] Comparison view component
- [ ] Enhanced timeline interactions
- [ ] Theme toggle (light/dark)
- [ ] Responsive design
- [ ] Keyboard shortcuts
- [ ] Tooltips and help text

### Success Criteria
- ✅ 60fps 3D rendering
- ✅ Smooth trajectory animations
- ✅ Clear pattern visualization
- ✅ Intuitive UI
- ✅ Publication-quality graphics
- ✅ Works on different screen sizes

---

## Phase 5: DIS 2026 Demo Preparation 🟢 PLANNED

**Timeline:** Week 7-8 (14 days)
**Priority:** Critical (closer to deadline)
**Estimated Effort:** 20-30 hours

### Goals
1. Create compelling demo
2. Prepare backup materials
3. Test extensively
4. Document for publication

### Week 7: Demo Content

#### Sample Conversations
- [ ] Collect/create 5-10 diverse conversations
- [ ] Annotate manually for validation
- [ ] Test marker extraction accuracy
- [ ] Identify interesting patterns

#### Demo Script
- [ ] Write step-by-step script
- [ ] Time each section (aim for 10-15 min)
- [ ] Identify potential failure points
- [ ] Prepare fallback options

#### Backup Materials
- [ ] Record demo video
- [ ] Create slides (architecture, results)
- [ ] Print handouts
- [ ] Prepare Q&A talking points

### Week 8: Testing & Polish

#### Technical Testing
- [ ] Test on presentation laptop
- [ ] Test with conference WiFi
- [ ] Test offline mode
- [ ] Load testing
- [ ] Cross-browser testing

#### Documentation
- [ ] Research paper draft (if applicable)
- [ ] Technical documentation
- [ ] User guide
- [ ] API documentation

#### Final Prep
- [ ] Practice demo 5+ times
- [ ] Get feedback from colleagues
- [ ] Refine based on feedback
- [ ] Final bug fixes

### Success Criteria
- ✅ Demo runs smoothly start to finish
- ✅ Backup video available if needed
- ✅ All materials prepared
- ✅ Comfortable presenting
- ✅ Can answer technical questions
- ✅ Publication-ready documentation

---

## Risk Management

### Technical Risks

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| Backend migration breaks functionality | High | Low | Incremental migration, extensive testing |
| API rate limits during demo | High | Medium | Cache results, prepare offline mode |
| Performance issues with large graphs | Medium | Medium | Optimize rendering, pagination |
| LLM hallucinations/errors | Medium | High | Validation dataset, confidence thresholds |
| Deployment issues at conference | High | Medium | Backup video, local deployment |

### Research Risks

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| Low marker accuracy | High | Medium | Manual validation dataset, iterative refinement |
| Ontology incompleteness | Medium | High | Extensible schema, easy to add nodes |
| Pattern detection false positives | Medium | High | Adjustable thresholds, manual review |
| Limited conversation data | Medium | Medium | Recruit participants, use synthetic data |

### Timeline Risks

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| Backend migration takes longer | High | Medium | Start immediately, allocate extra time |
| Scope creep | Medium | High | Strict prioritization, MVP mindset |
| Unexpected bugs | Medium | High | Buffer time in schedule, good testing |

---

## Decision Points

### Immediate Decisions Needed

1. **Data Source:** Where will conversation data come from?
   - [ ] Your own Claude conversations
   - [ ] Recruited participants (requires IRB)
   - [ ] Public datasets
   - [ ] Synthetic/example dialogues

2. **Demo Format:** What's the primary presentation mode?
   - [ ] Live interactive demo
   - [ ] Pre-recorded video + live Q&A
   - [ ] Hybrid (recorded backup, live if working)

3. **Deployment:** How to present at conference?
   - [ ] Local laptop (safest)
   - [ ] Cloud deployment (more robust, requires internet)
   - [ ] Docker container (portable)

### Phase-Specific Decisions

**Phase 1 (Backend):**
- Use Express or Fastify?
- REST or GraphQL?
- Where to deploy backend for demo?

**Phase 2 (Schema):**
- Auto-detect patterns or manual annotation?
- What confidence threshold for pattern detection?

**Phase 3 (Batch):**
- Max conversations in batch?
- Anonymization strategy?

**Phase 4 (Viz):**
- Light vs dark theme default?
- Export format for visualizations?

---

## Resources Required

### Time Investment
- **Total:** ~160-200 hours over 8 weeks
- **Weekly average:** 20-25 hours
- **Peak weeks:** Phase 1 (30 hours), Phase 4 (25 hours)

### Financial
- Anthropic API credits: $50-100
- Conference registration: TBD
- Travel (if in-person): TBD

### Tools & Services
- Development machine (current setup sufficient)
- Anthropic API access
- Git/GitHub for version control
- Optional: Cloud hosting for backend

### Human Resources
- Primary developer: You
- Optional: Domain expert review (2-3 sessions)
- Optional: Test participants for conversations
- Optional: Peer reviewer for demo feedback

---

## Success Metrics

### Technical Metrics
- [ ] API response time < 2s
- [ ] 3D visualization 60fps
- [ ] Support 100+ utterance conversations
- [ ] Zero crashes during demo

### Research Metrics
- [ ] Marker extraction accuracy > 80%
- [ ] Pattern detection precision > 70%
- [ ] Inter-rater reliability κ > 0.7

### Demo Quality
- [ ] Clear, intuitive interface
- [ ] Impressive visualizations
- [ ] Smooth presentation
- [ ] Positive audience feedback

---

## Weekly Milestones

### Week 1
✅ Backend structure created
✅ Core services implemented
✅ Initial API endpoints working

### Week 2
✅ Frontend migrated to backend API
✅ API key secured
✅ End-to-end testing complete

### Week 3
✅ Enhanced user graph types added
✅ Pattern detection working
✅ Summaries generating correctly

### Week 4
✅ Batch processing functional
✅ Comparison algorithm validated
✅ Export/import working

### Week 5
✅ 3D visualizations enhanced
✅ Pattern overlays implemented
✅ Performance optimized

### Week 6
✅ UI polished
✅ Comparison view complete
✅ Theme toggle working

### Week 7
✅ Demo script written
✅ Sample conversations prepared
✅ Backup video recorded

### Week 8
✅ Extensive testing complete
✅ Documentation finished
✅ Ready for DIS 2026

---

## Communication Plan

### Weekly Check-ins
- Review progress against roadmap
- Adjust priorities if needed
- Identify blockers
- Plan next week's work

### Documentation Updates
- Keep BUILD_SUMMARY.md current
- Update ARCHITECTURE_ANALYSIS.md as system evolves
- Maintain ENHANCEMENT_PLAN.md with actual progress

### Stakeholder Updates
- Advisor/supervisor: Weekly brief
- Research group: Demo every 2 weeks
- Conference: Abstract/demo submission

---

## Next Immediate Steps

**This Week (Week 1):**
1. ✅ Review all documentation (you're here!)
2. ⏳ Start Phase 1: Backend Migration
3. ⏳ Follow BACKEND_MIGRATION_GUIDE.md
4. ⏳ Set up backend directory structure
5. ⏳ Implement GraphManager

**This Weekend:**
- Decide on data source (conversations)
- Decide on demo format
- Set up development schedule

**Next Week (Week 2):**
- Complete backend migration
- Test end-to-end
- Begin Phase 2 planning

---

## Document Cross-Reference

| Document | Purpose | When to Use |
|----------|---------|-------------|
| **README.md** | Quick overview | First introduction |
| **QUICKSTART.md** | Fast setup | Getting started |
| **SETUP_GUIDE.md** | Detailed setup | Installation help |
| **ARCHITECTURE_ANALYSIS.md** | Deep dive | Understanding design |
| **BUILD_SUMMARY.md** | What's built | Current status |
| **ENHANCEMENT_PLAN.md** | ⭐ Full plan | Strategic planning |
| **BACKEND_MIGRATION_GUIDE.md** | ⭐ Step-by-step | Phase 1 execution |
| **ROADMAP.md** | ⭐ Timeline | Week-by-week tracking |

---

**Status:** Ready to begin Phase 1!
**Next Action:** Follow `BACKEND_MIGRATION_GUIDE.md` Step 1

Good luck with DIS 2026! 🚀
