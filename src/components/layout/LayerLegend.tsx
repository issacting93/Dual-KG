/**
 * Layer Legend Component
 * Shows layer overview and allows layer selection
 * Inspired by Pantheon's layer legend
 */

import type { LayerSelection } from '../../types/layers';
import { LAYER_METADATA } from '../../types/layers';

interface LayerLegendProps {
  layers: LayerSelection[];
  selectedLayerId?: string | null;
  onSelectLayer?: (layerId: string) => void;
}

export function LayerLegend({
  layers,
  selectedLayerId,
  onSelectLayer
}: LayerLegendProps) {
  return (
    <div style={{
      padding: 'var(--space-md)',
      borderBottom: '1px solid var(--color-border)',
      background: 'var(--color-card)'
    }}>
      <div style={{
        fontSize: 'var(--text-xs)',
        fontWeight: 'var(--font-weight-medium)',
        color: 'var(--color-muted-foreground)',
        textTransform: 'uppercase',
        marginBottom: 'var(--space-sm)',
        letterSpacing: '0.05em'
      }}>
        Layers
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
        {layers.map(layer => {
          const metadata = LAYER_METADATA[layer.id];
          const isActive = selectedLayerId === layer.id;
          const activePercentage = layer.nodeCount > 0 
            ? Math.round((layer.activeCount / layer.nodeCount) * 100) 
            : 0;

          return (
            <div
              key={layer.id}
              onClick={() => onSelectLayer?.(layer.id)}
              style={{
                padding: 'var(--space-sm)',
                background: isActive 
                  ? 'var(--color-secondary)' 
                  : 'transparent',
                border: `1px solid ${isActive ? metadata.color : 'var(--color-border)'}`,
                borderRadius: 'var(--radius-sm)',
                cursor: onSelectLayer ? 'pointer' : 'default',
                transition: 'all 0.2s',
                position: 'relative',
                overflow: 'hidden'
              }}
              onMouseEnter={(e) => {
                if (onSelectLayer) {
                  e.currentTarget.style.background = 'var(--color-secondary)';
                  e.currentTarget.style.transform = 'translateX(4px)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.transform = 'translateX(0)';
                }
              }}
            >
              {/* Color indicator bar */}
              <div style={{
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                width: '3px',
                background: metadata.color,
                opacity: isActive ? 1 : 0.5
              }} />

              <div style={{ paddingLeft: 'var(--space-sm)' }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: 'var(--space-xs)'
                }}>
                  <div>
                    <div style={{
                      fontSize: 'var(--text-sm)',
                      fontWeight: 'var(--font-weight-semibold)',
                      color: 'var(--color-foreground)',
                      marginBottom: '2px'
                    }}>
                      {metadata.title}
                    </div>
                    <div style={{
                      fontSize: 'var(--text-xs)',
                      color: 'var(--color-muted-foreground)',
                      lineHeight: 1.4
                    }}>
                      {layer.description}
                    </div>
                  </div>
                </div>

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginTop: 'var(--space-xs)'
                }}>
                  <div style={{
                    fontSize: 'var(--text-xs)',
                    color: 'var(--color-muted-foreground)'
                  }}>
                    {layer.activeCount} / {layer.nodeCount} active
                  </div>
                  <div style={{
                    width: '60px',
                    height: '4px',
                    background: 'var(--color-secondary)',
                    borderRadius: '2px',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      width: `${activePercentage}%`,
                      height: '100%',
                      background: metadata.color,
                      transition: 'width 0.3s'
                    }} />
                  </div>
                </div>

                {/* Preview of node labels */}
                {layer.nodes.length > 0 && (
                  <div style={{
                    marginTop: 'var(--space-xs)',
                    fontSize: 'var(--text-xs)',
                    color: 'var(--color-muted-foreground)',
                    fontStyle: 'italic',
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '4px'
                  }}>
                    {layer.nodes.slice(0, 4).map(node => (
                      <span key={node.id}>{node.label}</span>
                    ))}
                    {layer.nodes.length > 4 && (
                      <span>· {layer.nodes.length - 4} more</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

