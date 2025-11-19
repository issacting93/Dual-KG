/**
 * Emergent Role Discovery Service
 * Discovers social roles from conversation patterns
 */

export class EmergentRoleDiscovery {
  constructor(graphManager) {
    this.graphManager = graphManager;
  }

  /**
   * Discover roles from a collection of conversations
   */
  async discoverRoles(conversations, options = {}) {
    const {
      method = 'co_occurrence',
      minSupport = 5,
      similarityThreshold = 0.7,
      minConfidence = 0.6
    } = options;

    console.log(`🔍 Discovering emergent roles using ${method} method...`);
    console.log(`   Analyzing ${conversations.length} conversations`);

    // Build marker profiles for all conversations
    const profiles = conversations.map(conv => 
      this.buildMarkerProfile(conv)
    ).filter(p => p !== null);

    if (profiles.length < minSupport) {
      console.warn(`⚠️ Not enough conversations (${profiles.length} < ${minSupport})`);
      return { roles: [], relationships: [] };
    }

    let roles = [];
    switch (method) {
      case 'co_occurrence':
        roles = await this.discoverByCoOccurrence(profiles, {
          similarityThreshold,
          minSupport,
          minConfidence
        });
        break;
      case 'temporal':
        roles = await this.discoverByTemporalPattern(profiles, {
          minSupport,
          minConfidence
        });
        break;
      case 'hybrid':
        roles = await this.discoverHybrid(profiles, {
          similarityThreshold,
          minSupport,
          minConfidence
        });
        break;
      default:
        throw new Error(`Unknown discovery method: ${method}`);
    }

    // Find relationships between roles
    const relationships = this.discoverRelationships(roles, profiles);

    console.log(`✅ Discovered ${roles.length} emergent roles`);
    console.log(`   Found ${relationships.length} role relationships`);

    return {
      roles,
      relationships,
      metadata: {
        totalConversations: conversations.length,
        discoveryDate: new Date().toISOString(),
        methods: [method]
      }
    };
  }

  /**
   * Build marker profile for a conversation
   */
  buildMarkerProfile(conversation) {
    if (!conversation || !conversation.markers || conversation.markers.length === 0) {
      return null;
    }

    const domainGraph = this.graphManager.domainGraph;
    if (!domainGraph) {
      return null;
    }

    // Group markers by dimension
    const byDimension = {
      Role: [],
      Stance: [],
      SocialMove: [],
      Emotion: [],
      Pattern: []
    };

    conversation.markers.forEach(marker => {
      const node = domainGraph.nodes.find(n => n.id === marker.domainNodeId);
      if (node && node.dimension) {
        const dim = node.dimension;
        if (byDimension[dim]) {
          byDimension[dim].push({
            nodeId: marker.domainNodeId,
            confidence: marker.confidence
          });
        }
      }
    });

    // Calculate weights (average confidence) and frequencies
    const profile = {
      conversationId: conversation.conversationId,
      roles: this.aggregateMarkers(byDimension.Role),
      stances: this.aggregateMarkers(byDimension.Stance),
      moves: this.aggregateMarkers(byDimension.SocialMove),
      emotions: this.aggregateMarkers(byDimension.Emotion),
      patterns: this.aggregateMarkers(byDimension.Pattern)
    };

    // Build temporal sequence
    profile.temporalSequence = this.buildTemporalSequence(conversation);

    return profile;
  }

  /**
   * Aggregate markers: calculate weights and frequencies
   */
  aggregateMarkers(markers) {
    const map = new Map();
    
    markers.forEach(m => {
      if (map.has(m.nodeId)) {
        const existing = map.get(m.nodeId);
        existing.confidenceSum += m.confidence;
        existing.count += 1;
      } else {
        map.set(m.nodeId, {
          nodeId: m.nodeId,
          confidenceSum: m.confidence,
          count: 1
        });
      }
    });

    return Array.from(map.values()).map(item => ({
      nodeId: item.nodeId,
      weight: item.confidenceSum / item.count, // Average confidence
      frequency: item.count
    }));
  }

  /**
   * Build temporal sequence of markers
   */
  buildTemporalSequence(conversation) {
    if (!conversation.utterances || conversation.utterances.length === 0) {
      return [];
    }

    const sequence = [];
    conversation.utterances.forEach(utt => {
      const markers = conversation.markers.filter(m => m.utteranceId === utt.id);
      markers.forEach(m => {
        sequence.push(m.domainNodeId);
      });
    });

    return sequence;
  }

