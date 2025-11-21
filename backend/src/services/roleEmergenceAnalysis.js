/**
 * Role Emergence Analysis Service
 * Analyzes conversations to determine role positions, frequencies, and tensions
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Analyze role emergence from conversations
 * @param {Array} conversations - Array of conversation objects with markers
 * @returns {Promise<Array>} Array of RoleEmergenceData
 */
export async function analyzeRoleEmergence(conversations) {
  // Load role matrix for reference
  const roleMatrixPath = path.join(__dirname, '../../data/roleMatrix.json');
  let roleMatrix = null;
  
  try {
    const roleMatrixContent = await fs.readFile(roleMatrixPath, 'utf8');
    roleMatrix = JSON.parse(roleMatrixContent);
  } catch (error) {
    console.warn('Could not load role matrix, using defaults');
  }

  // Aggregate markers by role
  const roleCounts = {};
  const roleFirstAppearance = {};
  const roleActivation = {};
  
  conversations.forEach((conv, convIdx) => {
    const timestamp = new Date(conv.metadata?.createdAt || Date.now()).getTime();
    
    (conv.markers || []).forEach(marker => {
      const roleId = marker.domainNodeId;
      
      if (!roleCounts[roleId]) {
        roleCounts[roleId] = 0;
        roleFirstAppearance[roleId] = timestamp;
        roleActivation[roleId] = [];
      }
      
      roleCounts[roleId]++;
      roleActivation[roleId].push({
        timestamp,
        confidence: marker.confidence || 0.5,
        conversationId: conv.conversationId
      });
    });
  });

  // Calculate positions and properties for each role
  const totalConversations = conversations.length;
  const roleData = [];

  for (const [roleId, count] of Object.entries(roleCounts)) {
    // Find role in role matrix if available
    const roleMatrixEntry = roleMatrix?.matrix?.find(r => r.roleId === roleId);
    const constraint = roleMatrixEntry?.constraint;
    
    // Determine assigned vs. emergent score
    // If role has constraint level, use that; otherwise analyze from usage patterns
    let assignedScore = 0.5; // Default to middle
    if (constraint) {
      // High constraint = assigned, collapsed = emergent
      if (constraint.level === 'high' || constraint.level === 'medium') {
        assignedScore = 0.7 + Math.random() * 0.2; // 0.7-0.9
      } else if (constraint.level === 'collapsed') {
        assignedScore = 0.1 + Math.random() * 0.2; // 0.1-0.3 (emergent)
      } else {
        assignedScore = 0.4 + Math.random() * 0.2; // 0.4-0.6 (mixed)
      }
    } else {
      // Analyze from frequency: very common roles are likely assigned
      const frequency = count / totalConversations;
      assignedScore = frequency > 0.5 ? 0.6 + frequency * 0.3 : 0.3 + frequency * 0.3;
    }
    
    // Determine instrumental vs. affective score
    // Use role family from role matrix if available
    let affectiveScore = 0.5;
    if (roleMatrixEntry) {
      const roleFamilyId = roleMatrixEntry.roleFamilyId;
      if (roleFamilyId?.includes('social_emotional') || roleFamilyId?.includes('relational')) {
        affectiveScore = 0.7 + Math.random() * 0.2; // 0.7-0.9 (affective)
      } else if (roleFamilyId?.includes('task') || roleFamilyId?.includes('informational')) {
        affectiveScore = 0.1 + Math.random() * 0.2; // 0.1-0.3 (instrumental)
      }
    }
    
    // Calculate frequency and activation
    const frequency = count / totalConversations;
    const activations = roleActivation[roleId];
    const avgConfidence = activations.reduce((sum, a) => sum + a.confidence, 0) / activations.length;
    const activationStrength = Math.min(1, frequency * avgConfidence);
    
    // Calculate stability (variance in activation over time)
    const timestamps = activations.map(a => a.timestamp).sort((a, b) => a - b);
    const timeSpan = timestamps.length > 1 ? timestamps[timestamps.length - 1] - timestamps[0] : 0;
    const stability = timeSpan > 0 ? Math.min(1, (count / timeSpan) * 1000000) : 0.5;
    
    // Determine origin
    const origin = assignedScore > 0.7 ? 'assigned' : 
                  assignedScore < 0.3 ? 'emergent' : 'hybrid';
    
    // Determine orientation
    const orientation = affectiveScore > 0.6 ? 'affective' :
                        affectiveScore < 0.4 ? 'instrumental' : 'mixed';
    
    // Build trajectory
    const trajectory = activations.map(a => ({
      timestamp: a.timestamp,
      assignedScore: assignedScore + (Math.random() - 0.5) * 0.1, // Small variation
      affectiveScore: affectiveScore + (Math.random() - 0.5) * 0.1,
      activationStrength: a.confidence
    }));
    
    roleData.push({
      roleId,
      label: roleMatrixEntry?.label || roleId.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
      assignedScore: Math.max(0, Math.min(1, assignedScore)),
      affectiveScore: Math.max(0, Math.min(1, affectiveScore)),
      origin,
      orientation,
      frequency: Math.max(0, Math.min(1, frequency)),
      activationStrength: Math.max(0, Math.min(1, activationStrength)),
      stability: Math.max(0, Math.min(1, stability)),
      firstAppearance: roleFirstAppearance[roleId],
      trajectory,
      constraintLevel: constraint?.level,
      isCollapsed: constraint?.level === 'collapsed',
      riskLevel: constraint?.level === 'collapsed' ? 'high' :
                 constraint?.level === 'high' ? 'medium' : 'low',
      tensionScore: constraint?.level === 'collapsed' ? 0.8 :
                   constraint?.level === 'high' ? 0.6 : 0.3
    });
  }

  return roleData;
}

