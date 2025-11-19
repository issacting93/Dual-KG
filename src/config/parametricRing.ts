/**
 * Parametric Ring Configuration
 * Visual and animation settings for parametric ring structures
 */

/**
 * Default color scheme for parametric rings
 */
export const DEFAULT_RING_COLORS = {
  innerLoop: '#4fc3f7',
  outerLoop: '#ce93d8',
  strutA: '#90caf9',
  strutB: '#ba68c8',
} as const;

/**
 * Core parametric ring configuration
 */
export const PARAMETRIC_RING_CONFIG = {
  /**
   * Visual appearance settings
   */
  visual: {
    defaultJointRadius: 0.04, // Reduced from 0.08 - smaller, less prominent
    jointSphereDetail: 6, // Reduced from 8 - simpler geometry
    emissiveIntensity: {
      inner: 0.15, // Reduced from 0.4 - much subtler glow
      outer: 0.15, // Reduced from 0.4
      pivot: 0.1,  // Reduced from 0.3
    },
    opacity: {
      loops: 0.5, // Reduced from 0.8 - more transparent
      struts: 0.2, // Reduced from 0.4 - much more subtle
    },
  },

  /**
   * Animation parameters
   */
  animation: {
    loopDuration: 10, // seconds
    noiseFrequency: 0.8,
  },

  /**
   * Displacement amplitude settings
   */
  amplitude: {
    innerRadial: 0.15,
    outerRadial: 0.2,
    pivotRadial: 0.18,
    vertical: 0.25,
    verticalScale: {
      inner: 0.8,
      outer: 1.0,
      pivot: 0.9,
    },
  },

  /**
   * Audio reactivity settings (for future use)
   */
  audioReactivity: {
    bass: {
      amplitudeMultiplier: 0.3,
    },
    mid: {
      speedMultiplier: 0.2,
    },
    treble: {
      noiseMultiplier: 0.15,
    },
    beat: {
      impulseStrength: 1.2,
    },
  },
} as const;

/**
 * Personality layer types (for future AI integration)
 */
export type PersonalityLayerType =
  | 'core'
  | 'adaptation'
  | 'expression'
  | 'interaction';

/**
 * Layer-specific configurations (for future use)
 */
export const PERSONALITY_LAYER_CONFIG: Record<PersonalityLayerType, {
  animationSpeed: number;
  noiseAmount: number;
  audioReactivity: number;
}> = {
  core: {
    animationSpeed: 0.6,
    noiseAmount: 0.5,
    audioReactivity: 0.3,
  },
  adaptation: {
    animationSpeed: 1.0,
    noiseAmount: 1.0,
    audioReactivity: 0.8,
  },
  expression: {
    animationSpeed: 1.2,
    noiseAmount: 1.2,
    audioReactivity: 1.0,
  },
  interaction: {
    animationSpeed: 0.8,
    noiseAmount: 0.8,
    audioReactivity: 0.6,
  },
};