  /**
   * Discover roles by co-occurrence clustering
   */
  async discoverByCoOccurrence(profiles, options) {
    const { similarityThreshold, minSupport, minConfidence } = options;

    // Calculate similarity matrix
    const similarities = this.calculateSimilarityMatrix(profiles);

    // Cluster profiles
    const clusters = this.clusterProfiles(profiles, similarities, {
      threshold: similarityThreshold,
      minSize: minSupport
    });

    // Generate roles from clusters
    const roles = clusters
      .map((cluster, idx) => this.generateRoleFromCluster(cluster, profiles, idx, {
        method: 'co_occurrence',
        minConfidence
      }))
      .filter(role => role !== null);

    return roles;
  }

  /**
   * Calculate similarity between two marker profiles
   */
  calculateProfileSimilarity(profile1, profile2) {
    // Jaccard similarity on marker sets
    const markers1 = this.getAllMarkerIds(profile1);
    const markers2 = this.getAllMarkerIds(profile2);

    const intersection = new Set([...markers1].filter(x => markers2.has(x)));
    const union = new Set([...markers1, ...markers2]);

    if (union.size === 0) return 0;

    const jaccard = intersection.size / union.size;

    // Also consider weight similarity for common markers
    let weightSimilarity = 0;
    let commonCount = 0;

    ['roles', 'stances', 'moves', 'emotions', 'patterns'].forEach(dim => {
      profile1[dim].forEach(m1 => {
        const m2 = profile2[dim].find(m => m.nodeId === m1.nodeId);
        if (m2) {
          weightSimilarity += 1 - Math.abs(m1.weight - m2.weight);
          commonCount++;
        }
      });
    });

    const avgWeightSimilarity = commonCount > 0 ? weightSimilarity / commonCount : 0;

    // Combined similarity
    return (jaccard * 0.6) + (avgWeightSimilarity * 0.4);
  }

  /**
   * Get all marker IDs from a profile
   */
  getAllMarkerIds(profile) {
    const ids = new Set();
    ['roles', 'stances', 'moves', 'emotions', 'patterns'].forEach(dim => {
      profile[dim].forEach(m => ids.add(m.nodeId));
    });
    return ids;
  }

  /**
   * Calculate similarity matrix for all profiles
   */
  calculateSimilarityMatrix(profiles) {
    const matrix = new Map();

    for (let i = 0; i < profiles.length; i++) {
      for (let j = i + 1; j < profiles.length; j++) {
        const similarity = this.calculateProfileSimilarity(profiles[i], profiles[j]);
        matrix.set(`${i}-${j}`, similarity);
        matrix.set(`${j}-${i}`, similarity);
      }
    }

    return matrix;
  }

  /**
   * Cluster profiles using hierarchical clustering
   */
  clusterProfiles(profiles, similarities, options) {
    const { threshold, minSize } = options;
    const clusters = [];
    const assigned = new Set();

    for (let i = 0; i < profiles.length; i++) {
      if (assigned.has(i)) continue;

      const cluster = [i];
      assigned.add(i);

      // Find similar profiles
      for (let j = i + 1; j < profiles.length; j++) {
        if (assigned.has(j)) continue;

        const similarity = similarities.get(`${i}-${j}`) || 0;
        if (similarity >= threshold) {
          cluster.push(j);
          assigned.add(j);
        }
      }

      if (cluster.length >= minSize) {
        clusters.push(cluster);
      }
    }

    return clusters;
  }

  /**
   * Generate role from a cluster of profiles
   */
  generateRoleFromCluster(cluster, allProfiles, index, options) {
    const { method, minConfidence } = options;

    // Get profiles in this cluster
    const clusterProfiles = cluster.map(idx => allProfiles[idx]);

    // Calculate average profile
    const avgProfile = this.averageProfile(clusterProfiles);

    // Calculate confidence (based on cluster cohesion)
    const cohesion = this.calculateClusterCohesion(clusterProfiles);
    if (cohesion < minConfidence) {
      return null;
    }

    // Find exemplars (most representative conversations)
    const exemplars = this.findExemplars(clusterProfiles, cluster, 5);

    // Generate label
    const label = this.generateRoleLabel(avgProfile);

    // Generate description
    const description = this.generateRoleDescription(avgProfile);

    return {
      id: `emergent_role_${String(index + 1).padStart(3, '0')}`,
      label,
      description,
      markerProfile: avgProfile,
      discovery: {
        method,
        confidence: cohesion,
        support: cluster.length,
        stability: this.calculateStability(clusterProfiles),
        discoveredAt: new Date().toISOString(),
        validated: false
      },
      exemplars: exemplars.map((ex, idx) => ({
        conversationId: ex.conversationId,
        utteranceIds: [], // Could extract from conversation
        similarity: ex.similarity,
        preview: ex.preview
      }))
    };
  }

