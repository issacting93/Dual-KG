/**
 * Application-wide constants
 */

export const SIDEBAR_WIDTHS = {
  LEFT: {
    MIN: 150,
    MAX: 600,
    DEFAULT: 250,
    COLLAPSED: 40
  },
  RIGHT: {
    MIN: 200,
    MAX: 800,
    DEFAULT: 350,
    COLLAPSED: 40
  }
} as const;

export const BACKEND_STATUS = {
  CHECKING: 'checking',
  CONNECTED: 'connected',
  DISCONNECTED: 'disconnected'
} as const;

export type BackendStatus = typeof BACKEND_STATUS[keyof typeof BACKEND_STATUS];

export const API_ENDPOINTS = {
  GRAPH: {
    DOMAIN: '/api/graph/domain',
    CONVERSATIONS: '/api/graph/conversations',
    CONVERSATION: (id: string) => `/api/graph/conversation/${id}`,
    PROCESS_CONVERSATION: (id: string) => `/api/graph/conversation/${id}/process`
  },
  CHAT: {
    EXTRACT_MARKERS: '/api/chat/extract-markers',
    EXTRACT_MARKERS_STREAM: '/api/chat/extract-markers/stream'
  },
  TEST: {
    BROWSE_DATASET: '/api/test/browse-dataset',
    LOAD_DATASET: '/api/test/load-dataset',
    TOPICS: '/api/test/topics'
  },
  HEALTH: '/health'
} as const;

export const DEFAULT_BACKEND_URL = 'http://localhost:3001';

export const RATE_LIMITS = {
  MARKER_EXTRACTION: {
    DELAY_MS: 1000,
    MAX_RETRIES: 3
  }
} as const;

