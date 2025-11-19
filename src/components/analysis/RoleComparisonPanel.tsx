/**
 * Role Comparison Panel
 * Compare predefined roles with emergent roles
 */

import { useMemo } from 'react';
import type { DomainGraph } from '../../types/domainGraph';
import type { EmergentRole } from '../../types/emergentRoles';

interface RoleComparisonPanelProps {
  domainGraph: DomainGraph;
  emergentRoles: EmergentRole[];
  selectedPredefinedRoleId?: string | null;
  onSelectPredefinedRole?: (roleId: string) => void;
}

interface RoleComparison {
  predefined: {
    id: string;
    label: string;
    dimension: string;
  };
  emergent: Array<{
    role: EmergentRole;
    similarity: number;
  }>;
  markerOverlap: {
    common: string[];
    onlyPredefined: string[];
    onlyEmergent: string[];
  };
}

// Calculate similarity between predefined and emergent role
function calculateSimilarity(
  predefinedRole: DomainGraph['nodes'][0],
  emergentRole: EmergentRole,
  domainGraph: DomainGraph
): number {
  // Get marker IDs from both
  const predefinedMarkers = new Set([predefinedRole.id]);
  
      // Get related markers from domain graph
      const relatedEdges = domainGraph.edges.filter(
        e => e.from === predefinedRole.id || e.to === predefinedRole.id
      );
      relatedEdges.forEach(e => {
        if (e.from === predefinedRole.id) predefinedMarkers.add(e.to);
        if (e.to === predefinedRole.id) predefinedMarkers.add(e.from);
      });

  // Get emergent role markers
  const emergentMarkers = new Set<string>();
  ['roles', 'stances', 'moves', 'emotions', 'patterns'].forEach(dim => {
    emergentRole.markerProfile[dim as keyof typeof emergentRole.markerProfile].forEach(m => {
      emergentMarkers.add(m.nodeId);
    });
  });

  // Calculate Jaccard similarity
  const intersection = new Set([...predefinedMarkers].filter(x => emergentMarkers.has(x)));
  const union = new Set([...predefinedMarkers, ...emergentMarkers]);
  
  return union.size > 0 ? intersection.size / union.size : 0;
}

