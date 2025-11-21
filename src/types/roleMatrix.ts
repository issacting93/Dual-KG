/**
 * Type definitions for the 5x5 Role Matrix
 */

export interface RoleFamily {
  id: string;
  label: string;
  description: string;
  color: string;
}

export interface PsychologicalFunction {
  id: string;
  label: string;
  description: string;
  color: string;
}

export type ConstraintLevel = 'high' | 'medium' | 'low' | 'collapsed';
export type RoleType = 'constrained' | 'collapsed' | 'hybrid';

export interface ConstraintMetadata {
  /**
   * Constraint level: how constrained this role is in human-human interaction
   * - 'high': Strongly constrained (requires ethical reciprocity, institutional boundaries)
   * - 'medium': Moderately constrained (some boundaries exist)
   * - 'low': Weakly constrained (flexible boundaries)
   * - 'collapsed': Only possible in AI (would be role conflict in human-human)
   */
  level: ConstraintLevel;
  
  /**
   * Role type classification
   * - 'constrained': Possible in human-human (has boundaries)
   * - 'collapsed': Only possible in AI (represents collapsed/merged roles)
   * - 'hybrid': Can exist in both but manifests differently
   */
  type: RoleType;
  
  /**
   * Whether this role represents a combination that would be ethically problematic in human-human
   */
  isCollapsed?: boolean;
  
  /**
   * Description of why this role is constrained/collapsed
   */
  constraintReason?: string;
  
  /**
   * Examples of what human-human constraints prevent this role
   */
  humanConstraints?: string[];
}

export interface MatrixRole {
  roleFamilyId: string;
  psychFunctionId: string;
  roleId: string;
  label: string;
  summary: string;
  interactionFunction: string;
  typicalMarkers: string[];
  commonTriggers: string[];
  exampleBehaviors: string[];
  notes: string;
  /**
   * Constraint/tension metadata for bounded personhood analysis
   */
  constraint?: ConstraintMetadata;
}

export interface RoleMatrixData {
  version: string;
  dimensions: {
    roleFamilies: RoleFamily[];
    psychologicalFunctions: PsychologicalFunction[];
  };
  matrix: MatrixRole[];
}

