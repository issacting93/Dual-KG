/**
 * Role Matrix Pane Component
 * Displays the 5x5 role matrix grid visualization
 */

import { RoleMatrixGrid } from '../components/visualization/RoleMatrixGrid';
import type { MatrixRole } from '../types/roleMatrix';

interface RoleMatrixPaneProps {
  selectedRoleId?: string | null;
  onRoleSelect?: (role: MatrixRole) => void;
}

export function RoleMatrixPane({
  selectedRoleId,
  onRoleSelect
}: RoleMatrixPaneProps) {
  return (
    <div style={{ width: '100%', height: '100%' }}>
      <RoleMatrixGrid
        selectedRoleId={selectedRoleId}
        onRoleSelect={onRoleSelect}
      />
    </div>
  );
}

