/**
 * Timeline Pane Component
 */

import { TimelineViz } from '../components/TimelineViz';
import type { ConversationGraph } from '../types/userGraph';
import type { DomainGraph } from '../types/domainGraph';

interface TimelinePaneProps {
  conversationGraph: ConversationGraph;
  domainGraph: DomainGraph;
}

export function TimelinePane({ conversationGraph, domainGraph }: TimelinePaneProps) {
  return (
    <div style={{ height: '100%' }}>
      <TimelineViz
        conversationGraph={conversationGraph}
        domainGraph={domainGraph}
      />
    </div>
  );
}

