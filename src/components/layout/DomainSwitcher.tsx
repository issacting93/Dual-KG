/**
 * Domain Switcher Component
 * Allows switching between different domain configurations
 */

import { Link, useLocation } from 'react-router-dom';
import { getAllDomains } from '../../config/domains';

export function DomainSwitcher() {
  const location = useLocation();
  const domains = getAllDomains();

  return (
    <div style={{
      padding: 'var(--space-sm)',
      borderBottom: '1px solid var(--color-border)',
      background: 'var(--color-card)',
      display: 'flex',
      gap: 'var(--space-xs)',
      alignItems: 'center'
    }}>
      <span style={{
        fontSize: 'var(--text-xs)',
        color: 'var(--color-muted-foreground)',
        fontWeight: 'var(--font-weight-medium)',
        marginRight: 'var(--space-xs)'
      }}>
        Domains:
      </span>
      {domains.map(domain => {
        const isActive = location.pathname === domain.route || 
                        (domain.route === '/interaction' && location.pathname === '/');
        
        return (
          <Link
            key={domain.id}
            to={domain.route === '/interaction' ? '/' : domain.route}
            style={{
              padding: 'var(--space-xs) var(--space-sm)',
              borderRadius: 'var(--radius-sm)',
              fontSize: 'var(--text-xs)',
              textDecoration: 'none',
              background: isActive ? domain.color : 'var(--color-secondary)',
              color: isActive ? 'white' : 'var(--color-foreground)',
              border: `1px solid ${isActive ? domain.color : 'var(--color-border)'}`,
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-xs)',
              transition: 'all 0.2s',
              opacity: isActive ? 1 : 0.8
            }}
            onMouseEnter={(e) => {
              if (!isActive) {
                e.currentTarget.style.opacity = '1';
                e.currentTarget.style.background = domain.color + '20';
              }
            }}
            onMouseLeave={(e) => {
              if (!isActive) {
                e.currentTarget.style.opacity = '0.8';
                e.currentTarget.style.background = 'var(--color-secondary)';
              }
            }}
          >
            <span>{domain.icon}</span>
            <span>{domain.name}</span>
          </Link>
        );
      })}
    </div>
  );
}