  /**
   * Calculate average marker profile from cluster
   */
  averageProfile(clusterProfiles) {
    const avg = {
      roles: [],
      stances: [],
      moves: [],
      emotions: [],
      patterns: []
    };

    ['roles', 'stances', 'moves', 'emotions', 'patterns'].forEach(dim => {
      const markerMap = new Map();

      clusterProfiles.forEach(profile => {
        profile[dim].forEach(marker => {
          if (markerMap.has(marker.nodeId)) {
            const existing = markerMap.get(marker.nodeId);
            existing.weightSum += marker.weight;
            existing.freqSum += marker.frequency;
            existing.count += 1;
          } else {
            markerMap.set(marker.nodeId, {
              nodeId: marker.nodeId,
              weightSum: marker.weight,
              freqSum: marker.frequency,
              count: 1
            });
          }
        });
      });

      avg[dim] = Array.from(markerMap.values()).map(item => ({
        nodeId: item.nodeId,
        weight: item.weightSum / item.count,
        frequency: item.freqSum / item.count
      })).sort((a, b) => b.weight - a.weight); // Sort by weight
    });

    return avg;
  }

  /**
   * Calculate cluster cohesion (how similar profiles are)
   */
  calculateClusterCohesion(clusterProfiles) {
    if (clusterProfiles.length < 2) return 1.0;

    let totalSimilarity = 0;
    let comparisons = 0;

    for (let i = 0; i < clusterProfiles.length; i++) {
      for (let j = i + 1; j < clusterProfiles.length; j++) {
        totalSimilarity += this.calculateProfileSimilarity(
          clusterProfiles[i],
          clusterProfiles[j]
        );
        comparisons++;
      }
    }

    return comparisons > 0 ? totalSimilarity / comparisons : 0;
  }

  /**
   * Calculate stability (consistency across conversations)
   */
  calculateStability(clusterProfiles) {
    // Measure variance in marker weights
    const markerVariances = [];
    const allMarkerIds = new Set();

    clusterProfiles.forEach(profile => {
      ['roles', 'stances', 'moves', 'emotions', 'patterns'].forEach(dim => {
        profile[dim].forEach(m => allMarkerIds.add(m.nodeId));
      });
    });

    allMarkerIds.forEach(markerId => {
      const weights = [];
      clusterProfiles.forEach(profile => {
        ['roles', 'stances', 'moves', 'emotions', 'patterns'].forEach(dim => {
          const marker = profile[dim].find(m => m.nodeId === markerId);
          if (marker) {
            weights.push(marker.weight);
          }
        });
      });

      if (weights.length > 1) {
        const mean = weights.reduce((a, b) => a + b, 0) / weights.length;
        const variance = weights.reduce((sum, w) => sum + Math.pow(w - mean, 2), 0) / weights.length;
        markerVariances.push(variance);
      }
    });

    const avgVariance = markerVariances.length > 0
      ? markerVariances.reduce((a, b) => a + b, 0) / markerVariances.length
      : 0;

    // Stability is inverse of variance (normalized)
    return Math.max(0, 1 - (avgVariance * 2));
  }

