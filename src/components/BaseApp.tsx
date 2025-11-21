/**
 * Base App Component
 * Shared logic for all domain-specific apps (Interaction, Social Roles, etc.)
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ConversationProcessor } from '../services/conversationProcessor';
import { exportConversation, triggerImport } from '../services/conversationExport';
import { useToast, ToastContainer } from './Toast';
import { Workspace, type Pane, type PaneType } from './layout/Workspace';
import { LeftSidebar } from './layout/LeftSidebar';
import { RightSidebar } from './layout/RightSidebar';
import { TopBar } from './layout/TopBar';
import { CommandPalette, type Command } from './CommandPalette';
import { ChatPane } from '../panes/ChatPane';
import { TimelinePane } from '../panes/TimelinePane';
import { GraphPane } from '../panes/GraphPane';
import { DatasetViewerPane } from '../panes/DatasetViewerPane';
import { RoleMatrixPane } from '../panes/RoleMatrixPane';
import { RoleEmergencePane } from '../panes/RoleEmergencePane';
import { EmergentRoleDiscovery } from './analysis/EmergentRoleDiscovery';
import { LayerDetailModal } from './LayerDetailModal';
import { createLayerSelections } from '../utils/layerOrganization';
import { getDomainById } from '../config/domains';
import { logger } from '../utils/logger';
import type { DomainGraph } from '../types/domainGraph';
import type { ConversationGraph } from '../types/userGraph';
import type { ConversationListItem } from '../types/conversation';
import { SIDEBAR_WIDTHS, BACKEND_STATUS, type BackendStatus } from '../config/constants';

interface BaseAppProps {
  domainId: string;
  /** Optional: Custom domain ID for processing (defaults to domainId) */
  processingDomainId?: string;
  /** Optional: Enable backend health check interval */
  enableBackendInterval?: boolean;
}

