# Visualizing Emergent Social Roles

**Date:** 2025-11-17  
**Focus:** Discovering and visualizing roles that emerge from conversation data  
**Approach:** Pattern discovery vs. predefined classification

---

## 🎯 The Concept: Emergent vs. Predefined Roles

### Current System (Predefined Roles)
- **Domain KG** contains fixed roles: `role_seeker`, `role_learner`, `role_expert`, etc.
- **LLM extracts** which predefined role best matches each utterance
- **Classification approach**: "Which of these known roles fits best?"

### Emergent Roles (Discovery Approach)
- **No predefined roles** - roles are discovered from patterns in the data
- **Clustering/pattern analysis** identifies recurring interaction patterns
- **Discovery approach**: "What roles naturally emerge from these conversations?"

---

## 🎯 Critical Clarification: Granularity Levels

Before discussing discovery methods, we must clarify **at what level** emergent roles operate:

### Three Levels of Analysis

#### Level 1: **Utterance-Level Roles** (Micro)
- **Granularity**: Each utterance gets a role
- **Example**: Turn 1: `role_seeker`, Turn 2: `role_helper`, Turn 3: `role_peer`
- **Use case**: Fine-grained interaction dynamics
- **Challenge**: High variability, harder to cluster

#### Level 2: **Conversation-Level Roles** (Macro)
- **Granularity**: Entire conversation gets ONE dominant role
- **Example**: Conversation #123 is "Collaborative Problem-Solving"
- **Use case**: Overall interaction style classification
- **Challenge**: Loses within-conversation dynamics

#### Level 3: **Trajectory Patterns** (Sequential)
- **Granularity**: Sequences of roles within conversations
- **Example**: Pattern: `seeker → learner → peer → collaborator`
- **Use case**: Understanding role evolution and transitions
- **Challenge**: Requires temporal sequence analysis

### Recommended Approach: **Multi-Level Discovery**

```typescript
interface MultiLevelEmergentRole {
  // Level 1: Utterance clusters
  utteranceClusters: {
    clusterId: string;
    avgMarkerProfile: MarkerProfile;
    exampleUtterances: string[];
  }[];

  // Level 2: Conversation clusters
  conversationClusters: {
    clusterId: string;
    dominantMarkers: MarkerProfile;
    exampleConversations: string[];
  }[];

  // Level 3: Trajectory patterns
  trajectoryPatterns: {
    patternId: string;
    sequence: string[];
    frequency: number;
    exampleConversations: string[];
  }[];
}
```

**For this document, we'll focus primarily on Level 2 (conversation-level) with extensions to Level 3 (trajectories).**

---

## 📊 What Kind of Domain KG Would Support This?

### Option 1: **Dual-Layer Architecture** (Recommended)

```
┌─────────────────────────────────────────┐
│  Layer 1: Domain KG (Predefined)       │
│  - Fixed ontology                       │
│  - Used for initial extraction          │
│  - Provides baseline markers            │
└─────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────┐
│  Layer 2: Emergent Pattern KG          │
│  - Discovered from data                 │
│  - Clusters of co-occurring markers     │
│  - Temporal patterns                    │
│  - Cross-conversation similarities      │
└─────────────────────────────────────────┘
```

**Structure:**
```json
{
  "type": "EmergentPatternKG",
  "version": "0.1.0",
  "discoveredRoles": [
    {
      "id": "emergent_role_001",
      "label": "Collaborative Problem Solver",
      "confidence": 0.89,
      "discoveryMethod": "marker_co_occurrence",
      "characteristics": {
        "frequentMarkers": [
          "role_peer",
          "move_agree",
          "stance_collaborative"
        ],
        "markerCoOccurrence": {
          "role_peer + move_agree": 0.78,
          "role_peer + stance_collaborative": 0.65
        },
        "temporalPattern": "early_establishment",
        "conversationCount": 142,
        "avgConfidence": 0.82
      },
      "linguisticFeatures": {
        "commonPhrases": [
          "let's try",
          "what if we",
          "together we can"
        ],
        "pronounUsage": {
          "we": 0.45,
          "I": 0.30,
          "you": 0.25
        }
      },
      "sourceConversations": [
        "conv_001", "conv_045", "conv_123"
      ],
      "validated": false,
      "discoveredAt": "2025-11-17T10:30:00Z"
    }
  ],
  "roleRelationships": [
    {
      "source": "emergent_role_001",
      "target": "emergent_role_002",
      "type": "TRANSITIONS_TO",
      "frequency": 0.34,
      "avgTransitionTime": 5.2
    }
  ]
}
```

---

### Option 2: **Hybrid Approach** (Most Practical)

Keep Domain KG for extraction, add **Emergent Role Layer** on top:

```typescript
interface EmergentRole {
  id: string;
  label: string;
  description: string;
  
  // Composition from Domain KG markers
  markerProfile: {
    roles: Array<{ nodeId: string; weight: number }>;
    stances: Array<{ nodeId: string; weight: number }>;
    moves: Array<{ nodeId: string; weight: number }>;
    emotions: Array<{ nodeId: string; weight: number }>;
  };
  
  // Discovery metadata
  discovery: {
    method: 'clustering' | 'co_occurrence' | 'temporal_pattern';
    confidence: number;
    support: number; // How many conversations show this
    stability: number; // How consistent across conversations
  };
  
  // Examples
  exemplars: Array<{
    conversationId: string;
    utteranceIds: string[];
    similarity: number;
  }>;
}
```

---

## 🔬 Discovery Methods

### Method 1: **Marker Co-Occurrence Clustering**

**Process:**
1. Collect all marker combinations from conversations
2. Build co-occurrence matrix
3. Cluster similar marker profiles
4. Name clusters based on common characteristics

