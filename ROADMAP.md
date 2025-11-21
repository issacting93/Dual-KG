# Dual-KG Roadmap: Next Steps

**Last Updated**: 2025-01-20  
**Current Status**: Core visualizations complete, backend API functional with heuristic classification

---

## 🎯 Immediate Next Steps (This Week)

### 1. **Test & Validate Current System** ⚡
**Priority**: Critical  
**Time**: 2-3 hours

**Tasks**:
- [ ] Process 10-20 conversations from different datasets
- [ ] Verify all 4 visualization modes work with real data
- [ ] Check API endpoints return correct data structures
- [ ] Validate role positions make sense
- [ ] Document any bugs or issues

**Success Criteria**:
- Visualizations display real data (not empty)
- Role positions reflect conversation patterns
- No console errors or API failures

### 2. **Improve Error Handling & User Feedback** 🔧
**Priority**: High  
**Time**: 1-2 hours

**Tasks**:
- [ ] Add helpful "No data" messages when no conversations processed
- [ ] Show loading states during API calls
- [ ] Display error messages if API fails
- [ ] Add tooltips explaining what each visualization shows
- [ ] Create quick start guide for new users

**Files to Update**:
- `RoleEmergencePane.tsx` - Better loading/error states
- `RoleEmergenceSpace.tsx` - Add help text
- `TensionAsymmetryLens.tsx` - Explain metrics

---

## 🚀 Short-Term Improvements (Next 2 Weeks)

### 3. **LLM-Based Role Classification** 🧠
**Priority**: High  
**Time**: 1-2 days  
**Impact**: Significantly improves classification accuracy

**Current Problem**: Classification uses heuristics (constraint levels, role families)  
**Solution**: Use LLM to analyze conversation content and classify roles

**Implementation**:
```javascript
// New function in roleEmergenceAnalysis.js
async function classifyRoleWithLLM(roleId, conversation, markers, llmClient) {
  const prompt = `
    Analyze this conversation and classify the role "${roleId}":
    
    Conversation: ${conversation.text}
    Detected Markers: ${markers.map(m => m.nodeId).join(', ')}
    
    Classify:
    1. Assigned (0-1): How much was this role designer-intended vs. user-driven?
    2. Affective (0-1): How much is this relationship-focused vs. task-focused?
    3. Reasoning: Why did you classify it this way?
    
    Return JSON: { assignedScore, affectiveScore, reasoning }
  `;
  
  return await llmClient.classify(prompt);
}
```

**Tasks**:
- [ ] Add `classifyRoleWithLLM()` to `LLMClient`
- [ ] Update `analyzeRoleEmergence()` to use LLM classification
- [ ] Cache results to avoid repeated API calls
- [ ] Fallback to heuristics if LLM fails
- [ ] Test with sample conversations

**Files to Create/Update**:
- `backend/src/services/roleEmergenceAnalysis.js` - Add LLM classification
- `backend/src/llmClient.js` - Add `classify()` method

### 4. **Content Analysis for Better Positioning** 📊
**Priority**: High  
**Time**: 1-2 days

**Enhancement**: Analyze conversation text to improve role positioning

**Features**:
- Language formality analysis → Instrumental vs. Affective
- Emotional vocabulary detection → Affective score
- Request patterns → Assigned vs. Emergent
- Context analysis → Role transitions

**Tasks**:
- [ ] Add text analysis utilities
- [ ] Calculate language features (formality, emotion, etc.)
- [ ] Use features to refine role positions
- [ ] Combine with LLM classification

### 5. **Enhanced Tension Metrics** ⚖️
**Priority**: Medium  
**Time**: 1 day

**Current**: Uses fixed heuristics based on constraint levels  
**Improvement**: Calculate from actual conversation analysis

**New Metrics**:
- **Reciprocity**: Analyze if user expects/gets mutual exchange
- **Stakes**: Detect consequences mentioned or implied
- **Authentic Care**: Analyze language for genuine vs. simulated care
- **Emotional Safety**: Detect vulnerability and trust indicators

**Tasks**:
- [ ] Add conversation content analysis
- [ ] Calculate metrics from text patterns
- [ ] Compare with human-human baselines
- [ ] Update `calculateTensionMetrics()`

---

## 📈 Medium-Term Enhancements (Next Month)

### 6. **Role Discovery** 🔍
**Priority**: Medium  
**Time**: 3-5 days

**Goal**: Discover novel roles not in the domain graph

**Approach**:
- Cluster conversations by marker patterns
- Identify recurring role combinations
- Use LLM to name and describe new roles
- Add to domain graph dynamically

**Tasks**:
- [ ] Implement conversation clustering
- [ ] Pattern detection algorithm
- [ ] LLM-based role naming
- [ ] UI for reviewing discovered roles

### 7. **Temporal Analysis & Trajectories** 📅
**Priority**: Medium  
**Time**: 2-3 days

**Enhancement**: Track role evolution over time

**Features**:
- Role transitions within conversations
- Role stability over multiple sessions
- Trigger detection (what causes role changes)
- Predictive modeling (likely next roles)

