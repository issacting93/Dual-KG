/**
 * Top Command Bar Component
 * Obsidian-inspired top bar with search and quick actions
 */

import React, { useState } from 'react';

interface TopBarProps {
  title?: string;
  subtitle?: string;
  onSearch?: (query: string) => void;
  onOpenCommandPalette?: () => void;
  onCommandPaletteOpen?: () => void;
  backendStatus?: 'checking' | 'connected' | 'disconnected';
}

export function TopBar({ title, subtitle, onSearch, onOpenCommandPalette, onCommandPaletteOpen, backendStatus }: TopBarProps) {
  const handleCommandPalette = onCommandPaletteOpen || onOpenCommandPalette;
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    onSearch?.(e.target.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setSearchQuery('');
      onSearch?.('');
    }
  };

  return (
    <div style={{
      height: '48px',
      background: 'var(--color-card)',
      borderBottom: '1px solid var(--color-border)',
      display: 'flex',
      alignItems: 'center',
      padding: '0 var(--space-md)',
      gap: 'var(--space-md)'
    }}>
      {/* Vault Name / Title */}
      <div style={{
        fontSize: 'var(--text-sm)',
        fontWeight: 'var(--font-weight-semibold)',
        color: 'var(--color-foreground)',
        minWidth: '120px',
        display: 'flex',
        flexDirection: 'column',
        gap: '2px'
      }}>
        <div>{title || 'Dual-KG'}</div>
        {subtitle && (
          <div style={{
            fontSize: 'var(--text-xs)',
            color: 'var(--color-muted-foreground)',
            fontWeight: 'var(--font-weight-normal)'
          }}>
            {subtitle}
          </div>
        )}
      </div>

      {/* Search */}
      <div style={{ flex: 1, maxWidth: '400px' }}>
        <input
          type="text"
          value={searchQuery}
          onChange={handleSearchChange}
          onKeyDown={handleKeyDown}
          placeholder="🔍 Search conversations..."
          style={{
            width: '100%',
            padding: 'var(--space-xs) var(--space-sm)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-md)',
            fontSize: 'var(--text-sm)',
            background: 'var(--color-input-background)',
            color: 'var(--color-foreground)'
          }}
        />
      </div>

      {/* Quick Actions */}
      <div style={{
        display: 'flex',
        gap: 'var(--space-xs)',
        alignItems: 'center'
      }}>
        <button
          onClick={handleCommandPalette}
          style={{
            padding: 'var(--space-xs) var(--space-sm)',
            background: 'transparent',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-sm)',
            cursor: 'pointer',
            fontSize: 'var(--text-xs)',
            color: 'var(--color-muted-foreground)'
          }}
          title="Command Palette (Ctrl/Cmd + P)"
        >
          ⌘
        </button>
        {backendStatus && (
          <div style={{
            padding: 'var(--space-xs) var(--space-sm)',
            borderRadius: 'var(--radius-sm)',
            fontSize: 'var(--text-xs)',
            background: backendStatus === 'connected' ? '#4ade80' : backendStatus === 'disconnected' ? '#f87171' : '#fbbf24',
            color: 'white',
            fontWeight: 'var(--font-weight-medium)'
          }}>
            {backendStatus === 'connected' ? '✓' : backendStatus === 'disconnected' ? '✗' : '⏳'}
          </div>
        )}
      </div>
    </div>
  );
}