**Example:**
```javascript
// Find conversations with similar marker patterns
const markerProfiles = conversations.map(conv => ({
  conversationId: conv.id,
  markers: {
    roles: getRoleMarkers(conv),
    stances: getStanceMarkers(conv),
    moves: getMoveMarkers(conv)
  }
}));

// Cluster using similarity
const clusters = clusterBySimilarity(markerProfiles, {
  similarityThreshold: 0.7,
  minClusterSize: 5
});

// Each cluster becomes an emergent role
const emergentRoles = clusters.map(cluster => ({
  id: `emergent_${cluster.id}`,
  label: generateLabel(cluster),
  markerProfile: getAverageProfile(cluster)
}));
```

---

### Method 2: **Temporal Pattern Discovery**

**Process:**
1. Track marker sequences over time
2. Identify recurring sequences
3. Group similar sequences
4. Extract role transitions

**Example:**
```javascript
// Track role trajectories
const trajectories = conversations.map(conv => ({
  conversationId: conv.id,
  sequence: getRoleSequence(conv) // [role_seeker, role_learner, role_peer]
}));

// Find common patterns
const patterns = findCommonSubsequences(trajectories, {
  minLength: 3,
  minFrequency: 10
});

// Patterns like: seeker → learner → peer = "Progressive Collaborator"
```

---

### Method 3: **Linguistic Feature Clustering**

**Process:**
1. Extract linguistic features (pronouns, politeness, questions, etc.)
2. Cluster conversations by linguistic similarity
3. Map clusters to marker patterns
4. Identify emergent roles

**Example:**
```javascript
// Extract features
const features = conversations.map(conv => ({
  conversationId: conv.id,
  features: {
    pronounRatio: getPronounRatio(conv),
    questionFrequency: getQuestionFrequency(conv),
    politenessMarkers: getPolitenessMarkers(conv),
    imperativeFrequency: getImperativeFrequency(conv)
  }
}));

// Cluster
const clusters = kMeans(features, { k: 6 });

// Map to markers and name
const emergentRoles = clusters.map(cluster => ({
  id: `emergent_${cluster.id}`,
  label: interpretCluster(cluster),
  linguisticProfile: cluster.centroid,
  markerProfile: getAssociatedMarkers(cluster)
}));
```

---

### Method 4: **Bottom-Up Discovery (Solves Circular Reasoning)**

**The Problem:** Methods 1-3 all rely on Domain KG markers, which constrains discovery to the existing ontology. You can't discover truly novel patterns if you're only analyzing predefined markers.

**The Solution:** Start from raw data, THEN map to markers.

**Process:**
1. Extract raw features WITHOUT using Domain KG
2. Cluster conversations by raw similarity
3. Map discovered clusters to Domain KG markers
4. Identify patterns that may not fit Domain KG categories

**Example:**
```javascript
// Step 1: Extract raw features
const rawFeatures = conversations.map(conv => ({
  conversationId: conv.id,

  // Embedding-based features
  semanticEmbedding: getConversationEmbedding(conv), // 384-dim vector

  // Raw linguistic features (no marker ontology)
  features: {
    // Lexical
    vocabularyRichness: calculateTTR(conv),
    averageWordLength: getAvgWordLength(conv),
    sentenceComplexity: getAvgDependencyDepth(conv),

    // Syntactic
    pronounRatio: {
      firstPerson: countPronouns(conv, 'I', 'we', 'my'),
      secondPerson: countPronouns(conv, 'you', 'your'),
      thirdPerson: countPronouns(conv, 'he', 'she', 'they')
    },
    questionRatio: countQuestions(conv) / getTotalUtterances(conv),
    imperativeRatio: countImperatives(conv) / getTotalUtterances(conv),

    // Pragmatic
    turnTakingPattern: getTurnTakingMetrics(conv),
    responseLatency: getAvgResponseTime(conv),
    topicShifts: countTopicShifts(conv),

    // Affective
    sentimentTrajectory: getSentimentProgression(conv),
    emotionalVariance: getEmotionalVariance(conv),

    // Structural
    conversationLength: getTotalUtterances(conv),
    turnBalance: getTurnBalanceRatio(conv),
    backchannelFrequency: countBackchannels(conv)
  }
}));

// Step 2: Reduce dimensionality
const reducedFeatures = UMAP(rawFeatures, {
  nComponents: 10,
  nNeighbors: 15,
  minDist: 0.1
});

// Step 3: Cluster by raw similarity
const rawClusters = HDBSCAN(reducedFeatures, {
  minClusterSize: 5,
  minSamples: 3,
  clusterSelectionEpsilon: 0.5
});

// Step 4: Map clusters to Domain KG markers (post-hoc)
const mappedClusters = rawClusters.map(cluster => {
  const conversations = getConversationsInCluster(cluster);

  // Extract Domain KG markers for these conversations
  const markerProfiles = conversations.map(conv =>
    extractMarkers(conv, domainKG)
  );

  // Find dominant markers in this cluster
  const dominantMarkers = findDominantMarkers(markerProfiles);

  return {
    clusterId: cluster.id,
    rawFeatureProfile: cluster.centroid,
    markerProfile: dominantMarkers,

    // Key insight: markers that DON'T fit well
    markerCoverage: calculateMarkerCoverage(markerProfiles),
    noveltyScore: calculateNovelty(dominantMarkers, domainKG)
  };
});

// Step 5: Identify truly novel patterns
const novelPatterns = mappedClusters.filter(cluster =>
  cluster.noveltyScore > 0.7 || cluster.markerCoverage < 0.5
);
```

