/**
 * Service for Emergent Role Discovery
 */

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

export interface DiscoverRolesOptions {
  method?: 'co_occurrence' | 'temporal' | 'hybrid';
  minSupport?: number;
  similarityThreshold?: number;
  minConfidence?: number;
}

export interface DiscoverRolesResponse {
  success: boolean;
  roles: any[];
  relationships: any[];
  metadata: {
    totalConversations: number;
    discoveryDate: string;
    methods: string[];
  };
  stats: {
    conversationsAnalyzed: number;
    rolesDiscovered: number;
    relationshipsFound: number;
  };
}

/**
 * Discover roles from specific conversations
 */
export async function discoverRolesFromConversations(
  conversationIds: string[],
  options: DiscoverRolesOptions = {}
): Promise<DiscoverRolesResponse> {
  const response = await fetch(`${BACKEND_URL}/api/emergent-roles/discover`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      conversationIds,
      ...options
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to discover roles');
  }

  return response.json();
}

/**
 * Discover roles from all available conversations
 */
export async function discoverRolesFromAll(
  options: DiscoverRolesOptions = {}
): Promise<DiscoverRolesResponse> {
  const response = await fetch(`${BACKEND_URL}/api/emergent-roles/discover-all`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(options)
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to discover roles');
  }

  return response.json();
}

