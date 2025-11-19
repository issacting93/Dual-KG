/**
 * Main App Component with Routing
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppObsidian from './AppObsidian';
import SocialRolesApp from './pages/SocialRolesApp';
import { DomainSwitcher } from './components/layout/DomainSwitcher';

function App() {
  return (
    <BrowserRouter>
      <div style={{ width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column' }}>
        <DomainSwitcher />
        <Routes>
          <Route path="/" element={<AppObsidian />} />
          <Route path="/interaction" element={<AppObsidian />} />
          <Route path="/social-roles" element={<SocialRolesApp />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;