**Why This Matters:**
- Discovers patterns that don't fit existing ontology
- Can reveal **gaps** in Domain KG (markers we should add)
- Can reveal **redundancies** in Domain KG (markers that don't distinguish roles)
- Provides validation of Domain KG (do predefined markers capture real patterns?)

**Comparison Output:**
```typescript
interface BottomUpDiscoveryResult {
  // Clusters discovered from raw data
  rawClusters: RawCluster[];

  // How well do Domain KG markers explain these clusters?
  markerExplanationPower: {
    variance_explained: number; // 0-1, how much variance markers capture
    unmappedClusters: RawCluster[]; // Clusters with low marker coverage
    redundantMarkers: string[]; // Markers that don't distinguish clusters
  };

  // Suggested improvements to Domain KG
  suggestions: {
    markersToAdd: Array<{
      suggestedName: string;
      rationale: string;
      supportingClusters: string[];
    }>;
    markersToMerge: Array<{
      markers: string[];
      rationale: string;
    }>;
  };
}
```

---

## 🔬 Clustering Configuration

### Similarity Metrics

Different similarity metrics for different feature types:

```typescript
interface ClusteringConfig {
  // For marker co-occurrence (Method 1)
  markerSimilarity: {
    metric: 'cosine' | 'jaccard' | 'dice';
    // Cosine: Good for weighted profiles
    // Jaccard: Good for binary presence/absence
    // Dice: Like Jaccard but weights matches more heavily
  };

  // For temporal sequences (Method 2)
  sequenceSimilarity: {
    metric: 'levenshtein' | 'needleman_wunsch' | 'dtw';
    // Levenshtein: Edit distance
    // Needleman-Wunsch: Biological sequence alignment
    // DTW: Dynamic time warping for varying-length sequences
  };

  // For linguistic features (Method 3)
  featureSimilarity: {
    metric: 'euclidean' | 'manhattan' | 'mahalanobis';
    // Euclidean: Standard distance
    // Manhattan: Less sensitive to outliers
    // Mahalanobis: Accounts for feature correlations
  };

  // For embeddings (Method 4)
  embeddingSimilarity: {
    metric: 'cosine' | 'dot_product';
    // Cosine: Normalized, good for semantic similarity
    // Dot product: If embeddings are pre-normalized
  };

  // Dimensionality reduction (if needed)
  dimensionalityReduction?: {
    method: 'pca' | 'umap' | 'tsne' | 'none';
    targetDimensions: number;
    // PCA: Linear, fast, interpretable
    // UMAP: Non-linear, preserves global + local structure
    // t-SNE: Non-linear, good for visualization, not for clustering
  };
}
```

**Recommended Configurations:**

```typescript
// Conservative: Prefer precision over recall
const conservativeConfig = {
  markerSimilarity: { metric: 'cosine' },
  sequenceSimilarity: { metric: 'needleman_wunsch' },
  featureSimilarity: { metric: 'mahalanobis' },
  similarityThreshold: 0.75, // High threshold = tighter clusters
  minClusterSize: 10
};

// Exploratory: Prefer recall over precision
const exploratoryConfig = {
  markerSimilarity: { metric: 'jaccard' },
  sequenceSimilarity: { metric: 'levenshtein' },
  featureSimilarity: { metric: 'euclidean' },
  similarityThreshold: 0.5, // Low threshold = more clusters
  minClusterSize: 3
};

// Balanced: Middle ground
const balancedConfig = {
  markerSimilarity: { metric: 'cosine' },
  sequenceSimilarity: { metric: 'dtw' },
  featureSimilarity: { metric: 'euclidean' },
  dimensionalityReduction: { method: 'umap', targetDimensions: 10 },
  similarityThreshold: 0.65,
  minClusterSize: 5
};
```

---

### Determining Number of Clusters

**The Problem:** How many emergent roles should we discover? Too few = lose nuance, too many = overfitting.

**Solutions:**

#### Approach 1: **Elbow Method**
```javascript
function findOptimalK(data, maxK = 20) {
  const wcss = []; // Within-cluster sum of squares

  for (let k = 1; k <= maxK; k++) {
    const clustering = kMeans(data, { k });
    wcss.push(clustering.inertia);
  }

  // Find elbow (point of diminishing returns)
  const elbow = findElbowPoint(wcss);
  return elbow;
}

// Visual output: Plot WCSS vs. k, look for "elbow"
```

#### Approach 2: **Silhouette Analysis**
```javascript
function silhouetteAnalysis(data, minK = 2, maxK = 15) {
  const scores = [];

  for (let k = minK; k <= maxK; k++) {
    const clustering = kMeans(data, { k });
    const silhouetteScore = calculateSilhouette(data, clustering);
    scores.push({ k, score: silhouetteScore });
  }

  // Choose k with highest silhouette score
  return scores.reduce((best, curr) =>
    curr.score > best.score ? curr : best
  );
}

// Silhouette score: -1 to 1
// > 0.7: Strong structure
// 0.5-0.7: Reasonable structure
// 0.25-0.5: Weak structure
// < 0.25: No substantial structure
```

#### Approach 3: **Hierarchical Clustering + Dendrogram**
```javascript
function hierarchicalClustering(data) {
  const linkage = performHierarchicalClustering(data, {
    method: 'ward' // Minimizes within-cluster variance
  });

  // Visual dendrogram shows natural cluster boundaries
  const dendrogram = createDendrogram(linkage);

  // Cut at different heights to explore different k values
  return {
    dendrogram,
    suggestedCuts: findNaturalCuts(linkage)
  };
}
```

#### Approach 4: **HDBSCAN (No k required)**
```javascript
// HDBSCAN automatically determines number of clusters
function adaptiveClustering(data) {
  const clustering = HDBSCAN(data, {
    minClusterSize: 5,
    minSamples: 3,
    clusterSelectionEpsilon: 0.5
  });

  return {
    nClusters: clustering.labels.filter(l => l !== -1).length,
    clusters: clustering.labels,
    outliers: clustering.labels.filter(l => l === -1),
    clusterStability: clustering.clusterPersistence
  };
}
```

#### Approach 5: **Domain-Driven** (Recommended for research)
```javascript
function domainDrivenK(data, researchGoals) {
  // Run multiple k values
  const kRange = [3, 5, 7, 10, 12, 15];
  const clusterings = kRange.map(k => ({
    k,
    clustering: kMeans(data, { k }),
    silhouette: calculateSilhouette(data, clustering),
    interpretability: null // Manual rating
  }));

  // Researcher manually evaluates interpretability
  // Choose k that balances:
  // 1. Statistical quality (silhouette)
  // 2. Interpretability (can we understand the roles?)
  // 3. Research utility (answers our questions?)

  return clusterings;
}
```

**Recommendation:** Use multiple methods and triangulate:
```typescript
interface ClusterNumberDetermination {
  statistical: {
    elbowMethod: number;
    silhouetteOptimal: number;
    hdbscanAutomatic: number;
  };
  qualitative: {
    interpretabilityRatings: { k: number; rating: number }[];
    researcherChoice: number;
  };
  final: number; // Consensus across methods
  rationale: string;
}
```

---

## 🏷️ Label Generation Strategy

**The Problem:** Clustering algorithms group similar conversations, but they don't tell you WHAT to call each cluster. Automatic label generation is hard and often produces meaningless names.

**The Solution:** Hybrid human-AI labeling workflow with systematic validation.

---

### Workflow 1: **Exemplar-Based Manual Labeling** (Most Reliable)

```typescript
interface LabelingWorkflow {
  // Step 1: Present exemplars to researcher
  presentExemplars(cluster: Cluster): ExemplarSet {
    return {
      clusterId: cluster.id,

      // Most representative conversations
      prototypes: selectPrototypes(cluster, n: 3),

      // Edge cases (low similarity to centroid)
      peripheralCases: selectPeripheralCases(cluster, n: 2),

      // Feature summary
      dominantFeatures: {
        markerProfile: cluster.avgMarkerProfile,
        linguisticProfile: cluster.avgLinguisticProfile,
        distinguishingFeatures: findDistinguishingFeatures(cluster)
      },

      // Context
      comparisonToOtherClusters: compareToAllClusters(cluster)
    };
  }

  // Step 2: Researcher labels cluster
  manualLabel(exemplarSet: ExemplarSet): Label {
    // Researcher reads exemplars and assigns:
    return {
      name: "Collaborative Problem Solver", // Short name
      description: "Conversations where both parties work together...",
      confidence: "high" | "medium" | "low",
      notes: "Some overlap with 'Helper' cluster but more balanced"
    };
  }

  // Step 3: Validation by second researcher
  validateLabel(cluster: Cluster, label: Label): Validation {
    // Second researcher reviews and rates agreement
    return {
      agrees: true,
      alternativeName?: "Co-Problem Solver",
      refinedDescription?: "...",
      interRaterAgreement: 0.85
    };
  }

  // Step 4: Consensus
  resolveDisagreements(labels: Label[]): FinalLabel {
    // Discuss disagreements, reach consensus
    return consensusLabel;
  }
}
```

**Best for:** Small to medium datasets (< 500 conversations), research projects, exploratory analysis

---

### Workflow 2: **LLM-Assisted Labeling** (Faster, Less Reliable)

```typescript
interface LLMAssistedLabeling {
  // Step 1: Generate candidate labels using LLM
  generateCandidateLabels(cluster: Cluster): CandidateLabel[] {
    const exemplars = selectPrototypes(cluster, n: 5);

    const prompt = `
      Here are 5 representative conversations from a cluster:
      ${exemplars.map(e => e.text).join('\n\n---\n\n')}

      This cluster has the following characteristics:
      - Dominant markers: ${cluster.dominantMarkers}
      - Pronoun usage: ${cluster.pronounProfile}
      - Question frequency: ${cluster.questionFreq}

      Generate 3 distinct names for the role that characterizes these conversations.
      For each name, provide:
      1. A short role name (2-4 words)
      2. A one-sentence description
      3. Key distinguishing features
    `;

    const llmResponse = await callLLM(prompt);
    return parseCandidateLabels(llmResponse);
  }

  // Step 2: Researcher selects or refines
  selectLabel(candidates: CandidateLabel[]): Label {
    // Researcher picks best candidate or creates hybrid
    return selectedLabel;
  }

  // Step 3: Validation
  validateLLMLabel(cluster: Cluster, label: Label): boolean {
    // Check if label applies to random sample from cluster
    const sample = randomSample(cluster, n: 10);
    const labelApplies = sample.map(conv =>
      doesLabelApply(conv, label) // Researcher judgment
    );

    return mean(labelApplies) > 0.8; // 80% threshold
  }
}
```

**Best for:** Large datasets, rapid prototyping, preliminary analysis

---

### Workflow 3: **Feature-Based Automatic Labeling** (Descriptive, Not Interpretive)

```typescript
interface AutomaticDescriptiveLabeling {
  generateDescriptiveLabel(cluster: Cluster): DescriptiveLabel {
    const dominant = cluster.dominantFeatures;

    // Build label from dominant features
    const components = [];

    // Role dimension
    if (dominant.role === 'role_peer') {
      components.push('Peer');
    } else if (dominant.role === 'role_helper') {
      components.push('Helper');
    }

    // Stance dimension
    if (dominant.stance === 'stance_collaborative') {
      components.push('Collaborative');
    }

    // Behavioral dimension
    if (dominant.questionRatio > 0.5) {
      components.push('Inquisitive');
    }

    return {
      name: components.join(' '),
      description: `Cluster characterized by ${dominant.role} (${dominant.roleWeight}), ${dominant.stance} (${dominant.stanceWeight})`,
      isAutoGenerated: true,
      needsManualReview: true
    };
  }
}
```

**Best for:** Initial exploration, automated pipelines, datasets too large for manual labeling

**Warning:** These labels are descriptive, not interpretive. "Peer Collaborative Inquisitive" describes features but may not capture the essence of the role.

---

### Workflow 4: **Grounded Theory Approach** (Most Rigorous)

```typescript
interface GroundedTheoryLabeling {
  // Step 1: Open coding
  openCoding(cluster: Cluster): Code[] {
    // Researcher reads conversations and identifies concepts
    const codes = [];

    for (const conv of cluster.conversations.slice(0, 20)) {
      const observedConcepts = identifyConcepts(conv);
      codes.push(...observedConcepts);
    }

    return codes; // e.g., ["asking for help", "offering ideas", "building on responses"]
  }

  // Step 2: Axial coding
  axialCoding(codes: Code[]): Theme[] {
    // Group related codes into themes
    return groupCodesIntoThemes(codes);
    // e.g., "collaborative knowledge building"
  }

  // Step 3: Selective coding
  selectiveCoding(themes: Theme[]): CoreCategory {
    // Identify core category that explains cluster
    return identifyCoreCategory(themes);
    // e.g., "Co-Construction of Understanding"
  }

  // Step 4: Theoretical saturation
  validateSaturation(cluster: Cluster, coreCategory: CoreCategory): boolean {
    // Read more conversations until no new concepts emerge
    const additionalSample = cluster.conversations.slice(20, 40);
    const newConcepts = findNewConcepts(additionalSample, coreCategory);

    return newConcepts.length === 0; // Saturation reached
  }
}
```

**Best for:** Deep qualitative research, theory building, publishable research

---

### Comparison of Approaches

| Approach | Speed | Reliability | Scalability | Research Rigor |
|----------|-------|-------------|-------------|----------------|
| Exemplar-Based Manual | Slow | High | Low | High |
| LLM-Assisted | Medium | Medium | Medium | Medium |
| Feature-Based Auto | Fast | Low | High | Low |
| Grounded Theory | Very Slow | Very High | Very Low | Very High |

---

### Recommended Hybrid Strategy

```typescript
interface HybridLabelingStrategy {
  // Phase 1: Auto-generate descriptive labels (fast exploration)
  phase1() {
    clusters.forEach(cluster => {
      cluster.provisionalLabel = generateDescriptiveLabel(cluster);
    });
  }

  // Phase 2: LLM suggests interpretive labels
  phase2() {
    clusters.forEach(cluster => {
      cluster.candidateLabels = generateCandidateLabels(cluster);
    });
  }

  // Phase 3: Manual review and refinement
  phase3() {
    clusters.forEach(cluster => {
      // Researcher reviews descriptive + candidates
      cluster.manualLabel = researcherSelectsAndRefines(
        cluster.provisionalLabel,
        cluster.candidateLabels
      );
    });
  }

  // Phase 4: Independent validation
  phase4() {
    clusters.forEach(cluster => {
      // Second researcher validates
      cluster.validatedLabel = secondResearcherValidates(cluster.manualLabel);
      cluster.interRaterReliability = calculateKappa(
        cluster.manualLabel,
        cluster.validatedLabel
      );
    });
  }

  // Phase 5: Consensus and finalization
  phase5() {
    clusters.forEach(cluster => {
      if (cluster.interRaterReliability < 0.7) {
        // Low agreement = discuss and revise
        cluster.finalLabel = resolveDisagreement(cluster);
      } else {
        cluster.finalLabel = cluster.manualLabel;
      }
    });
  }
}
```

---

### Label Quality Criteria

A good emergent role label should be:

```typescript
interface LabelQualityCriteria {
  // 1. Distinctive
  distinctive: {
    criterion: "Clearly different from other cluster labels",
    test: "Can you distinguish this role from others by name alone?",
    metric: "Label uniqueness score"
  };

  // 2. Descriptive
  descriptive: {
    criterion: "Captures key characteristics of the cluster",
    test: "Does the label reflect dominant features?",
    metric: "Feature-label alignment score"
  };

  // 3. Interpretable
  interpretable: {
    criterion: "Meaningful to humans unfamiliar with the data",
    test: "Can someone understand the role without seeing examples?",
    metric: "Naive rater comprehension score"
  };

  // 4. Concise
  concise: {
    criterion: "Short enough to remember and use",
    test: "Can you say it in one breath?",
    metric: "2-5 words maximum"
  };

  // 5. Theory-aligned (if applicable)
  theoryAligned?: {
    criterion: "Connects to existing theoretical frameworks",
    test: "Does this role relate to established concepts?",
    metric: "Theoretical mapping score"
  };

  // 6. Data-grounded
  dataGrounded: {
    criterion: "Based on observed patterns, not assumptions",
    test: "Can you point to specific examples?",
    metric: "Exemplar representativeness"
  };
}
```

---

### Examples of Good vs. Bad Labels

**Bad Labels:**
- "Cluster 1" ❌ (not interpretable)
- "High Question Low Politeness" ❌ (descriptive but not meaningful)
- "The Socratic Interlocutor Engaging in Maieutic Dialogue" ❌ (too verbose)
- "Helper" ❌ (too generic, conflicts with predefined roles)

**Good Labels:**
- "Collaborative Problem Solver" ✓ (clear, distinctive, meaningful)
- "Gradual Learner" ✓ (captures progression pattern)
- "Peer Brainstormer" ✓ (indicates relationship and activity)
- "Supportive Challenger" ✓ (captures dual nature)

---

## ✅ Validation Framework

**The Problem:** How do you know if discovered clusters are real patterns vs. statistical artifacts?

**The Solution:** Multi-level validation combining statistical, qualitative, and predictive approaches.

---

### Level 1: **Internal Validation (Cluster Quality)**

```typescript
interface InternalValidation {
  // 1. Cohesion: Are cluster members similar to each other?
  cohesion: {
    metric: 'silhouette_score',
    calculation: calculateSilhouette(cluster),
    threshold: {
      excellent: 0.7,
      good: 0.5,
      acceptable: 0.25,
      poor: 0.0
    },
    interpretation: "Higher = members are more similar to each other than to other clusters"
  };

  // 2. Separation: Are clusters distinct from each other?
  separation: {
    metric: 'davies_bouldin_index',
    calculation: calculateDaviesBouldin(clusters),
    threshold: {
      excellent: 0.5,
      good: 1.0,
      acceptable: 1.5,
      poor: 2.0
    },
    interpretation: "Lower = clusters are more separated"
  };

  // 3. Density: Are clusters well-defined?
  density: {
    metric: 'calinski_harabasz_score',
    calculation: calculateCalinskiHarabasz(data, clusters),
    interpretation: "Higher = clusters are denser and better separated"
  };

  // 4. Dunn Index: Compactness and separation combined
  dunnIndex: {
    metric: 'dunn_index',
    calculation: calculateDunnIndex(clusters),
    threshold: {
      good: 0.5,
      acceptable: 0.2
    },
    interpretation: "Higher = better clustering (compact + separated)"
  };
}
```

**Implementation:**
```javascript
function validateInternalQuality(clusters, data) {
  const metrics = {
    silhouette: calculateSilhouetteScore(data, clusters),
    daviesBouldin: calculateDaviesBouldinIndex(clusters),
    calinskiHarabasz: calculateCalinskiHarabaszScore(data, clusters),
    dunn: calculateDunnIndex(clusters)
  };

  const quality = assessQuality(metrics);

  return {
    metrics,
    overall: quality,
    recommendation: quality < 0.5
      ? "Consider adjusting clustering parameters"
      : "Clustering quality is acceptable"
  };
}
```

---

### Level 2: **Stability Validation (Robustness)**

```typescript
interface StabilityValidation {
  // 1. Bootstrap Stability
  bootstrapStability: {
    method: "Resample data, recluster, measure agreement",
    implementation: async function() {
      const iterations = 100;
      const agreements = [];

      for (let i = 0; i < iterations; i++) {
        const sample = bootstrapSample(data);
        const newClusters = cluster(sample);
        const agreement = compareClusterings(originalClusters, newClusters);
        agreements.push(agreement);
      }

      return {
        meanStability: mean(agreements),
        stdStability: std(agreements),
        interpretation: mean(agreements) > 0.8 ? "Stable" : "Unstable"
      };
    }
  };

  // 2. Cross-Validation Stability
  crossValidation: {
    method: "K-fold CV, cluster each fold, measure consistency",
    implementation: function() {
      const k = 5;
      const folds = createKFolds(data, k);
      const consistencies = [];

      for (let i = 0; i < k; i++) {
        const trainFolds = folds.filter((_, idx) => idx !== i);
        const testFold = folds[i];

        const trainClusters = cluster(trainFolds);
        const assignments = assignToNearestCluster(testFold, trainClusters);

        consistencies.push(calculateConsistency(assignments));
      }

      return mean(consistencies);
    }
  };

  // 3. Parameter Sensitivity
  parameterSensitivity: {
    method: "Vary clustering parameters, measure result stability",
    implementation: function() {
      const baseParams = { k: 5, threshold: 0.65 };
      const variations = [
        { k: 4, threshold: 0.65 },
        { k: 6, threshold: 0.65 },
        { k: 5, threshold: 0.60 },
        { k: 5, threshold: 0.70 }
      ];

      const baseClusters = cluster(data, baseParams);
      const agreements = variations.map(params => {
        const variedClusters = cluster(data, params);
        return compareClusterings(baseClusters, variedClusters);
      });

      return {
        sensitivity: 1 - mean(agreements),
        robust: mean(agreements) > 0.75
      };
    }
  };
}
```

---

### Level 3: **External Validation (Ground Truth)**

```typescript
interface ExternalValidation {
  // 1. Expert Annotation Comparison
  expertAnnotation: {
    method: "Compare clusters to expert-coded roles",
    implementation: async function() {
      // Have experts independently code 50-100 conversations
      const expertCodes = await getExpertAnnotations(sampleData);

      // Compare cluster assignments to expert codes
      const adjustedRandIndex = calculateARI(
        clusterAssignments,
        expertCodes
      );

      const normalizedMutualInfo = calculateNMI(
        clusterAssignments,
        expertCodes
      );

      return {
        ari: adjustedRandIndex, // -1 to 1, higher = better agreement
        nmi: normalizedMutualInfo, // 0 to 1, higher = better agreement
        interpretation: adjustedRandIndex > 0.6
          ? "Good agreement with experts"
          : "Poor agreement with experts"
      };
    }
  };

  // 2. Inter-Rater Reliability
  interRaterReliability: {
    method: "Multiple researchers label same clusters",
    implementation: function() {
      const researchers = ['R1', 'R2', 'R3'];
      const labels = researchers.map(r =>
        labelClusters(clusters, researcher: r)
      );

      const fleissKappa = calculateFleissKappa(labels);
      const krippendorffAlpha = calculateKrippendorffAlpha(labels);

      return {
        fleissKappa, // 0 to 1, > 0.6 = substantial agreement
        krippendorffAlpha, // 0 to 1, > 0.667 = acceptable
        agreement: fleissKappa > 0.6 ? "Acceptable" : "Insufficient"
      };
    }
  };

  // 3. Theoretical Alignment
  theoreticalAlignment: {
    method: "Map clusters to existing theoretical frameworks",
    implementation: function() {
      // Map discovered roles to theory (e.g., Grice's maxims, Brown & Levinson's politeness)
      const theoreticalMapping = mapToTheory(clusters);

      return {
        mappedClusters: theoreticalMapping.filter(m => m.confidence > 0.7).length,
        unmappedClusters: theoreticalMapping.filter(m => m.confidence < 0.5).length,
        novelty: "High unmapped count suggests new patterns beyond existing theory"
      };
    }
  };
}
```

---

### Level 4: **Predictive Validation (Utility)**

```typescript
interface PredictiveValidation {
  // 1. Outcome Prediction
  outcomePrediction: {
    question: "Do emergent roles predict conversation outcomes?",
    implementation: function() {
      // Can we predict success/satisfaction from role assignment?
      const model = trainPredictiveModel({
        features: roleAssignments,
        target: conversationOutcomes
      });

      return {
        accuracy: model.accuracy,
        f1Score: model.f1,
        interpretation: model.accuracy > 0.7
          ? "Roles have predictive utility"
          : "Roles don't predict outcomes well"
      };
    }
  };

  // 2. Transfer Learning
  transferLearning: {
    question: "Do discovered roles generalize to new data?",
    implementation: async function() {
      // Train clustering on Dataset A
      const clustersA = cluster(datasetA);

      // Apply to Dataset B (different context/domain)
      const assignmentsB = assignToNearestCluster(datasetB, clustersA);

      // Measure fit quality
      const transferQuality = assessTransferQuality(assignmentsB);

      return {
        transferQuality,
        generalization: transferQuality > 0.6
          ? "Roles generalize well"
          : "Roles are dataset-specific"
      };
    }
  };

  // 3. Temporal Consistency
  temporalConsistency: {
    question: "Are roles stable over time?",
    implementation: function() {
      // Cluster conversations from Time Period 1
      const clustersT1 = cluster(dataT1);

      // Cluster conversations from Time Period 2
      const clustersT2 = cluster(dataT2);

      // Measure consistency
      const temporalAgreement = compareClusterings(clustersT1, clustersT2);

      return {
        agreement: temporalAgreement,
        stability: temporalAgreement > 0.75 ? "Stable" : "Evolving"
      };
    }
  };
}
```

---

### Level 5: **Qualitative Validation**

```typescript
interface QualitativeValidation {
  // 1. Interpretability Check
  interpretability: {
    method: "Can researchers make sense of clusters?",
    procedure: [
      "Show exemplars to 3 independent researchers",
      "Ask: What characterizes this cluster?",
      "Compare answers to cluster label",
      "Calculate agreement"
    ],
    passingCriteria: "At least 2/3 researchers agree with label"
  };

  // 2. Exemplar Consistency
  exemplarConsistency: {
    method: "Do exemplars actually represent the cluster?",
    procedure: [
      "Show 5 exemplars from cluster to researcher",
      "Show 5 random members from cluster",
      "Ask: Do these all belong to the same role?",
      "Calculate consistency rate"
    ],
    passingCriteria: "At least 80% judged as consistent"
  };

  // 3. Negative Case Analysis
  negativeCaseAnalysis: {
    method: "Examine cases that don't fit well",
    procedure: [
      "Identify conversations with low similarity to cluster centroid",
      "Qualitatively analyze why they're outliers",
      "Determine if they should be recategorized or if cluster is too broad"
    ],
    insights: "Helps refine cluster boundaries"
  };

  // 4. Member Checking (if applicable)
  memberChecking: {
    method: "Show participants their assigned roles",
    procedure: [
      "Present role description to conversation participants",
      "Ask: Does this characterize your interaction?",
      "Collect agreement/disagreement"
    ],
    applicability: "Only if you have access to participants"
  };
}
```

---

### Comprehensive Validation Scorecard

```typescript
interface ValidationScorecard {
  internal: {
    silhouette: number;
    daviesBouldin: number;
    calinskiHarabasz: number;
    overallScore: number;
  };

  stability: {
    bootstrapStability: number;
    crossValidationStability: number;
    parameterSensitivity: number;
    overallScore: number;
  };

  external: {
    expertAgreement?: number;
    interRaterReliability?: number;
    theoreticalAlignment?: number;
    overallScore: number;
  };

  predictive: {
    outcomePrediction?: number;
    transferLearning?: number;
    temporalConsistency?: number;
    overallScore: number;
  };

  qualitative: {
    interpretability: number;
    exemplarConsistency: number;
    overallScore: number;
  };

  // Overall assessment
  overallValidation: {
    totalScore: number;
    confidence: 'very_high' | 'high' | 'moderate' | 'low' | 'very_low';
    recommendations: string[];
  };
}

function assessOverallValidation(scorecard: ValidationScorecard): string {
  const scores = [
    scorecard.internal.overallScore,
    scorecard.stability.overallScore,
    scorecard.external.overallScore,
    scorecard.predictive.overallScore,
    scorecard.qualitative.overallScore
  ];

  const avgScore = mean(scores);

  if (avgScore > 0.8) return "Excellent - publish with confidence";
  if (avgScore > 0.6) return "Good - suitable for research use";
  if (avgScore > 0.4) return "Moderate - exploratory use only";
  return "Poor - reconsider clustering approach";
}
```

---

## 🎨 Visualization Approaches

### 1. **Cluster Visualization in 3D Space**

```typescript
// Position emergent roles in 3D based on marker composition
function layoutEmergentRoles(emergentRoles: EmergentRole[]) {
  return emergentRoles.map(role => {
    // Use marker profile as coordinates
    const x = getRoleDimension(role.markerProfile.roles);
    const y = getStanceDimension(role.markerProfile.stances);
    const z = getMoveDimension(role.markerProfile.moves);
    
    return {
      id: role.id,
      position: [x, y, z],
      size: role.discovery.support, // Bigger = more common
      color: getRoleColor(role),
      label: role.label
    };
  });
}
```

**Visual Features:**
- **Size** = How common this role is (support)
- **Color** = Primary marker dimension
- **Position** = Marker composition in 3D space
- **Connections** = Role transitions
- **Glow** = Discovery confidence

---

### 2. **Role Evolution Timeline**

```typescript
// Show how roles emerge and evolve
interface RoleEvolution {
  role: EmergentRole;
  timeline: Array<{
    timestamp: string;
    conversationCount: number;
    stability: number;
    markerProfile: MarkerProfile;
  }>;
}

// Visualize as:
// - Line chart showing emergence over time
// - Heatmap showing marker composition changes
// - Network showing role relationships
```

---

### 3. **Role Comparison View**

```typescript
// Compare predefined vs. emergent roles
interface RoleComparison {
  predefined: DomainRole;
  emergent: EmergentRole[];
  similarity: number;
  differences: {
    markers: string[];
    linguisticFeatures: string[];
  };
}

// Visualize as:
// - Side-by-side comparison
// - Venn diagram of marker overlap
// - Similarity matrix
```

---

### 4. **Role Network Graph**

```typescript
// Show relationships between emergent roles
interface RoleNetwork {
  nodes: EmergentRole[];
  edges: Array<{
    source: string;
    target: string;
    type: 'TRANSITIONS_TO' | 'CO_OCCURS_WITH' | 'CONFLICTS_WITH';
    strength: number;
  }>;
}

// Visualize as:
// - Force-directed graph
// - Hierarchical clustering tree
// - Sankey diagram for transitions
```

---

## 🛠️ Implementation Architecture

### New Components Needed

```
src/
├── components/
│   ├── visualization/
│   │   ├── EmergentRoleCluster.tsx      # 3D cluster visualization
│   │   ├── RoleEvolutionTimeline.tsx    # Timeline view
│   │   ├── RoleComparisonPanel.tsx      # Compare predefined vs emergent
│   │   └── RoleNetworkGraph.tsx          # Network visualization
│   └── analysis/
│       ├── RoleDiscoveryEngine.ts       # Clustering algorithms
│       ├── PatternAnalyzer.ts           # Pattern detection
│       └── RoleValidator.ts             # Validation logic
├── types/
│   └── emergentRoles.ts                 # Type definitions
└── services/
    └── emergentRoleService.ts           # API/service layer
```

---

### Backend Services

```javascript
// backend/src/services/emergentRoleDiscovery.js

export class EmergentRoleDiscovery {
  /**
   * Discover roles from conversation collection
   */
  async discoverRoles(conversations, method = 'co_occurrence') {
    switch (method) {
      case 'co_occurrence':
        return this.discoverByCoOccurrence(conversations);
      case 'temporal':
        return this.discoverByTemporalPattern(conversations);
      case 'linguistic':
        return this.discoverByLinguisticFeatures(conversations);
      case 'hybrid':
        return this.discoverHybrid(conversations);
    }
  }
  
  /**
   * Co-occurrence clustering
   */
  discoverByCoOccurrence(conversations) {
    // 1. Build marker profiles
    const profiles = conversations.map(conv => 
      this.buildMarkerProfile(conv)
    );
    
    // 2. Calculate similarity matrix
    const similarityMatrix = this.calculateSimilarity(profiles);
    
    // 3. Cluster
    const clusters = this.cluster(similarityMatrix, {
      threshold: 0.7,
      minSize: 5
    });
    
    // 4. Generate roles
    return clusters.map(cluster => 
      this.generateRole(cluster, conversations)
    );
  }
  
  /**
   * Generate role from cluster
   */
  generateRole(cluster, conversations) {
    const avgProfile = this.averageProfile(cluster);
    const exemplars = this.findExemplars(cluster, conversations);
    
    return {
      id: `emergent_${generateId()}`,
      label: this.generateLabel(avgProfile),
      description: this.generateDescription(avgProfile),
      markerProfile: avgProfile,
      discovery: {
        method: 'co_occurrence',
        confidence: this.calculateConfidence(cluster),
        support: cluster.length,
        stability: this.calculateStability(cluster)
      },
      exemplars: exemplars.slice(0, 5)
    };
  }
}
```

---

## 📈 Research Workflow

### Step 1: Data Collection
- Process large conversation dataset (100+ conversations)
- Extract markers using existing Domain KG
- Store marker profiles per conversation

### Step 2: Discovery
- Run clustering algorithms
- Identify patterns
- Generate candidate roles

### Step 3: Validation
- Manual review of exemplars
- Check for meaningful patterns
- Refine clusters

### Step 4: Integration
- Add to visualization
- Compare with predefined roles
- Update Domain KG if patterns are stable

### Step 5: Iteration
- Re-run discovery as data grows
- Track role evolution
- Identify new patterns

---

## 🎯 Use Cases

### 1. **Research: Role Taxonomy Discovery**
- Discover roles that weren't in initial ontology
- Validate or challenge predefined roles
- Build evidence-based role taxonomy

### 2. **Design: User Persona Discovery**
- Identify actual user behaviors (not assumed)
- Design for discovered patterns
- Test design against emergent roles

### 3. **Analysis: Pattern Recognition**
- Find unusual role combinations
- Identify role transitions
- Understand role stability

---

## 🔄 Integration with Current System

### Option A: Separate View
- Add "Emergent Roles" tab/view
- Keep Domain KG visualization separate
- Allow switching between views

### Option B: Overlay
- Show emergent roles alongside Domain KG
- Use different visual style (e.g., dashed outlines)
- Show connections between predefined and emergent

### Option C: Hybrid
- Use Domain KG for extraction
- Use Emergent Roles for analysis
- Show both in same visualization

---

## 📊 Example: What You'd See

### Visualization 1: Cluster View
```
3D Space with:
- 6-8 emergent role clusters (colored spheres)
- Size = how common
- Position = marker composition
- Connections = transitions
- Labels = discovered names
```

### Visualization 2: Comparison Matrix
```
Predefined Roles    |  Emergent Roles        |  Similarity
────────────────────┼───────────────────────┼────────────
role_seeker         |  "Help Seeker"         |  0.89
                    |  "Questioner"          |  0.72
role_peer           |  "Collaborator"        |  0.91
                    |  "Co-Creator"          |  0.65
                    |  "Problem Solver"      |  0.58
```

### Visualization 3: Evolution Timeline
```
Timeline showing:
- When each role first appears
- How support changes over time
- Role stability metrics
- New roles emerging
```

---

## 🚀 Quick Start Implementation

### Phase 1: Basic Discovery (1-2 days)
1. Implement co-occurrence clustering
2. Generate basic emergent roles
3. Simple visualization

### Phase 2: Enhanced Discovery (3-5 days)
1. Add temporal pattern detection
2. Linguistic feature clustering
3. Better visualization

### Phase 3: Full Integration (1-2 weeks)
1. Compare with Domain KG
2. Role evolution tracking
3. Validation tools
4. Export/import

---

## 💡 Key Insights

1. **Emergent roles complement predefined roles** - not replace them
2. **Discovery is iterative** - roles evolve as data grows
3. **Validation is crucial** - not all clusters are meaningful roles
4. **Visualization is key** - helps understand and validate discoveries
5. **Hybrid approach works best** - use Domain KG for extraction, Emergent for discovery

---

## 🎓 Research Questions This Enables

1. **Do predefined roles match reality?** - Compare discovered vs. assumed
2. **What roles are we missing?** - Find gaps in ontology
3. **How do roles evolve?** - Track changes over time
4. **What role combinations are common?** - Discover patterns
5. **Are roles stable or fluid?** - Measure consistency

---

This approach transforms Dual-KG from a **classification tool** into a **discovery tool**, enabling true "interaction archaeology" where patterns emerge from the data itself.

