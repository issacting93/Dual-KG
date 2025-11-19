/**
 * Social Roles Analysis App
 * Specialized version for analyzing emergent social roles from chat
 * 
 * Now uses BaseApp for shared logic
 */

import { BaseApp } from '../components/BaseApp';

function SocialRolesApp() {
  return (
    <BaseApp 
      domainId="socialRoles" 
      processingDomainId="social-roles"
      enableBackendInterval={true}
    />
  );
}

export default SocialRolesApp;