export function RoleComparisonPanel({
  domainGraph,
  emergentRoles,
  selectedPredefinedRoleId
}: RoleComparisonPanelProps) {
  // Get predefined roles
  const predefinedRoles = useMemo(() => {
    return domainGraph.nodes.filter(n => n.dimension === 'Role');
  }, [domainGraph]);

  // Calculate comparisons
  const comparisons = useMemo(() => {
    if (!selectedPredefinedRoleId) return [];

    const predefinedRole = predefinedRoles.find(r => r.id === selectedPredefinedRoleId);
    if (!predefinedRole) return [];

    // Compare with all emergent roles
    const comparisons: RoleComparison[] = emergentRoles.map(emergentRole => {
      const similarity = calculateSimilarity(predefinedRole, emergentRole, domainGraph);

      // Find marker overlap
      const predefinedMarkers = new Set([predefinedRole.id]);
      const emergentMarkers = new Set<string>();
      
      ['roles', 'stances', 'moves', 'emotions', 'patterns'].forEach(dim => {
        emergentRole.markerProfile[dim as keyof typeof emergentRole.markerProfile].forEach(m => {
          emergentMarkers.add(m.nodeId);
        });
      });

      const common = [...predefinedMarkers].filter(m => emergentMarkers.has(m));
      const onlyPredefined = [...predefinedMarkers].filter(m => !emergentMarkers.has(m));
      const onlyEmergent = [...emergentMarkers].filter(m => !predefinedMarkers.has(m));

      return {
        predefined: {
          id: predefinedRole.id,
          label: predefinedRole.label,
          dimension: predefinedRole.dimension || 'Role'
        },
        emergent: [{
          role: emergentRole,
          similarity
        }],
        markerOverlap: {
          common,
          onlyPredefined,
          onlyEmergent
        }
      };
    });

    // Sort by similarity
    return comparisons.sort((a, b) => {
      const simA = a.emergent[0]?.similarity || 0;
      const simB = b.emergent[0]?.similarity || 0;
      return simB - simA;
    });
  }, [selectedPredefinedRoleId, predefinedRoles, emergentRoles, domainGraph]);

  if (!selectedPredefinedRoleId) {
    return (
      <div style={{
        padding: 'var(--space-md)',
        color: 'var(--color-muted-foreground)',
        textAlign: 'center',
        fontStyle: 'italic'
      }}>
        Select a predefined role to compare with emergent roles
      </div>
    );
  }

  const selectedRole = predefinedRoles.find(r => r.id === selectedPredefinedRoleId);

  return (
    <div style={{ padding: 'var(--space-md)' }}>
      {/* Header */}
      <div style={{
        marginBottom: 'var(--space-md)',
        paddingBottom: 'var(--space-sm)',
        borderBottom: '1px solid var(--color-border)'
      }}>
        <h3 style={{ margin: 0, fontSize: 'var(--text-lg)' }}>
          {selectedRole?.label || 'Unknown Role'}
        </h3>
        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted-foreground)' }}>
          Comparing with {emergentRoles.length} emergent roles
        </div>
      </div>

      {/* Comparisons */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
        {comparisons.slice(0, 5).map((comparison, idx) => {
          const emergent = comparison.emergent[0];
          if (!emergent) return null;

          const similarity = emergent.similarity;
          const similarityColor = similarity > 0.7 
            ? 'var(--chart-2)' 
            : similarity > 0.4
            ? 'var(--chart-3)'
            : 'var(--chart-1)';

          return (
            <div
              key={idx}
              style={{
                padding: 'var(--space-sm)',
                background: 'var(--color-secondary)',
                borderRadius: 'var(--radius-sm)',
                border: `1px solid var(--color-border)`
              }}
            >
              {/* Emergent Role Info */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: 'var(--space-xs)'
              }}>
                <div>
                  <div style={{ fontWeight: 'var(--font-weight-semibold)' }}>
                    {emergent.role.label}
                  </div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted-foreground)' }}>
                    {emergent.role.description}
                  </div>
                </div>
                <div style={{
                  padding: '4px 8px',
                  background: similarityColor,
                  borderRadius: 'var(--radius-sm)',
                  color: 'white',
                  fontSize: 'var(--text-xs)',
                  fontWeight: 'var(--font-weight-semibold)'
                }}>
                  {(similarity * 100).toFixed(0)}%
                </div>
              </div>

              {/* Marker Overlap */}
              <div style={{ fontSize: 'var(--text-xs)', marginTop: 'var(--space-xs)' }}>
                <div style={{ color: 'var(--color-muted-foreground)' }}>
                  <strong>Common markers:</strong> {comparison.markerOverlap.common.length}
                </div>
                {comparison.markerOverlap.onlyEmergent.length > 0 && (
                  <div style={{ color: 'var(--chart-2)', marginTop: '2px' }}>
                    <strong>Emergent-only:</strong> {comparison.markerOverlap.onlyEmergent.length} markers
                  </div>
                )}
                {comparison.markerOverlap.onlyPredefined.length > 0 && (
                  <div style={{ color: 'var(--chart-1)', marginTop: '2px' }}>
                    <strong>Predefined-only:</strong> {comparison.markerOverlap.onlyPredefined.length} markers
                  </div>
                )}
              </div>

              {/* Discovery Info */}
              <div style={{
                fontSize: '10px',
                color: 'var(--color-muted-foreground)',
                marginTop: 'var(--space-xs)',
                paddingTop: 'var(--space-xs)',
                borderTop: '1px solid var(--color-border)'
              }}>
                Confidence: {(emergent.role.discovery.confidence * 100).toFixed(0)}% • 
                Support: {emergent.role.discovery.support} conversations • 
                Stability: {(emergent.role.discovery.stability * 100).toFixed(0)}%
              </div>
            </div>
          );
        })}
      </div>

      {comparisons.length === 0 && (
        <div style={{
          padding: 'var(--space-md)',
          textAlign: 'center',
          color: 'var(--color-muted-foreground)',
          fontStyle: 'italic'
        }}>
          No emergent roles found to compare
        </div>
      )}
    </div>
  );
}

