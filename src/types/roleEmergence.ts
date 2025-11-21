/**
 * Types for Role Emergence Visualization
 * Based on research: Emergent Social Roles in Human-AI Interactions
 */

export type RoleOrigin = 'assigned' | 'emergent' | 'hybrid';
export type RoleOrientation = 'instrumental' | 'affective' | 'mixed';

export interface RoleEmergenceData {
  roleId: string;
  label: string;
  
  // Position in 2D space
  assignedScore: number; // 0 (emergent) to 1 (assigned)
  affectiveScore: number; // 0 (instrumental) to 1 (affective)
  
  // Properties
  origin: RoleOrigin;
  orientation: RoleOrientation;
  
  // Frequency and activation
  frequency: number; // How often this role appears
  activationStrength: number; // 0-1, how strongly activated
  stability: number; // 0-1, how stable over time
  
  // Temporal data
  firstAppearance?: number; // Timestamp
  trajectory?: Array<{
    timestamp: number;
    assignedScore: number;
    affectiveScore: number;
    activationStrength: number;
  }>;
  
  // Constraint metadata
  constraintLevel?: 'high' | 'medium' | 'low' | 'collapsed';
  isCollapsed?: boolean;
  
  // Risk assessment
  riskLevel?: 'low' | 'medium' | 'high' | 'extreme';
  tensionScore?: number; // 0-1, overall tension level
}

export interface TensionMetrics {
  roleId: string;
  label: string;
  
  // Asymmetry scores (0-1)
  reciprocity: number; // How reciprocal the relationship is
  emotionalSafety: number;
  authenticCare: number;
  availability: number;
  stakes: number; // Consequences/accountability
  
  // Overall
  overallAsymmetry: number; // 0-1
  riskLevel: 'low' | 'medium' | 'high' | 'extreme';
  
  // Comparison with human-human
  humanHumanReciprocity: number;
  humanHumanStakes: number;
  divergence: number; // How different from human-human
}

export interface RoleSpacePosition {
  x: number; // Assigned (0) to Emergent (1)
  y: number; // Instrumental (0) to Affective (1)
  role: RoleEmergenceData;
}

export interface KarbandiRoleMapping {
  // Ring structure
  rings: Array<{
    index: number;
    label: string;
    innerRadius: number;
    outerRadius: number;
    meaning: 'core' | 'supported' | 'tolerated' | 'problematic' | 'forbidden';
    color: string;
  }>;
  
  // Radial segments (role families)
  segments: Array<{
    startAngle: number;
    endAngle: number;
    label: string;
    color: string;
  }>;
  
  // Roles positioned in cells
  roleCells: Array<{
    roleId: string;
    ringIndex: number;
    segmentIndex: number;
    brightness: number; // Frequency
    pattern: 'solid' | 'crosshatched' | 'dotted'; // Stability
    color: string;
  }>;
}

export interface ComparativeAnalysis {
  humanHuman: {
    roleDistribution: Record<string, number>;
    averageReciprocity: number;
    boundaryStrength: number;
    roleVelocity: number; // How fast roles change
  };
  
  humanAI: {
    roleDistribution: Record<string, number>;
    averageReciprocity: number;
    boundaryStrength: number;
    roleVelocity: number;
  };
  
  divergence: {
    rolesOnlyInAI: string[];
    rolesOnlyInHuman: string[];
    convergenceAreas: string[];
    divergenceAreas: string[];
    overallDivergenceScore: number;
  };
}

