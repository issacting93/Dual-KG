/// <reference types="vite/client" />

/**
 * Type definitions for Vite environment variables
 * This fixes import.meta.env TypeScript errors
 */

interface ImportMetaEnv {
  readonly VITE_BACKEND_URL?: string
  readonly VITE_ANTHROPIC_API_KEY?: string
  readonly VITE_OPENAI_API_KEY?: string
  // Add more env variables as needed
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