**Tasks**:
- [ ] Store conversation timestamps
- [ ] Track role sequences
- [ ] Detect transition patterns
- [ ] Visualize trajectories in Role Space

### 8. **Real-Time Updates** ⚡
**Priority**: Medium  
**Time**: 2-3 days

**Enhancement**: Update visualizations as conversations are processed

**Implementation**:
- WebSocket connection between frontend and backend
- Push updates when new markers extracted
- Auto-refresh visualizations
- Live trajectory updates

**Tasks**:
- [ ] Add WebSocket server to backend
- [ ] Create WebSocket client in frontend
- [ ] Implement update broadcasting
- [ ] Add real-time visualization updates

### 9. **User Self-Reporting** 👤
**Priority**: Low  
**Time**: 1-2 days

**Feature**: Allow users to label their perceived roles

**Benefits**:
- Validate classification accuracy
- Capture subjective experience
- Improve algorithms with feedback

**Tasks**:
- [ ] Add UI for role labeling
- [ ] Store user labels
- [ ] Compare with system classification
- [ ] Use for algorithm improvement

---

## 🔬 Long-Term Research & Development

### 10. **Cross-Cultural Adaptation** 🌍
**Priority**: Research  
**Time**: Ongoing

**Goal**: Adapt classification for different cultural contexts

**Tasks**:
- [ ] Research cultural role norms
- [ ] Create cultural baseline datasets
- [ ] Implement cultural adaptation logic
- [ ] Test with diverse conversation data

### 11. **Machine Learning Models** 🤖
**Priority**: Research  
**Time**: 2-4 weeks

**Goal**: Train ML models for role classification

**Approach**:
- Collect labeled conversation dataset
- Train classification models
- Fine-tune on domain-specific data
- Deploy alongside LLM classification

### 12. **Intervention System** 🛡️
**Priority**: Research  
**Time**: 1-2 weeks

**Goal**: Automatically detect and respond to risky role patterns

**Features**:
- Alert when dangerous roles detected
- Suggest interventions
- Provide resources (crisis hotlines, etc.)
- Track intervention effectiveness

---

## 📋 Recommended Priority Order

### Week 1: Foundation
1. ✅ Test & validate current system
2. ✅ Improve error handling
3. 🚀 Start LLM-based classification

### Week 2: Core Improvements
4. 🚀 Complete LLM-based classification
5. 🚀 Add content analysis
6. 🚀 Enhance tension metrics

### Week 3-4: Advanced Features
7. 📈 Role discovery
8. 📈 Temporal analysis
9. 📈 Real-time updates

### Month 2+: Research & Scale
10. 🔬 Cross-cultural adaptation
11. 🔬 ML models
12. 🔬 Intervention system

---

## 🎯 Quick Wins (Can Do Today)

If you want immediate improvements without major refactoring:

1. **Better Loading States** (30 min)
   - Add spinners and "Loading..." messages
   - Show progress during API calls

2. **Help Text** (30 min)
   - Add tooltips explaining each visualization
   - Create "What am I looking at?" guide

3. **Error Messages** (30 min)
   - Show helpful messages when no data
   - Explain how to process conversations

4. **Visual Polish** (1 hour)
   - Improve colors and contrast
   - Add smooth transitions
   - Better spacing and layout

---

## 🚨 Critical Issues to Address

### 1. **Classification Accuracy**
**Problem**: Heuristic-based classification is only ~60-70% accurate  
**Impact**: Visualizations may show incorrect role positions  
**Solution**: Implement LLM-based classification (Priority #3)

### 2. **No Role Discovery**
**Problem**: Can't detect roles not in the domain graph  
**Impact**: Misses truly emergent roles  
**Solution**: Implement role discovery (Priority #6)

### 3. **Static Tension Metrics**
**Problem**: Tension calculated from constraint levels, not conversation content  
**Impact**: May not reflect actual relationship dynamics  
**Solution**: Enhance tension metrics (Priority #5)

---

## 💡 Recommended Next Action

**Start with**: **LLM-Based Role Classification** (#3)

**Why**:
- Biggest impact on accuracy
- Addresses core limitation
- Builds on existing LLM infrastructure
- Can be done incrementally (start with one role type)

**How to Start**:
1. Add `classifyRole()` method to `LLMClient`
2. Test with a few sample conversations
3. Compare LLM results vs. heuristic results
4. Gradually replace heuristics with LLM classification
5. Keep heuristics as fallback

**Expected Outcome**:
- Classification accuracy: 60-70% → 80-90%
- More accurate role positioning
- Better visualization insights

---

## 📊 Success Metrics

Track these to measure progress:

- **Classification Accuracy**: % of roles correctly positioned
- **User Satisfaction**: Feedback on visualization usefulness
- **System Performance**: API response times, error rates
- **Data Quality**: % of conversations successfully processed
- **Feature Adoption**: Which visualizations users prefer

---

**Next Immediate Step**: Test the current system with real conversations, then implement LLM-based classification.