export function BaseApp({ 
  domainId, 
  processingDomainId,
  enableBackendInterval = false 
}: BaseAppProps) {
  const domainConfig = getDomainById(domainId);
  if (!domainConfig) {
    throw new Error(`Domain ${domainId} not found`);
  }

  const [processor, setProcessor] = useState<ConversationProcessor | null>(null);
  const [conversationGraph, setConversationGraph] = useState<ConversationGraph | null>(null);
  const [domainGraph] = useState<DomainGraph>(domainConfig.domainGraph);
  const [backendStatus, setBackendStatus] = useState<BackendStatus>(BACKEND_STATUS.CHECKING);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [leftSidebarCollapsed, setLeftSidebarCollapsed] = useState(false);
  const [rightSidebarCollapsed, setRightSidebarCollapsed] = useState(false);
  const [leftSidebarWidth, setLeftSidebarWidth] = useState<number>(SIDEBAR_WIDTHS.LEFT.DEFAULT);
  const [rightSidebarWidth, setRightSidebarWidth] = useState<number>(SIDEBAR_WIDTHS.RIGHT.DEFAULT);
  const [selectedUtteranceId, setSelectedUtteranceId] = useState<string | undefined>(undefined);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  const [layerModalOpen, setLayerModalOpen] = useState(false);
  const [panes, setPanes] = useState<Pane[]>([]);
  const [availableConversations, setAvailableConversations] = useState<ConversationListItem[]>([]);
  const [loadingConversations, setLoadingConversations] = useState(false);
  const [loadingConversation, setLoadingConversation] = useState(false);
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const toast = useToast();
  
  // Use refs to avoid closure issues
  const processorRef = useRef<ConversationProcessor | null>(null);
  const conversationGraphRef = useRef<ConversationGraph | null>(null);
  const hasLoadedConversations = useRef(false);
  const isLoadingRef = useRef(false);
  
  // Update refs when state changes
  useEffect(() => {
    processorRef.current = processor;
  }, [processor]);
  
  useEffect(() => {
    conversationGraphRef.current = conversationGraph;
  }, [conversationGraph]);

  // Define handleUpdate first (used by other callbacks and useEffects)
  const handleUpdate = useCallback(() => {
    const currentProcessor = processorRef.current;
    if (currentProcessor) {
      const updated = currentProcessor.getConversationGraph();
      setConversationGraph(updated);
      
      // Update panes with new data
      setPanes(prev => prev.map(pane => {
        if (pane.type === 'timeline') {
          return {
            ...pane,
            content: <TimelinePane conversationGraph={updated} domainGraph={domainGraph} />
          };
        }
        if (pane.type === 'graph') {
          return {
            ...pane,
            content: <GraphPane 
              conversationGraph={updated} 
              domainGraph={domainGraph}
              selectedNodeId={selectedNodeId}
              onNodeClick={setSelectedNodeId}
            />
          };
        }
        return pane;
      }));
    }
  }, [domainGraph, selectedNodeId]);

  // Initialize processor
  useEffect(() => {
    const newProcessor = new ConversationProcessor(
      `conv_${Date.now()}`,
      domainGraph
    );
    setProcessor(newProcessor);
    setConversationGraph(newProcessor.getConversationGraph());

    // Check backend connection
    const checkBackend = async () => {
      try {
        const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';
        const response = await fetch(`${backendUrl}/health`);
        if (response.ok) {
          setBackendStatus(BACKEND_STATUS.CONNECTED);
        } else {
          setBackendStatus(BACKEND_STATUS.DISCONNECTED);
        }
      } catch (error) {
        setBackendStatus(BACKEND_STATUS.DISCONNECTED);
      }
    };
    checkBackend();
    
    // Set up interval if enabled
    if (enableBackendInterval) {
      const interval = setInterval(checkBackend, 10000);
      return () => clearInterval(interval);
    }
  }, [domainGraph, enableBackendInterval]);

  // Initialize default panes (only when processor/conversationGraph first become available)
  const panesInitialized = useRef(false);
  useEffect(() => {
    if (processor && conversationGraph && !panesInitialized.current) {
      panesInitialized.current = true;
      setPanes([
        {
          id: 'chat-1',
          type: 'chat',
          title: 'Chat',
          content: <ChatPane processor={processor} domainGraph={domainGraph} onUpdate={handleUpdate} />
        },
        {
          id: 'timeline-1',
          type: 'timeline',
          title: 'Timeline',
          content: <TimelinePane conversationGraph={conversationGraph} domainGraph={domainGraph} />
        },
        {
          id: 'graph-1',
          type: 'graph',
          title: '3D Graph',
          content: <GraphPane 
            conversationGraph={conversationGraph} 
            domainGraph={domainGraph}
            selectedNodeId={selectedNodeId}
            onNodeClick={setSelectedNodeId}
          />
        }
      ]);
    }
  }, [processor, conversationGraph, domainGraph, handleUpdate]);

  // Command palette keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'p') {
        e.preventDefault();
        setCommandPaletteOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Load conversations from backend
  const loadConversationsFromBackend = useCallback(async () => {
    if (backendStatus !== BACKEND_STATUS.CONNECTED) return;
    if (isLoadingRef.current) return; // Prevent multiple simultaneous requests

    isLoadingRef.current = true;
    setLoadingConversations(true);
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';
      const response = await fetch(`${backendUrl}/api/graph/conversations`);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      if (data.success && data.conversations) {
        setAvailableConversations(data.conversations);
        hasLoadedConversations.current = true;
      }
    } catch (error) {
      logger.error('Error loading conversations:', error);
      if (backendStatus === BACKEND_STATUS.CONNECTED && !hasLoadedConversations.current) {
        toast.error('Failed to load conversations from backend');
      }
    } finally {
      isLoadingRef.current = false;
      setLoadingConversations(false);
    }
  }, [backendStatus, toast]);

  // Auto-load conversations when backend connects (only once)
  useEffect(() => {
    if (backendStatus === BACKEND_STATUS.CONNECTED && !hasLoadedConversations.current && !isLoadingRef.current) {
      loadConversationsFromBackend();
    }
  }, [backendStatus, loadConversationsFromBackend]);

  // Load specific conversation
  const loadConversation = useCallback(async (conversationId: string) => {
    setLoadingConversation(true);
    setSelectedConversationId(conversationId);
    
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';
      const response = await fetch(`${backendUrl}/api/graph/conversation/${encodeURIComponent(conversationId)}`);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      // Handle both single conversation and array format
      let conversation = data;
      if (Array.isArray(data)) {
        conversation = data.find(c => c.conversationId === conversationId) || data[0];
        if (!conversation) {
          throw new Error('Conversation not found in array');
        }
      }
      
      if (conversation) {
        logger.debug('Loaded conversation:', {
          id: conversation.conversationId,
          utterances: conversation.utterances?.length || 0,
          markers: conversation.markers?.length || 0,
          markerIds: conversation.markers?.map(m => m.domainNodeId) || []
        });
        
        const newProcessor = new ConversationProcessor(
          conversation.conversationId,
          domainGraph,
          conversation.userId || 'unknown'
        );
        (newProcessor as any).conversationGraph = conversation;
        setProcessor(newProcessor);
        setConversationGraph(conversation);
        processorRef.current = newProcessor;
        conversationGraphRef.current = conversation;
        toast.success(`Loaded: ${conversation.metadata?.title || conversationId} (${conversation.markers?.length || 0} markers)`);
      }
    } catch (error) {
      logger.error('Error loading conversation:', error);
      toast.error('Failed to load conversation');
    } finally {
      setLoadingConversation(false);
    }
  }, [domainGraph, toast]);

  // Process conversation
  const handleProcessConversation = useCallback(async (conversationId: string, forceReprocess: boolean = false) => {
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';
      const domainIdForProcessing = processingDomainId || domainId;
      const response = await fetch(`${backendUrl}/api/graph/conversation/${encodeURIComponent(conversationId)}/process`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          forceReprocess,
          domainId: domainIdForProcessing
        })
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(error.error || `HTTP ${response.status}`);
      }

      const data = await response.json();
      const markersCount = data.markersCount || data.totalMarkers || 0;
      toast.success(data.message || `Processed conversation: ${markersCount} markers extracted`);
      
      await loadConversationsFromBackend();
    } catch (error) {
      logger.error('Error processing conversation:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to process conversation');
      throw error;
    }
  }, [toast, loadConversationsFromBackend, domainId, processingDomainId]);

  // New conversation
  const handleNewConversation = useCallback(() => {
    const newProcessor = new ConversationProcessor(
      `conv_${Date.now()}`,
      domainGraph
    );
    setProcessor(newProcessor);
    setConversationGraph(newProcessor.getConversationGraph());
    processorRef.current = newProcessor;
    conversationGraphRef.current = newProcessor.getConversationGraph();
    setSelectedConversationId(null);
    toast.success('New conversation created');
  }, [domainGraph, toast]);

  // Import conversation
  const handleImportConversation = useCallback(() => {
    triggerImport(
      (conversation) => {
        const newProcessor = new ConversationProcessor(
          conversation.conversationId,
          domainGraph,
          conversation.userId
        );
        (newProcessor as any).conversationGraph = conversation;
        setProcessor(newProcessor);
        setConversationGraph(conversation);
        toast.success('Conversation imported');
      },
      (error) => {
        toast.error(error.message);
      }
    );
  }, [domainGraph, toast]);

  // Open pane
  const handleOpenPane = useCallback((type: PaneType) => {
    const paneId = `${type}-${Date.now()}`;
    let content: React.ReactNode;

    switch (type) {
      case 'chat':
        if (!processor || !conversationGraph) return;
        content = <ChatPane processor={processor} domainGraph={domainGraph} onUpdate={handleUpdate} />;
        break;
      case 'timeline':
        if (!conversationGraph) return;
        content = <TimelinePane conversationGraph={conversationGraph} domainGraph={domainGraph} />;
        break;
      case 'graph':
        if (!conversationGraph) return;
        content = <GraphPane 
          conversationGraph={conversationGraph} 
          domainGraph={domainGraph}
          selectedNodeId={selectedNodeId}
          onNodeClick={setSelectedNodeId}
        />;
        break;
      case 'dataset':
        content = <DatasetViewerPane domainGraph={domainGraph} />;
        break;
      case 'emergent-roles':
        content = <EmergentRoleDiscovery 
          domainGraph={domainGraph}
          availableConversationIds={availableConversations.map(c => c.conversationId)}
        />;
        break;
      case 'role-matrix':
        content = <RoleMatrixPane 
          selectedRoleId={selectedNodeId}
          onRoleSelect={(role) => {
            // Find the corresponding node in domainGraph if it exists
            const matchingNode = domainGraph.nodes.find(n => 
              n.label?.toLowerCase() === role.label.toLowerCase() ||
              n.id === role.roleId
            );
            if (matchingNode) {
              setSelectedNodeId(matchingNode.id);
            }
          }}
        />;
        break;
      case 'role-emergence':
        content = <RoleEmergencePane 
          selectedRoleId={selectedNodeId}
          onRoleSelect={(role) => {
            // Find the corresponding node in domainGraph if it exists
            const matchingNode = domainGraph.nodes.find(n => 
              n.label?.toLowerCase() === role.label.toLowerCase() ||
              n.id === role.roleId
            );
            if (matchingNode) {
              setSelectedNodeId(matchingNode.id);
            }
            logger.debug('Role selected:', role);
          }}
        />;
        break;
      default:
        return;
    }

    const paneTitles: Record<PaneType, string> = {
      'chat': 'Chat',
      'timeline': 'Timeline',
      'graph': '3D Graph',
      'annotation': 'Annotations',
      'stats': 'Statistics',
      'raw': 'Raw Data',
      'dataset': 'Dataset Viewer',
      'emergent-roles': 'Emergent Roles',
      'role-matrix': 'Role Matrix (5×5)',
      'role-emergence': 'Role Emergence'
    };

    setPanes(prev => [...prev, {
      id: paneId,
      type,
      title: paneTitles[type] || type.charAt(0).toUpperCase() + type.slice(1),
      content
    }]);
    setCommandPaletteOpen(false);
  }, [conversationGraph, domainGraph, processor, handleUpdate, availableConversations, selectedNodeId]);

  // Close pane
  const handleClosePane = useCallback((paneId: string) => {
    setPanes(prev => prev.filter(p => p.id !== paneId));
  }, []);

  // Build commands
  const commands: Command[] = [
    {
      id: 'new-conversation',
      label: 'New Conversation',
      category: 'Conversation',
      icon: '📝',
      action: handleNewConversation
    },
    {
      id: 'import-conversation',
      label: 'Import Conversation',
      category: 'Conversation',
      icon: '📤',
      action: handleImportConversation
    },
    {
      id: 'export-conversation',
      label: 'Export Conversation',
      category: 'Conversation',
      icon: '📥',
      action: () => {
        if (conversationGraph) {
          exportConversation(conversationGraph);
          toast.success('Conversation exported');
        }
        setCommandPaletteOpen(false);
      }
    },
    {
      id: 'open-chat',
      label: 'Open Chat Pane',
      category: 'View',
      icon: '💬',
      action: () => handleOpenPane('chat')
    },
    {
      id: 'open-timeline',
      label: 'Open Timeline Pane',
      category: 'View',
      icon: '📊',
      action: () => handleOpenPane('timeline')
    },
    {
      id: 'open-graph',
      label: 'Open 3D Graph Pane',
      category: 'View',
      icon: '🕸️',
      action: () => handleOpenPane('graph')
    },
    {
      id: 'open-role-matrix',
      label: 'Open Role Matrix (5×5 Grid)',
      category: 'View',
      icon: '⚡',
      action: () => handleOpenPane('role-matrix')
    },
    {
      id: 'open-role-emergence',
      label: 'Open Role Emergence Visualization',
      category: 'Analysis',
      icon: '🌊',
      action: () => handleOpenPane('role-emergence')
    },
    {
      id: 'open-emergent-roles',
      label: 'Open Emergent Role Discovery',
      category: 'Analysis',
      icon: '🔍',
      action: () => handleOpenPane('emergent-roles')
    },
    {
      id: 'open-dataset',
      label: 'Open Dataset Viewer',
      category: 'View',
      icon: '📊',
      action: () => handleOpenPane('dataset')
    },
    {
      id: 'load-conversations',
      label: 'Load Conversations from Backend',
      category: 'Data',
      icon: '🔄',
      action: () => {
        loadConversationsFromBackend();
        setCommandPaletteOpen(false);
      }
    }
  ];

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--color-background)',
      overflow: 'hidden'
    }}>
      <TopBar 
        title={`${domainConfig.icon} ${domainConfig.name}`}
        subtitle={domainConfig.description}
        onCommandPaletteOpen={() => setCommandPaletteOpen(true)}
        backendStatus={backendStatus}
      />

      <div style={{
        flex: 1,
        display: 'flex',
        overflow: 'hidden'
      }}>
        <LeftSidebar
          width={leftSidebarCollapsed ? SIDEBAR_WIDTHS.LEFT.COLLAPSED : leftSidebarWidth}
          onResize={(delta) => {
            setLeftSidebarWidth(prev => {
              const newWidth = prev + delta;
              return Math.max(SIDEBAR_WIDTHS.LEFT.MIN, Math.min(SIDEBAR_WIDTHS.LEFT.MAX, newWidth));
            });
          }}
          collapsed={leftSidebarCollapsed}
          onToggleCollapse={() => setLeftSidebarCollapsed(!leftSidebarCollapsed)}
          conversations={availableConversations}
          selectedConversationId={selectedConversationId}
          onSelectConversation={loadConversation}
          onNewConversation={handleNewConversation}
          onImportConversation={handleImportConversation}
          onLoadFromBackend={loadConversationsFromBackend}
          loading={loadingConversations || loadingConversation}
          onProcessConversation={handleProcessConversation}
          domainGraph={domainGraph}
        />

        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}>
          <Workspace
            panes={panes}
            onPaneClose={handleClosePane}
          />
        </div>

        <RightSidebar
          width={rightSidebarCollapsed ? SIDEBAR_WIDTHS.RIGHT.COLLAPSED : rightSidebarWidth}
          onResize={(delta) => {
            setRightSidebarWidth(prev => {
              const newWidth = prev + delta;
              return Math.max(SIDEBAR_WIDTHS.RIGHT.MIN, Math.min(SIDEBAR_WIDTHS.RIGHT.MAX, newWidth));
            });
          }}
          collapsed={rightSidebarCollapsed}
          onToggleCollapse={() => setRightSidebarCollapsed(!rightSidebarCollapsed)}
          conversationGraph={conversationGraph}
          domainGraph={domainGraph}
          selectedNodeId={selectedNodeId}
          selectedUtteranceId={selectedUtteranceId}
          onSelectUtterance={setSelectedUtteranceId}
          onSelectLayer={(layerId) => {
            setSelectedLayerId(layerId);
            setLayerModalOpen(true);
          }}
        />
      </div>

      <CommandPalette
        open={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        commands={commands}
      />

      {layerModalOpen && selectedLayerId && conversationGraph && (() => {
        const layers = createLayerSelections(domainGraph, conversationGraph);
        const selectedLayer = layers.find(l => l.id === selectedLayerId);
        return selectedLayer ? (
          <LayerDetailModal
            layer={selectedLayer}
            domainGraph={domainGraph}
            conversationGraph={conversationGraph}
            onClose={() => {
              setLayerModalOpen(false);
              setSelectedLayerId(null);
            }}
            onSelectNode={(nodeId) => {
              setSelectedNodeId(nodeId);
              setLayerModalOpen(false);
            }}
          />
        ) : null;
      })()}

      <ToastContainer toasts={toast.toasts} onDismiss={toast.dismissToast} />
    </div>
  );
}

