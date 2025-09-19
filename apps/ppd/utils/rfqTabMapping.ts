/**
 * RFQ Tab Mapping System
 * Maps voice navigation routes to specific RFQ tab configurations
 */

export interface RFQTabConfig {
    rfqTabIndex: number;  // PPD panel uses rfqTabIndex
    description: string;
    category: 'ppd' | 'general';
    status?: 'open' | 'ongoing' | 'accepted' | 'rejected';
  }
  
  /**
   * Comprehensive RFQ tab mapping for voice navigation
   * Each route maps to specific tab indices in the RFQ interface
   */
  export const RFQ_TAB_MAPPING: Record<string, RFQTabConfig> = {
    // Main RFQ Dashboard
    rfq_dashboard: {
      rfqTabIndex: 0,
      description: 'Main RFQ Dashboard',
      category: 'general'
    },
  
    // ===== PPD RFQ ROUTES =====
    // PPD-specific RFQ tab mapping
    ppd_rfq_open: {
      rfqTabIndex: 0,
      description: 'Open PPD RFQs',
      category: 'ppd',
      status: 'open'
    },
  
    ppd_rfq_ongoing: {
      rfqTabIndex: 1,
      description: 'Ongoing PPD RFQs',
      category: 'ppd',
      status: 'ongoing'
    },
  
    ppd_rfq_accepted: {
      rfqTabIndex: 2,
      description: 'Accepted PPD RFQs',
      category: 'ppd',
      status: 'accepted'
    },
  
    ppd_rfq_rejected: {
      rfqTabIndex: 3,
      description: 'Rejected PPD RFQs',
      category: 'ppd',
      status: 'rejected'
    }
  };
  
  /**
   * Get RFQ tab configuration for a route
   * @param routeKey - Route key from voice command
   * @returns RFQ tab configuration or null
   */
  export const getRFQTabConfig = (routeKey: string): RFQTabConfig | null => {
    return RFQ_TAB_MAPPING[routeKey] || null;
  };
  
  /**
   * Set RFQ tab index in localStorage (PPD panel uses rfqTabIndex)
   * @param routeKey - Route key from voice command
   * @returns Boolean indicating if tab index was set
   */
  export const setRFQTabIndices = (routeKey: string): boolean => {
    const config = getRFQTabConfig(routeKey);
  
    if (!config) {
      return false;
    }
  
    // Set rfqTabIndex in localStorage for PPD panel
    localStorage.setItem('rfqTabIndex', config.rfqTabIndex.toString());
  
    console.log(`PPD RFQ Tab Navigation: Set rfqTabIndex=${config.rfqTabIndex} for ${routeKey} (${config.description})`);
  
    return true;
  };
  
  /**
   * Get current RFQ tab index from localStorage
   * @returns Current tab index
   */
  export const getCurrentRFQTabIndices = (): { rfqTabIndex: number } => {
    const rfqTabIndex = parseInt(localStorage.getItem('rfqTabIndex') || '0', 10);
  
    return { rfqTabIndex };
  };
  
  /**
   * Reset RFQ tab index to default
   */
  export const resetRFQTabIndices = (): void => {
    localStorage.setItem('rfqTabIndex', '0');
  };
  
  /**
   * Get all RFQ routes by category
   * @param category - RFQ category
   * @returns Array of routes for the category
   */
  export const getRFQRoutesByCategory = (category: RFQTabConfig['category']) => {
    return Object.entries(RFQ_TAB_MAPPING)
      .filter(([_, config]) => config.category === category)
      .map(([key, config]) => ({ key, ...config }));
  };
  
  /**
   * Get user-friendly description for RFQ navigation
   * @param routeKey - Route key
   * @returns Description with tab information
   */
  export const getRFQNavigationDescription = (routeKey: string): string => {
    const config = getRFQTabConfig(routeKey);
    if (!config) {
      return `Navigate to ${routeKey.replace(/_/g, ' ')}`;
    }
  
    return config.description;
  };