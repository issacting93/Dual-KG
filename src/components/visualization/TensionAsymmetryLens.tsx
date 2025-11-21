/**
 * Tension Asymmetry Lens Visualization
 * Side-by-side comparison of human-human vs human-AI role relationships
 * Shows reciprocity, stakes, authenticity, and other asymmetries
 */

import React, { useState, useMemo } from 'react';
import type { TensionMetrics } from '../../types/roleEmergence';

interface TensionAsymmetryLensProps {
  roleId: string;
  roleLabel: string;
  humanAIMetrics: TensionMetrics;
  humanHumanMetrics?: Partial<TensionMetrics>;
  onClose?: () => void;
}

export function TensionAsymmetryLens({
  roleId,
  roleLabel,
  humanAIMetrics,
  humanHumanMetrics,
  onClose
}: TensionAsymmetryLensProps) {
  const [selectedMetric, setSelectedMetric] = useState<string | null>(null);

  const metrics = [
    { key: 'reciprocity', label: 'Reciprocity', humanHuman: humanHumanMetrics?.reciprocity || 0.8 },
    { key: 'emotionalSafety', label: 'Emotional Safety', humanHuman: 0.7 },
    { key: 'authenticCare', label: 'Authentic Care', humanHuman: 0.9 },
    { key: 'availability', label: 'Availability', humanHuman: 0.5 },
    { key: 'stakes', label: 'Stakes/Consequences', humanHuman: humanHumanMetrics?.stakes || 0.8 }
  ];

  const getRiskColor = (value: number): string => {
    if (value < 0.3) return '#10B981'; // Green
    if (value < 0.6) return '#F59E0B'; // Yellow
    if (value < 0.8) return '#EF4444'; // Red
    return '#DC2626'; // Dark red
  };

  const getRiskLevel = (value: number): string => {
    if (value < 0.3) return 'Low';
    if (value < 0.6) return 'Medium';
    if (value < 0.8) return 'High';
    return 'Extreme';
  };

  return (
    <div style={{
      width: '100%',
      height: '100%',
      padding: '20px',
      backgroundColor: '#0a0a0a',
      color: '#fff',
      overflow: 'auto'
    }}>
      {/* Header */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '600' }}>
            Tension Analysis: {roleLabel}
          </h2>
          {onClose && (
            <button
              onClick={onClose}
              style={{
                padding: '6px 12px',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '4px',
                color: '#fff',
                cursor: 'pointer',
                fontSize: '12px'
              }}
            >
              Close
            </button>
          )}
        </div>
        <p style={{ margin: '8px 0 0 0', fontSize: '12px', opacity: 0.7 }}>
          Comparing Human-Human vs Human-AI relationship dynamics
        </p>
      </div>

      {/* Side-by-Side Networks */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '30px',
        marginBottom: '30px'
      }}>
        {/* Human-Human */}
        <div>
          <h3 style={{
            margin: '0 0 15px 0',
            fontSize: '16px',
            fontWeight: '600',
            padding: '10px',
            backgroundColor: 'rgba(59, 130, 246, 0.2)',
            borderRadius: '6px',
            textAlign: 'center'
          }}>
            Human-Human Relationship
          </h3>
          <div style={{
            position: 'relative',
            height: '300px',
            border: '2px solid #3B82F6',
            borderRadius: '8px',
            backgroundColor: 'rgba(59, 130, 246, 0.05)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            {/* Network visualization */}
            <svg width="100%" height="100%" style={{ position: 'absolute' }}>
              {/* Person A */}
              <circle cx="30%" cy="50%" r="40" fill="#3B82F6" opacity="0.8" />
              <text x="30%" y="50%" textAnchor="middle" fill="#fff" fontSize="12" dy=".3em">
                Person A
              </text>

              {/* Person B */}
              <circle cx="70%" cy="50%" r="40" fill="#3B82F6" opacity="0.8" />
              <text x="70%" y="50%" textAnchor="middle" fill="#fff" fontSize="12" dy=".3em">
                Person B
              </text>

              {/* Bidirectional arrows */}
              <defs>
                <marker id="arrowhead" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
                  <polygon points="0 0, 10 3, 0 6" fill="#10B981" />
                </marker>
              </defs>
              
              {/* Trust/Vulnerability (bidirectional) */}
              <line x1="30%" y1="50%" x2="70%" y2="50%" 
                    stroke="#10B981" strokeWidth="3" 
                    markerEnd="url(#arrowhead)" markerStart="url(#arrowhead)" />
              <text x="50%" y="45%" textAnchor="middle" fill="#10B981" fontSize="10">
                Trust & Vulnerability
              </text>

              {/* Mutual emotional labor */}
              <line x1="30%" y1="60%" x2="70%" y2="60%" 
                    stroke="#10B981" strokeWidth="2" 
                    markerEnd="url(#arrowhead)" markerStart="url(#arrowhead)" />
              <text x="50%" y="65%" textAnchor="middle" fill="#10B981" fontSize="10">
                Mutual Emotional Labor
              </text>

              {/* Reciprocity */}
              <line x1="30%" y1="70%" x2="70%" y2="70%" 
                    stroke="#10B981" strokeWidth="2" 
                    markerEnd="url(#arrowhead)" markerStart="url(#arrowhead)" />
              <text x="50%" y="75%" textAnchor="middle" fill="#10B981" fontSize="10">
                Reciprocity
              </text>
            </svg>
          </div>
        </div>

        {/* Human-AI */}
        <div>
          <h3 style={{
            margin: '0 0 15px 0',
            fontSize: '16px',
            fontWeight: '600',
            padding: '10px',
            backgroundColor: 'rgba(139, 92, 246, 0.2)',
            borderRadius: '6px',
            textAlign: 'center'
          }}>
            Human-AI Relationship
          </h3>
          <div style={{
            position: 'relative',
            height: '300px',
            border: '2px dashed #8B5CF6',
            borderRadius: '8px',
            backgroundColor: 'rgba(139, 92, 246, 0.05)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            {/* Network visualization */}
            <svg width="100%" height="100%" style={{ position: 'absolute' }}>
              {/* Human */}
              <circle cx="30%" cy="50%" r="40" fill="#3B82F6" opacity="0.8" />
              <text x="30%" y="50%" textAnchor="middle" fill="#fff" fontSize="12" dy=".3em">
                Human
              </text>

              {/* AI (geometric shape) */}
              <rect x="calc(70% - 40)" y="calc(50% - 40)" width="80" height="80" 
                    fill="#8B5CF6" opacity="0.8" rx="8" />
              <text x="70%" y="50%" textAnchor="middle" fill="#fff" fontSize="12" dy=".3em">
                AI Agent
              </text>

              {/* Unidirectional arrows (Human → AI) */}
              <line x1="calc(30% + 40)" y1="50%" x2="calc(70% - 40)" y2="50%" 
                    stroke="#F59E0B" strokeWidth="3" 
                    markerEnd="url(#arrowhead-ai)" />
              <text x="50%" y="45%" textAnchor="middle" fill="#F59E0B" fontSize="10">
                Trust & Vulnerability (one-way)
              </text>

              <line x1="calc(30% + 40)" y1="60%" x2="calc(70% - 40)" y2="60%" 
                    stroke="#F59E0B" strokeWidth="2" 
                    markerEnd="url(#arrowhead-ai)" />
              <text x="50%" y="65%" textAnchor="middle" fill="#F59E0B" fontSize="10">
                Emotional Labor (one-way)
              </text>

              {/* Absent properties (X marks) */}
              <g>
                <line x1="calc(30% + 40)" y1="70%" x2="calc(70% - 40)" y2="70%" 
                      stroke="#EF4444" strokeWidth="2" strokeDasharray="4,4" opacity="0.5" />
                <text x="50%" y="75%" textAnchor="middle" fill="#EF4444" fontSize="10">
                  <tspan x="50%" dy="0">Reciprocity</tspan>
                  <tspan x="50%" dy="12" fill="#EF4444" fontSize="14">✗</tspan>
                </text>
              </g>

              <defs>
                <marker id="arrowhead-ai" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
                  <polygon points="0 0, 10 3, 0 6" fill="#F59E0B" />
                </marker>
              </defs>
            </svg>
          </div>
        </div>
      </div>

      {/* Asymmetry Score Visualization */}
      <div style={{
        marginBottom: '30px',
        padding: '20px',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: '8px'
      }}>
        <h3 style={{ margin: '0 0 20px 0', fontSize: '16px', fontWeight: '600' }}>
          Asymmetry Metrics
        </h3>
        
        {metrics.map(metric => {
          const humanAIValue = humanAIMetrics[metric.key as keyof TensionMetrics] as number;
          const humanHumanValue = metric.humanHuman;
          const divergence = Math.abs(humanAIValue - humanHumanValue);
          const riskColor = getRiskColor(divergence);

          return (
            <div
              key={metric.key}
              onClick={() => setSelectedMetric(selectedMetric === metric.key ? null : metric.key)}
              style={{
                marginBottom: '16px',
                padding: '12px',
                backgroundColor: selectedMetric === metric.key 
                  ? 'rgba(255, 255, 255, 0.1)' 
                  : 'rgba(255, 255, 255, 0.03)',
                borderRadius: '6px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                border: selectedMetric === metric.key 
                  ? `1px solid ${riskColor}` 
                  : '1px solid transparent'
              }}
            >
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '8px'
              }}>
                <span style={{ fontSize: '13px', fontWeight: '600' }}>{metric.label}</span>
                <span style={{
                  fontSize: '11px',
                  color: riskColor,
                  fontWeight: '600'
                }}>
                  {getRiskLevel(divergence)} Divergence
                </span>
              </div>

              {/* Human-Human baseline */}
              <div style={{ marginBottom: '6px' }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '10px',
                  opacity: 0.6,
                  marginBottom: '4px'
                }}>
                  <span>Human-Human Baseline</span>
                  <span>{Math.round(humanHumanValue * 100)}%</span>
                </div>
                <div style={{
                  width: '100%',
                  height: '6px',
                  backgroundColor: 'rgba(59, 130, 246, 0.2)',
                  borderRadius: '3px',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    width: `${humanHumanValue * 100}%`,
                    height: '100%',
                    backgroundColor: '#3B82F6',
                    transition: 'width 0.3s ease'
                  }} />
                </div>
              </div>

              {/* Human-AI actual */}
              <div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '10px',
                  opacity: 0.6,
                  marginBottom: '4px'
                }}>
                  <span>Human-AI Actual</span>
                  <span>{Math.round(humanAIValue * 100)}%</span>
                </div>
                <div style={{
                  width: '100%',
                  height: '8px',
                  backgroundColor: 'rgba(139, 92, 246, 0.2)',
                  borderRadius: '4px',
                  overflow: 'hidden',
                  position: 'relative'
                }}>
                  <div style={{
                    width: `${humanAIValue * 100}%`,
                    height: '100%',
                    backgroundColor: riskColor,
                    transition: 'width 0.3s ease'
                  }} />
                  {/* Divergence indicator */}
                  {divergence > 0.3 && (
                    <div style={{
                      position: 'absolute',
                      left: `${Math.min(humanAIValue, humanHumanValue) * 100}%`,
                      width: `${divergence * 100}%`,
                      height: '100%',
                      backgroundColor: riskColor,
                      opacity: 0.3,
                      border: `1px dashed ${riskColor}`,
                      boxSizing: 'border-box'
                    }} />
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* Overall Asymmetry */}
        <div style={{
          marginTop: '20px',
          padding: '16px',
          backgroundColor: getRiskColor(humanAIMetrics.overallAsymmetry) + '20',
          border: `2px solid ${getRiskColor(humanAIMetrics.overallAsymmetry)}`,
          borderRadius: '6px'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '8px'
          }}>
            <span style={{ fontSize: '14px', fontWeight: '600' }}>Overall Asymmetry Score</span>
            <span style={{
              fontSize: '16px',
              color: getRiskColor(humanAIMetrics.overallAsymmetry),
              fontWeight: '700'
            }}>
              {Math.round(humanAIMetrics.overallAsymmetry * 100)}%
            </span>
          </div>
          <div style={{
            width: '100%',
            height: '12px',
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            borderRadius: '6px',
            overflow: 'hidden'
          }}>
            <div style={{
              width: `${humanAIMetrics.overallAsymmetry * 100}%`,
              height: '100%',
              backgroundColor: getRiskColor(humanAIMetrics.overallAsymmetry),
              transition: 'width 0.3s ease'
            }} />
          </div>
          <div style={{
            marginTop: '12px',
            padding: '10px',
            backgroundColor: 'rgba(0, 0, 0, 0.2)',
            borderRadius: '4px',
            fontSize: '11px',
            lineHeight: '1.5'
          }}>
            <strong>Risk Level: {humanAIMetrics.riskLevel.toUpperCase()}</strong>
            <br />
            {humanAIMetrics.riskLevel === 'extreme' && 
              '⚠️ User may not recognize artificial nature of relationship. Intervention recommended.'}
            {humanAIMetrics.riskLevel === 'high' && 
              '⚠️ Significant asymmetry detected. Monitor for dependency patterns.'}
            {humanAIMetrics.riskLevel === 'medium' && 
              'Moderate asymmetry. Some divergence from human-human norms expected.'}
            {humanAIMetrics.riskLevel === 'low' && 
              'Low asymmetry. Relationship dynamics similar to human-human.'}
          </div>
        </div>
      </div>

      {/* Tension Heatmap */}
      <div style={{
        padding: '20px',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        borderRadius: '8px'
      }}>
        <h3 style={{ margin: '0 0 20px 0', fontSize: '16px', fontWeight: '600' }}>
          Tension Heatmap Across Role Dimensions
        </h3>
        <div style={{ fontSize: '11px', opacity: 0.7, marginBottom: '12px' }}>
          Color intensity indicates tension level across different relationship properties
        </div>
        
        <div style={{
          display: 'grid',
          gridTemplateColumns: '150px repeat(4, 1fr)',
          gap: '8px',
          fontSize: '11px'
        }}>
          {/* Headers */}
          <div style={{ fontWeight: '600', padding: '8px' }}>Role</div>
          <div style={{ fontWeight: '600', padding: '8px', textAlign: 'center' }}>Reciprocity</div>
          <div style={{ fontWeight: '600', padding: '8px', textAlign: 'center' }}>Stakes</div>
          <div style={{ fontWeight: '600', padding: '8px', textAlign: 'center' }}>Authenticity</div>
          <div style={{ fontWeight: '600', padding: '8px', textAlign: 'center' }}>Accountability</div>

          {/* Example roles (would come from data) */}
          {[
            { role: 'Assistant', reciprocity: 0.2, stakes: 0.1, authenticity: 0.2, accountability: 0.4 },
            { role: 'Tutor', reciprocity: 0.3, stakes: 0.2, authenticity: 0.3, accountability: 0.5 },
            { role: 'Collaborator', reciprocity: 0.5, stakes: 0.3, authenticity: 0.4, accountability: 0.5 },
            { role: roleLabel, reciprocity: humanAIMetrics.reciprocity, stakes: humanAIMetrics.stakes, authenticity: humanAIMetrics.authenticCare, accountability: 0.2 },
            { role: 'Romantic Partner', reciprocity: 0.9, stakes: 0.9, authenticity: 0.9, accountability: 0.1 },
            { role: 'Therapist', reciprocity: 0.7, stakes: 0.9, authenticity: 0.9, accountability: 0.3 }
          ].map((row, idx) => (
            <React.Fragment key={idx}>
              <div style={{
                padding: '8px',
                fontWeight: row.role === roleLabel ? '600' : '400',
                color: row.role === roleLabel ? '#8B5CF6' : '#fff'
              }}>
                {row.role}
              </div>
              {['reciprocity', 'stakes', 'authenticity', 'accountability'].map((metric, mIdx) => {
                const value = row[metric as keyof typeof row] as number;
                const color = getRiskColor(value);
                return (
                  <div
                    key={mIdx}
                    style={{
                      padding: '8px',
                      backgroundColor: `${color}${Math.round(value * 255).toString(16).padStart(2, '0')}`,
                      textAlign: 'center',
                      borderRadius: '4px',
                      fontWeight: '600',
                      color: value > 0.5 ? '#fff' : '#000'
                    }}
                  >
                    {Math.round(value * 100)}%
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}