  /**
   * Find exemplar conversations for a cluster
   */
  findExemplars(clusterProfiles, clusterIndices, count = 5) {
    // Find profiles closest to cluster centroid
    const avgProfile = this.averageProfile(clusterProfiles);
    
    const exemplars = clusterProfiles.map((profile, idx) => ({
      conversationId: profile.conversationId,
      similarity: this.calculateProfileSimilarity(profile, avgProfile),
      preview: `Conversation ${clusterIndices[idx]}` // Could extract actual text
    }));

    return exemplars
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, count);
  }

  /**
   * Generate role label from marker profile
   */
  generateRoleLabel(profile) {
    const domainGraph = this.graphManager.domainGraph;
    if (!domainGraph) return 'Unknown Role';

    // Get top markers
    const topRole = profile.roles[0];
    const topStance = profile.stances[0];
    const topMove = profile.moves[0];

    if (topRole) {
      const roleNode = domainGraph.nodes.find(n => n.id === topRole.nodeId);
      if (roleNode) {
        // Try to enhance with stance or move
        if (topStance && topStance.weight > 0.5) {
          const stanceNode = domainGraph.nodes.find(n => n.id === topStance.nodeId);
          return `${roleNode.label} (${stanceNode?.label || ''})`;
        }
        return roleNode.label;
      }
    }

    // Fallback: describe by composition
    const parts = [];
    if (profile.roles.length > 0) parts.push(`${profile.roles.length} roles`);
    if (profile.stances.length > 0) parts.push(`${profile.stances.length} stances`);
    return `Role Cluster (${parts.join(', ')})`;
  }

  /**
   * Generate role description
   */
  generateRoleDescription(profile) {
    const domainGraph = this.graphManager.domainGraph;
    if (!domainGraph) return 'No description available';

    const parts = [];

    if (profile.roles.length > 0) {
      const roleLabels = profile.roles.slice(0, 3).map(m => {
        const node = domainGraph.nodes.find(n => n.id === m.nodeId);
        return node?.label || m.nodeId;
      });
      parts.push(`Roles: ${roleLabels.join(', ')}`);
    }

    if (profile.stances.length > 0) {
      const stanceLabels = profile.stances.slice(0, 2).map(m => {
        const node = domainGraph.nodes.find(n => n.id === m.nodeId);
        return node?.label || m.nodeId;
      });
      parts.push(`Stances: ${stanceLabels.join(', ')}`);
    }

    return parts.join('. ') || 'Emergent role discovered from conversation patterns';
  }

  /**
   * Discover roles by temporal patterns
   */
  async discoverByTemporalPattern(profiles, options) {
    // TODO: Implement temporal pattern discovery
    // This would look for recurring sequences of markers
    console.log('Temporal pattern discovery not yet implemented');
    return [];
  }

  /**
   * Hybrid discovery method
   */
  async discoverHybrid(profiles, options) {
    // Combine co-occurrence and temporal
    const coOccurrenceRoles = await this.discoverByCoOccurrence(profiles, options);
    // Could merge with temporal results
    return coOccurrenceRoles;
  }

  /**
   * Discover relationships between roles
   */
  discoverRelationships(roles, profiles) {
    const relationships = [];

    // For each pair of roles, check if they co-occur or transition
    for (let i = 0; i < roles.length; i++) {
      for (let j = i + 1; j < roles.length; j++) {
        const role1 = roles[i];
        const role2 = roles[j];

        // Check co-occurrence (same conversation has both)
        const coOccurrence = this.checkCoOccurrence(role1, role2, profiles);
        if (coOccurrence.frequency > 0) {
          relationships.push({
            source: role1.id,
            target: role2.id,
            type: 'CO_OCCURS_WITH',
            frequency: coOccurrence.frequency,
            strength: coOccurrence.strength
          });
        }

        // Check transitions (role1 appears before role2)
        const transition = this.checkTransition(role1, role2, profiles);
        if (transition.frequency > 0) {
          relationships.push({
            source: role1.id,
            target: role2.id,
            type: 'TRANSITIONS_TO',
            frequency: transition.frequency,
            strength: transition.strength,
            avgTransitionTime: transition.avgTime
          });
        }
      }
    }

    return relationships;
  }

  /**
   * Check if two roles co-occur in conversations
   */
  checkCoOccurrence(role1, role2, profiles) {
    let coOccurCount = 0;
    let totalConversations = 0;

    profiles.forEach(profile => {
      const hasRole1 = this.profileHasRole(profile, role1);
      const hasRole2 = this.profileHasRole(profile, role2);

      if (hasRole1 && hasRole2) {
        coOccurCount++;
      }
      if (hasRole1 || hasRole2) {
        totalConversations++;
      }
    });

    return {
      frequency: coOccurCount,
      strength: totalConversations > 0 ? coOccurCount / totalConversations : 0
    };
  }

  /**
   * Check if profile matches a role
   */
  profileHasRole(profile, role) {
    // Check if profile has significant overlap with role's marker profile
    const roleMarkers = this.getAllMarkerIds({ ...role.markerProfile });
    const profileMarkers = this.getAllMarkerIds(profile);

    const intersection = new Set([...roleMarkers].filter(x => profileMarkers.has(x)));
    const overlap = intersection.size / roleMarkers.size;

    return overlap > 0.5; // At least 50% overlap
  }

  /**
   * Check if role1 transitions to role2
   */
  checkTransition(role1, role2, profiles) {
    // This would require temporal sequence data
    // For now, return placeholder
    return { frequency: 0, strength: 0, avgTime: 0 };
  }
}

