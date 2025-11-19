/**
 * Dataset Selector Component
 * Allows users to choose which dataset to browse/visualize
 */


export type DatasetType = 'counsel-chat' | 'sharegpt' | 'openassistant' | 'empathetic-dialogues';

export interface DatasetInfo {
  id: DatasetType;
  name: string;
  description: string;
  source: string;
  available: boolean;
}

const AVAILABLE_DATASETS: DatasetInfo[] = [
  {
    id: 'counsel-chat',
    name: 'Counsel Chat',
    description: 'Human-therapist conversations (2,780 conversations)',
    source: 'nbertagnolli/counsel-chat',
    available: true
  },
  {
    id: 'sharegpt',
    name: 'ShareGPT',
    description: 'Human-AI conversations (millions) - Real ChatGPT/Claude interactions',
    source: 'anon8231489123/ShareGPT_Vicuna_unfiltered',
    available: true
  },
  {
    id: 'openassistant',
    name: 'OpenAssistant',
    description: 'Human-AI assistant conversations (161K) - Structured format',
    source: 'OpenAssistant/oasst1',
    available: false // Not yet implemented
  },
  {
    id: 'empathetic-dialogues',
    name: 'Empathetic Dialogues',
    description: 'Emotional support conversations (24K) - Pre-labeled emotions',
    source: 'empathetic_dialogues',
    available: false // Not yet implemented
  }
];

interface DatasetSelectorProps {
  selectedDataset: DatasetType;
  onDatasetChange: (dataset: DatasetType) => void;
}

export function DatasetSelector({ selectedDataset, onDatasetChange }: DatasetSelectorProps) {
  return (
    <div style={{
      padding: 'var(--space-sm)',
      borderBottom: '1px solid var(--color-border)',
      background: 'var(--color-card)'
    }}>
      <label style={{
        display: 'block',
        fontSize: 'var(--text-xs)',
        fontWeight: 'var(--font-weight-medium)',
        color: 'var(--color-muted-foreground)',
        marginBottom: 'var(--space-xs)',
        textTransform: 'uppercase',
        letterSpacing: '0.5px'
      }}>
        Dataset Source
      </label>
      <select
        value={selectedDataset}
        onChange={(e) => onDatasetChange(e.target.value as DatasetType)}
        style={{
          width: '100%',
          padding: 'var(--space-xs) var(--space-sm)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-sm)',
          background: 'var(--color-input-background)',
          color: 'var(--color-foreground)',
          fontSize: 'var(--text-sm)',
          cursor: 'pointer'
        }}
      >
        {AVAILABLE_DATASETS.map(dataset => (
          <option 
            key={dataset.id} 
            value={dataset.id}
            disabled={!dataset.available}
          >
            {dataset.name} {!dataset.available && '(Coming Soon)'}
          </option>
        ))}
      </select>
      {AVAILABLE_DATASETS.find(d => d.id === selectedDataset) && (
        <div style={{
          marginTop: 'var(--space-xs)',
          fontSize: 'var(--text-xs)',
          color: 'var(--color-muted-foreground)',
          fontStyle: 'italic'
        }}>
          {AVAILABLE_DATASETS.find(d => d.id === selectedDataset)?.description}
        </div>
      )}
    </div>
  );
}

export { AVAILABLE_DATASETS };

