/**
 * Obsidian-Inspired App Component
 * Multi-pane workspace with sidebars and command palette
 * 
 * Now uses BaseApp for shared logic
 */

import { BaseApp } from './components/BaseApp';

function AppObsidian() {
  return <BaseApp domainId="interaction" />;
}

export default AppObsidian;