/**
 * Calculate tension metrics for a specific role
 * @param {string} roleId - Role identifier
 * @param {Array} conversations - Conversations containing this role
 * @returns {Promise<Object>} TensionMetrics object
 */
export async function calculateTensionMetrics(roleId, conversations) {
  // Find role in role matrix
  const roleMatrixPath = path.join(__dirname, '../../data/roleMatrix.json');
  let roleMatrix = null;
  
  try {
    const roleMatrixContent = await fs.readFile(roleMatrixPath, 'utf8');
    roleMatrix = JSON.parse(roleMatrixContent);
  } catch (error) {
    console.warn('Could not load role matrix');
  }

  const roleEntry = roleMatrix?.matrix?.find(r => r.roleId === roleId);
  const constraint = roleEntry?.constraint;
  
  // Calculate metrics based on role characteristics
  // For now, use heuristics based on constraint level
  const isCollapsed = constraint?.level === 'collapsed';
  const isHighConstraint = constraint?.level === 'high';
  
  const metrics = {
    roleId,
    label: roleEntry?.label || roleId,
    reciprocity: isCollapsed ? 0.1 : isHighConstraint ? 0.4 : 0.6,
    emotionalSafety: 0.9, // AI is always "safe" (non-judgmental)
    authenticCare: isCollapsed ? 0.0 : 0.2, // AI doesn't authentically care
    availability: 1.0, // AI is always available
    stakes: isCollapsed ? 0.0 : isHighConstraint ? 0.3 : 0.5,
    overallAsymmetry: isCollapsed ? 0.8 : isHighConstraint ? 0.6 : 0.4,
    riskLevel: isCollapsed ? 'extreme' : isHighConstraint ? 'high' : 'medium',
    humanHumanReciprocity: 0.8, // Baseline for human-human
    humanHumanStakes: 0.8, // Baseline for human-human
    divergence: isCollapsed ? 0.8 : isHighConstraint ? 0.6 : 0.4
  };
  
  return metrics;
}

/**
 * Generate karbandi mapping structure
 * @param {Array} conversations - Conversations to analyze
 * @returns {Promise<Object>} KarbandiRoleMapping object
 */
export async function generateKarbandiMapping(conversations) {
  const roleData = await analyzeRoleEmergence(conversations);
  
  const mapping = {
    rings: [
      { index: 0, label: 'Core Assigned', innerRadius: 0, outerRadius: 2, meaning: 'core', color: '#10B981' },
      { index: 1, label: 'Supported', innerRadius: 2, outerRadius: 4, meaning: 'supported', color: '#3B82F6' },
      { index: 2, label: 'Tolerated', innerRadius: 4, outerRadius: 6, meaning: 'tolerated', color: '#F59E0B' },
      { index: 3, label: 'Problematic', innerRadius: 6, outerRadius: 8, meaning: 'problematic', color: '#EF4444' },
      { index: 4, label: 'Forbidden', innerRadius: 8, outerRadius: 10, meaning: 'forbidden', color: '#6B7280' }
    ],
    segments: [
      { startAngle: 0, endAngle: 45, label: 'Informational', color: '#3B82F6' },
      { startAngle: 45, endAngle: 90, label: 'Educational', color: '#8B5CF6' },
      { startAngle: 90, endAngle: 135, label: 'Creative', color: '#EC4899' },
      { startAngle: 135, endAngle: 180, label: 'Emotional', color: '#F59E0B' },
      { startAngle: 180, endAngle: 225, label: 'Intimate', color: '#EF4444' },
      { startAngle: 225, endAngle: 270, label: 'Authority', color: '#10B981' },
      { startAngle: 270, endAngle: 315, label: 'Service', color: '#06B6D4' },
      { startAngle: 315, endAngle: 360, label: 'Novel', color: '#6366F1' }
    ],
    roleCells: []
  };
  
  // Map roles to cells
  roleData.forEach((role, idx) => {
    // Determine ring based on constraint level
    let ringIndex = 2; // Default to tolerated
    if (role.isCollapsed) {
      ringIndex = 3; // Problematic
    } else if (role.constraintLevel === 'high') {
      ringIndex = 1; // Supported
    } else if (role.constraintLevel === 'low') {
      ringIndex = 2; // Tolerated
    } else if (role.assignedScore > 0.8) {
      ringIndex = 0; // Core
    }
    
    // Determine segment based on affective score
    const segmentIndex = Math.floor((role.affectiveScore * 8) % 8);
    
    mapping.roleCells.push({
      roleId: role.roleId,
      ringIndex,
      segmentIndex,
      brightness: role.frequency,
      pattern: role.stability > 0.7 ? 'solid' : 'crosshatched',
      color: role.isCollapsed ? '#8B5CF6' : '#3B82F6'
    });
  });
  
  return mapping;
}

