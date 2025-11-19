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
}

export interface RoleMatrixData {
  version: string;
  dimensions: {
    roleFamilies: RoleFamily[];
    psychologicalFunctions: PsychologicalFunction[];
  };
  matrix: MatrixRole[];
}

