/**
 * Emergent Role Discovery Component
 * UI for discovering and viewing emergent roles
 */

import { useState } from 'react';
import { discoverRolesFromAll, discoverRolesFromConversations } from '../../services/emergentRoleService';
import { logger } from '../../utils/logger';
import { EmergentRoleCluster } from '../visualization/EmergentRoleCluster';
import { RoleComparisonPanel } from './RoleComparisonPanel';
import type { DomainGraph } from '../../types/domainGraph';
import type { EmergentRole, RoleRelationship } from '../../types/emergentRoles';

interface EmergentRoleDiscoveryProps {
  domainGraph: DomainGraph;
  availableConversationIds?: string[];
}

export function EmergentRoleDiscovery({
  domainGraph,
  availableConversationIds = []
}: EmergentRoleDiscoveryProps) {
  const [discovering, setDiscovering] = useState(false);
  const [emergentRoles, setEmergentRoles] = useState<EmergentRole[]>([]);
  const [relationships, setRelationships] = useState<RoleRelationship[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
  const [selectedPredefinedRoleId, setSelectedPredefinedRoleId] = useState<string | null>(null);
  const [view, setView] = useState<'cluster' | 'comparison'>('cluster');
  const [discoveryStats, setDiscoveryStats] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleDiscover = async () => {
    setDiscovering(true);
    setError(null);

    try {
      const result = await discoverRolesFromAll({
        method: 'co_occurrence',
        minSupport: 5,
        similarityThreshold: 0.7,
        minConfidence: 0.6
      });

      if (result.success) {
        setEmergentRoles(result.roles || []);
        setRelationships(result.relationships || []);
        setDiscoveryStats(result.stats);
      } else {
        setError('Discovery failed');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to discover roles');
      logger.error('Error discovering roles:', err);
    } finally {
      setDiscovering(false);
    }
  };

  const handleDiscoverFromSelected = async () => {
    if (availableConversationIds.length === 0) {
      setError('No conversations available');
      return;
    }

    setDiscovering(true);
    setError(null);

    try {
      const result = await discoverRolesFromConversations(availableConversationIds, {
        method: 'co_occurrence',
        minSupport: 3,
        similarityThreshold: 0.7,
        minConfidence: 0.6
      });

      if (result.success) {
        setEmergentRoles(result.roles || []);
        setRelationships(result.relationships || []);
        setDiscoveryStats(result.stats);
      } else {
        setError('Discovery failed');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to discover roles');
      logger.error('Error discovering roles:', err);
    } finally {
      setDiscovering(false);
    }
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      background: 'var(--color-background)'
    }}>
      {/* Header */}
      <div style={{
        padding: 'var(--space-md)',
        borderBottom: '1px solid var(--color-border)',
        background: 'var(--color-card)'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 'var(--space-sm)'
        }}>
          <h2 style={{ margin: 0, fontSize: 'var(--text-lg)' }}>
            Emergent Role Discovery
          </h2>
          <div style={{ display: 'flex', gap: 'var(--space-xs)' }}>
            <button
              onClick={() => setView('cluster')}
              style={{
                padding: 'var(--space-xs) var(--space-sm)',
                background: view === 'cluster' ? 'var(--chart-2)' : 'var(--color-secondary)',
                border: 'none',
                borderRadius: 'var(--radius-sm)',
                cursor: 'pointer',
                color: view === 'cluster' ? 'white' : 'var(--color-foreground)',
                fontSize: 'var(--text-xs)'
              }}
            >
              Cluster View
            </button>
            <button
              onClick={() => setView('comparison')}
              style={{
                padding: 'var(--space-xs) var(--space-sm)',
                background: view === 'comparison' ? 'var(--chart-2)' : 'var(--color-secondary)',
                border: 'none',
                borderRadius: 'var(--radius-sm)',
                cursor: 'pointer',
                color: view === 'comparison' ? 'white' : 'var(--color-foreground)',
                fontSize: 'var(--text-xs)'
              }}
            >
              Comparison
            </button>
          </div>
        </div>

        {/* Controls */}
        <div style={{ display: 'flex', gap: 'var(--space-xs)', flexWrap: 'wrap' }}>
          <button
            onClick={handleDiscover}
            disabled={discovering}
            style={{
              padding: 'var(--space-xs) var(--space-sm)',
              background: 'var(--chart-2)',
              border: 'none',
              borderRadius: 'var(--radius-sm)',
              cursor: discovering ? 'wait' : 'pointer',
              color: 'white',
              fontSize: 'var(--text-xs)',
              opacity: discovering ? 0.7 : 1
            }}
          >
            {discovering ? '⏳ Discovering...' : '🔍 Discover from All Conversations'}
          </button>
          
          {availableConversationIds.length > 0 && (
            <button
              onClick={handleDiscoverFromSelected}
              disabled={discovering}
              style={{
                padding: 'var(--space-xs) var(--space-sm)',
                background: 'var(--color-secondary)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-sm)',
                cursor: discovering ? 'wait' : 'pointer',
                fontSize: 'var(--text-xs)',
                opacity: discovering ? 0.7 : 1
              }}
            >
              {discovering ? '⏳ Discovering...' : `🔍 Discover from ${availableConversationIds.length} Selected`}
            </button>
          )}
        </div>

        {/* Stats */}
        {discoveryStats && (
          <div style={{
            marginTop: 'var(--space-sm)',
            padding: 'var(--space-xs)',
            background: 'var(--color-secondary)',
            borderRadius: 'var(--radius-sm)',
            fontSize: 'var(--text-xs)',
            display: 'flex',
            gap: 'var(--space-md)'
          }}>
            <span>📊 {discoveryStats.conversationsAnalyzed} conversations</span>
            <span>🎭 {discoveryStats.rolesDiscovered} roles discovered</span>
            <span>🔗 {discoveryStats.relationshipsFound} relationships</span>
          </div>
        )}

        {/* Error */}
        {error && (
          <div style={{
            marginTop: 'var(--space-sm)',
            padding: 'var(--space-xs) var(--space-sm)',
            background: 'var(--chart-1)',
            color: 'white',
            borderRadius: 'var(--radius-sm)',
            fontSize: 'var(--text-xs)'
          }}>
            ❌ {error}
          </div>
        )}
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex' }}>
        {view === 'cluster' ? (
          <div style={{ flex: 1, position: 'relative' }}>
            {emergentRoles.length > 0 ? (
              <EmergentRoleCluster
                roles={emergentRoles}
                relationships={relationships}
                selectedRoleId={selectedRoleId}
                onRoleClick={setSelectedRoleId}
              />
            ) : (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                color: 'var(--color-muted-foreground)',
                textAlign: 'center',
                padding: 'var(--space-md)'
              }}>
                <div style={{ fontSize: '48px', marginBottom: 'var(--space-md)' }}>🔍</div>
                <div style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-xs)' }}>
                  No roles discovered yet
                </div>
                <div style={{ fontSize: 'var(--text-sm)' }}>
                  Click "Discover from All Conversations" to find emergent roles
                </div>
                <div style={{ fontSize: 'var(--text-xs)', marginTop: 'var(--space-sm)', fontStyle: 'italic' }}>
                  Requires at least 5 conversations with markers
                </div>
              </div>
            )}
          </div>
        ) : (
          <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
            {/* Predefined roles list */}
            <div style={{
              width: '250px',
              borderRight: '1px solid var(--color-border)',
              overflowY: 'auto',
              background: 'var(--color-card)'
            }}>
              <div style={{
                padding: 'var(--space-sm)',
                borderBottom: '1px solid var(--color-border)',
                fontWeight: 'var(--font-weight-semibold)',
                fontSize: 'var(--text-sm)'
              }}>
                Predefined Roles
              </div>
              {domainGraph.nodes
                .filter(n => n.dimension === 'Role')
                .map(role => (
                  <div
                    key={role.id}
                    onClick={() => setSelectedPredefinedRoleId(role.id)}
                    style={{
                      padding: 'var(--space-sm)',
                      cursor: 'pointer',
                      background: selectedPredefinedRoleId === role.id 
                        ? 'var(--chart-2)' 
                        : 'transparent',
                      color: selectedPredefinedRoleId === role.id ? 'white' : 'var(--color-foreground)',
                      borderBottom: '1px solid var(--color-border)',
                      fontSize: 'var(--text-sm)'
                    }}
                  >
                    {role.label}
                  </div>
                ))}
            </div>

            {/* Comparison panel */}
            <div style={{ flex: 1, overflowY: 'auto' }}>
              {emergentRoles.length > 0 ? (
                <RoleComparisonPanel
                  domainGraph={domainGraph}
                  emergentRoles={emergentRoles}
                  selectedPredefinedRoleId={selectedPredefinedRoleId}
                  onSelectPredefinedRole={setSelectedPredefinedRoleId}
                />
              ) : (
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '100%',
                  color: 'var(--color-muted-foreground)',
                  textAlign: 'center',
                  padding: 'var(--space-md)'
                }}>
                  <div style={{ fontSize: '48px', marginBottom: 'var(--space-md)' }}>🔍</div>
                  <div style={{ fontSize: 'var(--text-lg)', marginBottom: 'var(--space-xs)' }}>
                    Discover roles first
                  </div>
                  <div style={{ fontSize: 'var(--text-sm)' }}>
                    Use "Discover from All Conversations" to find emergent roles
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