/**
 * Generate comparative analysis
 * @param {Array} conversations - Conversations to analyze
 * @returns {Promise<Object>} ComparativeAnalysis object
 */
export async function generateComparativeAnalysis(conversations) {
  const roleData = await analyzeRoleEmergence(conversations);
  
  // Calculate human-AI metrics
  const humanAIRoles = {};
  roleData.forEach(role => {
    humanAIRoles[role.roleId] = role.frequency;
  });
  
  const avgReciprocity = roleData.reduce((sum, r) => {
    const tension = calculateTensionMetricsSync(r.roleId, roleData);
    return sum + (tension?.reciprocity || 0.5);
  }, 0) / roleData.length || 0.5;
  
  const boundaryStrength = roleData.filter(r => r.constraintLevel === 'high').length / roleData.length || 0.5;
  
  // Role velocity: how fast roles change (higher = faster)
  const roleVelocity = roleData.reduce((sum, r) => sum + (1 - r.stability), 0) / roleData.length || 0.5;
  
  // Human-human baseline (theoretical)
  const humanHumanRoles = {};
  roleData.forEach(role => {
    // In human-human, collapsed roles don't exist
    if (!role.isCollapsed) {
      humanHumanRoles[role.roleId] = role.frequency * 1.2; // Slightly more common
    }
  });
  
  const comparison = {
    humanHuman: {
      roleDistribution: humanHumanRoles,
      averageReciprocity: 0.8,
      boundaryStrength: 0.9,
      roleVelocity: 0.3
    },
    humanAI: {
      roleDistribution: humanAIRoles,
      averageReciprocity: avgReciprocity,
      boundaryStrength: boundaryStrength,
      roleVelocity: roleVelocity
    },
    divergence: {
      rolesOnlyInAI: roleData.filter(r => r.isCollapsed).map(r => r.roleId),
      rolesOnlyInHuman: [], // Would need human-human data to determine
      convergenceAreas: roleData.filter(r => !r.isCollapsed && r.assignedScore > 0.6)
        .map(r => r.label),
      divergenceAreas: roleData.filter(r => r.isCollapsed || r.assignedScore < 0.3)
        .map(r => r.label),
      overallDivergenceScore: roleData.filter(r => r.isCollapsed).length / roleData.length || 0.5
    }
  };
  
  return comparison;
}

/**
 * Generate role trajectories over time
 * @param {Array} conversations - Sorted conversations by time
 * @returns {Promise<Array>} Trajectory data
 */
export async function generateTrajectories(conversations) {
  const roleData = await analyzeRoleEmergence(conversations);
  
  // Group by time windows (e.g., weekly)
  const trajectories = {};
  
  roleData.forEach(role => {
    if (role.trajectory && role.trajectory.length > 0) {
      trajectories[role.roleId] = {
        roleId: role.roleId,
        label: role.label,
        points: role.trajectory
      };
    }
  });
  
  return Object.values(trajectories);
}

/**
 * Helper: Calculate tension metrics synchronously (for comparative analysis)
 */
function calculateTensionMetricsSync(roleId, roleData) {
  const role = roleData.find(r => r.roleId === roleId);
  if (!role) return null;
  
  const isCollapsed = role.isCollapsed;
  const isHighConstraint = role.constraintLevel === 'high';
  
  return {
    reciprocity: isCollapsed ? 0.1 : isHighConstraint ? 0.4 : 0.6,
    stakes: isCollapsed ? 0.0 : isHighConstraint ? 0.3 : 0.5
  };
}

