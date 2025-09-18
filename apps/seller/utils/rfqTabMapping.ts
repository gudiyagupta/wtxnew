/**
 * RFQ Tab Mapping System
 * Maps voice navigation routes to specific RFQ tab configurations
 */

export interface RFQTabConfig {
    rfqMainTabIndex: number;
    rfqTabIndex: number;
    description: string;
    category: 'seller' | 'ppd' | 'gox' | 'general';
    status?: 'raised' | 'ongoing' | 'accepted' | 'cancelled';
  }
  
  /**
   * Comprehensive RFQ tab mapping for voice navigation
   * Each route maps to specific tab indices in the RFQ interface
   */
  export const RFQ_TAB_MAPPING: Record<string, RFQTabConfig> = {
    // Main RFQ Dashboard
    rfq_dashboard: {
      rfqMainTabIndex: 0,
      rfqTabIndex: 0,
      description: 'Main RFQ Dashboard',
      category: 'general'
    },
  
    // ===== SELLER RFQ ROUTES =====
    rfq_seller: {
      rfqMainTabIndex: 0,
      rfqTabIndex: 0,
      description: 'Seller RFQs - All',
      category: 'seller'
    },
  
    rfq_seller_raised: {
      rfqMainTabIndex: 0,
      rfqTabIndex: 0,
      description: 'Seller RFQs - Raised',
      category: 'seller',
      status: 'raised'
    },
  
    rfq_seller_ongoing: {
      rfqMainTabIndex: 0,
      rfqTabIndex: 1,
      description: 'Seller RFQs - Ongoing',
      category: 'seller',
      status: 'ongoing'
    },
  
    rfq_seller_accepted: {
      rfqMainTabIndex: 0,
      rfqTabIndex: 2,
      description: 'Seller RFQs - Accepted',
      category: 'seller',
      status: 'accepted'
    },
  
    rfq_seller_cancelled: {
      rfqMainTabIndex: 0,
      rfqTabIndex: 3,
      description: 'Seller RFQs - Cancelled',
      category: 'seller',
      status: 'cancelled'
    },
  
    // ===== PPD RFQ ROUTES =====
    rfq_ppd: {
      rfqMainTabIndex: 1,
      rfqTabIndex: 0,
      description: 'PPD RFQs - All',
      category: 'ppd'
    },
  
    rfq_ppd_raised: {
      rfqMainTabIndex: 1,
      rfqTabIndex: 0,
      description: 'PPD RFQs - Raised',
      category: 'ppd',
      status: 'raised'
    },
  
    rfq_ppd_ongoing: {
      rfqMainTabIndex: 1,
      rfqTabIndex: 1,
      description: 'PPD RFQs - Ongoing',
      category: 'ppd',
      status: 'ongoing'
    },
  
    rfq_ppd_accepted: {
      rfqMainTabIndex: 1,
      rfqTabIndex: 2,
      description: 'PPD RFQs - Accepted',
      category: 'ppd',
      status: 'accepted'
    },
  
    rfq_ppd_cancelled: {
      rfqMainTabIndex: 1,
      rfqTabIndex: 3,
      description: 'PPD RFQs - Cancelled',
      category: 'ppd',
      status: 'cancelled'
    },
  
    // ===== GOX RFQ ROUTES =====
    rfq_gox: {
      rfqMainTabIndex: 2,
      rfqTabIndex: 0,
      description: 'GOX RFQs - All',
      category: 'gox'
    },
  
    rfq_gox_raised: {
      rfqMainTabIndex: 2,
      rfqTabIndex: 0,
      description: 'GOX RFQs - Raised',
      category: 'gox',
      status: 'raised'
    },
  
    rfq_gox_ongoing: {
      rfqMainTabIndex: 2,
      rfqTabIndex: 1,
      description: 'GOX RFQs - Ongoing',
      category: 'gox',
      status: 'ongoing'
    },
  
    rfq_gox_accepted: {
      rfqMainTabIndex: 2,
      rfqTabIndex: 2,
      description: 'GOX RFQs - Accepted',
      category: 'gox',
      status: 'accepted'
    },
  
    rfq_gox_cancelled: {
      rfqMainTabIndex: 2,
      rfqTabIndex: 3,
      description: 'GOX RFQs - Cancelled',
      category: 'gox',
      status: 'cancelled'
    },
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
   * Set RFQ tab indices in localStorage
   * @param routeKey - Route key from voice command
   * @returns Boolean indicating if tab indices were set
   */
  export const setRFQTabIndices = (routeKey: string): boolean => {
    const config = getRFQTabConfig(routeKey);
  
    if (!config) {
      return false;
    }
  
    // Set both indices in localStorage
    localStorage.setItem('rfqMainTabIndex', config.rfqMainTabIndex.toString());
    localStorage.setItem('rfqTabIndex', config.rfqTabIndex.toString());
  
    console.log(`RFQ Tab Navigation: Set MainTab=${config.rfqMainTabIndex}, Tab=${config.rfqTabIndex} for ${routeKey}`);
  
    return true;
  };
  
  /**
   * Get current RFQ tab indices from localStorage
   * @returns Current tab indices
   */
  export const getCurrentRFQTabIndices = (): { mainTab: number; tab: number } => {
    const mainTab = parseInt(localStorage.getItem('rfqMainTabIndex') || '0', 10);
    const tab = parseInt(localStorage.getItem('rfqTabIndex') || '0', 10);
  
    return { mainTab, tab };
  };
  
  /**
   * Reset RFQ tab indices to default
   */
  export const resetRFQTabIndices = (): void => {
    localStorage.setItem('rfqMainTabIndex', '0');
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