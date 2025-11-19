/**
 * Dataset Viewer Pane Component
 * View conversations from dataset and their domain node mappings
 */

import { DatasetConversationViewer } from '../components/DatasetConversationViewer';
import type { DomainGraph } from '../types/domainGraph';

interface DatasetViewerPaneProps {
  domainGraph: DomainGraph;
  onSelectNode?: (nodeId: string) => void;
}

export function DatasetViewerPane({ domainGraph, onSelectNode }: DatasetViewerPaneProps) {
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <DatasetConversationViewer 
        domainGraph={domainGraph} 
        onSelectNode={onSelectNode}
      />
    </div>
  );
}

