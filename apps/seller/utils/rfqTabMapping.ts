/**
 * RFQ Tab Mapping System
 * Maps voice navigation routes to specific RFQ tab configurations
 */

export interface RFQTabConfig {
    rfqIndex: number;  // Seller panel only uses rfqIndex, not rfqMainTabIndex
    description: string;
    category: 'seller' | 'ppd' | 'gox' | 'general';
    status?: 'open' | 'invited' | 'ongoing' | 'accepted' | 'rejected';
  }
  
  /**
   * Comprehensive RFQ tab mapping for voice navigation
   * Each route maps to specific tab indices in the RFQ interface
   */
  export const RFQ_TAB_MAPPING: Record<string, RFQTabConfig> = {
    // Main RFQ Dashboard
    rfq_dashboard: {
      rfqIndex: 0,
      description: 'Main RFQ Dashboard',
      category: 'general'
    },
  
    // ===== SELLER RFQ ROUTES =====
    // Based on the image: Open RFQ, Invited RFQ, On-Going Discussion, Accepted, Rejected
    rfq_open: {
      rfqIndex: 0,
      description: 'Open RFQs',
      category: 'seller',
      status: 'open'
    },
  
    rfq_invited: {
      rfqIndex: 1,
      description: 'Invited RFQs',
      category: 'seller',
      status: 'invited'
    },
  
    rfq_on_going_discussion: {
      rfqIndex: 2,
      description: 'On-Going Discussion RFQs',
      category: 'seller',
      status: 'ongoing'
    },
  
    rfq_accepted: {
      rfqIndex: 3,
      description: 'Accepted RFQs',
      category: 'seller',
      status: 'accepted'
    },
  
    rfq_rejected: {
      rfqIndex: 4,
      description: 'Rejected RFQs',
      category: 'seller',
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
   * Set RFQ tab index in localStorage (Seller panel only uses rfqIndex)
   * @param routeKey - Route key from voice command
   * @returns Boolean indicating if tab index was set
   */
  export const setRFQTabIndices = (routeKey: string): boolean => {
    const config = getRFQTabConfig(routeKey);
  
    if (!config) {
      return false;
    }
  
    // Set rfqIndex in localStorage for seller panel
    localStorage.setItem('rfqIndex', config.rfqIndex.toString());
  
    console.log(`RFQ Tab Navigation: Set rfqIndex=${config.rfqIndex} for ${routeKey} (${config.description})`);
  
    return true;
  };
  
  /**
   * Get current RFQ tab index from localStorage
   * @returns Current tab index
   */
  export const getCurrentRFQTabIndices = (): { rfqIndex: number } => {
    const rfqIndex = parseInt(localStorage.getItem('rfqIndex') || '0', 10);
  
    return { rfqIndex };
  };
  
  /**
   * Reset RFQ tab index to default
   */
  export const resetRFQTabIndices = (): void => {
    localStorage.setItem('rfqIndex', '0');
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