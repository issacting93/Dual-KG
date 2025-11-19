/**
 * Personality/Expression Visual Mapping
 * Maps conversation metrics to visual parameters
 */

export interface ExpressionLayerTokens {
  latticeConnectivity: number; // 0-1, how many connections
  latticeThickness: number; // 0-1, line thickness
  animationSpeed: number; // 0-2, animation speed multiplier
  noiseFrequency: number; // 0-1, noise frequency
}

export interface CharacterLayerTokens {
  primaryColor: string;
  secondaryColor: string;
  animationStyle: 'expressive' | 'subtle' | 'neutral';
  geometryScale: number; // 0-2, size multiplier
}

/**
 * Map conversation metrics to expression visuals
 */
export function mapExpressionToVisuals(
  conversationMetrics: {
    markerDensity: number; // markers per utterance
    roleVolatility: number; // how often roles change
    stanceShiftRate: number; // stance shifts per utterance
    averageConfidence: number; // average marker confidence
  }
): ExpressionLayerTokens {
  return {
    // More markers = more connections
    latticeConnectivity: Math.min(1.0, conversationMetrics.markerDensity * 0.5),
    
    // Higher confidence = thicker lines
    latticeThickness: conversationMetrics.averageConfidence,
    
    // More volatility = faster animation
    animationSpeed: 0.5 + (conversationMetrics.roleVolatility * 1.5),
    
    // More shifts = more noise (chaos)
    noiseFrequency: 0.3 + (conversationMetrics.stanceShiftRate * 0.7)
  };
}

/**
 * Map domain node group to character tokens
 */
export function mapIdentityToVisuals(
  nodeGroup: {
    primaryColor: string;
    nodeCount: number;
    markerFrequency: number;
    averageConfidence: number;
  }
): CharacterLayerTokens {
  // Calculate secondary color (lighter version)
  const secondaryColor = adjustColorBrightness(nodeGroup.primaryColor, 1.3);
  
  // Determine animation style based on frequency
  let animationStyle: 'expressive' | 'subtle' | 'neutral' = 'neutral';
  if (nodeGroup.markerFrequency > 0.7) {
    animationStyle = 'expressive';
  } else if (nodeGroup.markerFrequency < 0.3) {
    animationStyle = 'subtle';
  }
  
  return {
    primaryColor: nodeGroup.primaryColor,
    secondaryColor,
    animationStyle,
    geometryScale: 0.5 + (nodeGroup.markerFrequency * 1.5)
  };
}

/**
 * Adjust color brightness
 */
function adjustColorBrightness(color: string, factor: number): string {
  // Simple brightness adjustment
  if (color.startsWith('#')) {
    const r = parseInt(color.slice(1, 3), 16);
    const g = parseInt(color.slice(3, 5), 16);
    const b = parseInt(color.slice(5, 7), 16);
    
    const newR = Math.min(255, Math.floor(r * factor));
    const newG = Math.min(255, Math.floor(g * factor));
    const newB = Math.min(255, Math.floor(b * factor));
    
    return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`;
  }
  return color;
}

