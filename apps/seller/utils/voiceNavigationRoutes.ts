/**
 * Voice Navigation Route Mapping System
 * Professional routing configuration for voice-controlled navigation
 */

export interface RouteConfig {
    path: string;
    requiresAuth?: boolean;
    params?: string[];
    description: string;
    category: 'common' | 'buyer' | 'rfq';
  }
  
  /**
   * Comprehensive route mapping for voice navigation
   * Organized by categories for better maintainability
   */
  export const VOICE_NAVIGATION_ROUTES: Record<string, RouteConfig> = {
    // ===== COMMON ROUTES =====
    home: {
      path: '/',
      requiresAuth: false,
      description: 'Home page',
      category: 'common'
    },
  
    rfq_dashboard: {
      path: '/app/rfq',
      requiresAuth: true,
      description: 'RFQ Dashboard - Main RFQ overview',
      category: 'common'
    },
  
    messages_view: {
      path: '/app/message',
      requiresAuth: true,
      description: 'Messages overview',
      category: 'common'
    },
  
    chat_view: {
      path: '/app/message',
      requiresAuth: true,
      description: 'Chat interface',
      category: 'common'
    },
  
    dashboard: {
      path: '/app/dashboard',
      requiresAuth: true,
      description: 'Main dashboard',
      category: 'common'
    },
  
    profile: {
      path: '/app/profile',
      requiresAuth: true,
      description: 'User profile settings',
      category: 'common'
    },
  
    message: {
      path: '/app/message',
      requiresAuth: true,
      description: 'Messages',
      category: 'common'
    },
  
    notification: {
      path: '/app/notification',
      requiresAuth: true,
      description: 'Notifications center',
      category: 'common'
    },
  
    ai_assistant: {
      path: '/ai-source',
      requiresAuth: false,
      description: 'AI Assistant',
      category: 'common'
    },
  
    orders: {
      path: '/app/orders',
      requiresAuth: true,
      description: 'Orders management',
      category: 'common'
    },
  
    disputes: {
      path: '/app/disputes',
      requiresAuth: true,
      description: 'Disputes management',
      category: 'common'
    },
  
    training_resource: {
      path: '/app/training',
      requiresAuth: true,
      description: 'Training resources',
      category: 'common'
    },
  
    transaction: {
      path: '/app/transactions',
      requiresAuth: true,
      description: 'Transaction history',
      category: 'common'
    },
  
    // ===== BUYER-SPECIFIC ROUTES =====
    browsing_history: {
      path: '/browsing-history',
      requiresAuth: true,
      description: 'Product browsing history',
      category: 'buyer'
    },
  
    new_arrivals: {
      path: '/new-arrivals',
      requiresAuth: false,
      description: 'New product arrivals',
      category: 'buyer'
    },
  
    top_ranking: {
      path: '/top-ranking',
      requiresAuth: false,
      description: 'Top ranking products',
      category: 'buyer'
    },
  
    search_product: {
      path: '/app/search-page',
      requiresAuth: false,
      description: 'Product search',
      category: 'buyer'
    },
  
    secondary_market: {
      path: '/secondary-market',
      requiresAuth: true,
      description: 'Secondary market',
      category: 'buyer'
    },
  
    // ===== BUYER RFQ ROUTES =====
    // All RFQ routes redirect to /app/rfq with appropriate tab indices
  
    // ===== BUYER RFQ ROUTES =====
    // All RFQ routes redirect to /app/rfq with tab indices managed by rfqTabMapping
  
    rfq_seller: {
      path: '/app/rfq',
      requiresAuth: true,
      description: 'Seller RFQs overview',
      category: 'rfq'
    },
  
    rfq_seller_raised: {
      path: '/app/rfq',
      requiresAuth: true,
      description: 'Raised seller RFQs',
      category: 'rfq'
    },
  
    rfq_seller_ongoing: {
      path: '/app/rfq',
      requiresAuth: true,
      description: 'Ongoing seller RFQs',
      category: 'rfq'
    },
  
    rfq_seller_accepted: {
      path: '/app/rfq',
      requiresAuth: true,
      description: 'Accepted seller RFQs',
      category: 'rfq'
    },
  
    rfq_seller_cancelled: {
      path: '/app/rfq',
      requiresAuth: true,
      description: 'Cancelled seller RFQs',
      category: 'rfq'
    },
  
    rfq_ppd: {
      path: '/app/rfq',
      requiresAuth: true,
      description: 'PPD RFQs overview',
      category: 'rfq'
    },
  
    rfq_ppd_raised: {
      path: '/app/rfq',
      requiresAuth: true,
      description: 'Raised PPD RFQs',
      category: 'rfq'
    },
  
    rfq_ppd_ongoing: {
      path: '/app/rfq',
      requiresAuth: true,
      description: 'Ongoing PPD RFQs',
      category: 'rfq'
    },
  
    rfq_ppd_accepted: {
      path: '/app/rfq',
      requiresAuth: true,
      description: 'Accepted PPD RFQs',
      category: 'rfq'
    },
  
    rfq_ppd_cancelled: {
      path: '/app/rfq',
      requiresAuth: true,
      description: 'Cancelled PPD RFQs',
      category: 'rfq'
    },
  
    rfq_gox: {
      path: '/app/rfq',
      requiresAuth: true,
      description: 'GOX RFQs overview',
      category: 'rfq'
    },
  
    rfq_gox_raised: {
      path: '/app/rfq',
      requiresAuth: true,
      description: 'Raised GOX RFQs',
      category: 'rfq'
    },
  
    rfq_gox_ongoing: {
      path: '/app/rfq',
      requiresAuth: true,
      description: 'Ongoing GOX RFQs',
      category: 'rfq'
    },
  
    rfq_gox_accepted: {
      path: '/app/rfq',
      requiresAuth: true,
      description: 'Accepted GOX RFQs',
      category: 'rfq'
    },
  
    rfq_gox_cancelled: {
      path: '/app/rfq',
      requiresAuth: true,
      description: 'Cancelled GOX RFQs',
      category: 'rfq'
    },
  
    raise_rfq_seller: {
      path: '/app/rfq/raise-open-rfq',
      requiresAuth: true,
      description: 'Create seller RFQ',
      category: 'rfq'
    },
  
    raise_rfq_ppd: {
      path: '/app/rfq/raise-rfq-ppd',
      requiresAuth: true,
      description: 'Create PPD RFQ',
      category: 'rfq'
    },
  
    raise_rfq_transx: {
      path: '/app/rfq/raise-rfq-transx',
      requiresAuth: true,
      description: 'Create TransX RFQ',
      category: 'rfq'
    },
  
    rfq_shipment_option: {
      path: '/app/rfq/shipment-option',
      requiresAuth: true,
      description: 'RFQ shipment options',
      category: 'rfq'
    }
  };
  
  /**
   * Route categories for organized navigation
   */
  export const ROUTE_CATEGORIES = {
    common: 'Common Navigation',
    buyer: 'Buyer Features',
    rfq: 'RFQ Management'
  } as const;
  
  /**
   * Get route configuration by key
   * @param routeKey - The route key from API response
   * @returns Route configuration or null if not found
   */
  export const getRouteConfig = (routeKey: string): RouteConfig | null => {
    return VOICE_NAVIGATION_ROUTES[routeKey] || null;
  };
  
  /**
   * Get all routes by category
   * @param category - Route category
   * @returns Array of route configurations
   */
  export const getRoutesByCategory = (category: RouteConfig['category']) => {
    return Object.entries(VOICE_NAVIGATION_ROUTES)
      .filter(([_, config]) => config.category === category)
      .map(([key, config]) => ({ key, ...config }));
  };
  
  /**
   * Check if route requires authentication
   * @param routeKey - The route key
   * @returns Boolean indicating if auth is required
   */
  export const routeRequiresAuth = (routeKey: string): boolean => {
    const config = getRouteConfig(routeKey);
    return config?.requiresAuth ?? true; // Default to requiring auth for security
  };
  
  /**
   * Get user-friendly description for route
   * @param routeKey - The route key
   * @returns Human-readable description
   */
  export const getRouteDescription = (routeKey: string): string => {
    const config = getRouteConfig(routeKey);
    return config?.description || `Navigate to ${routeKey.replace(/_/g, ' ')}`;
  };
  
  /**
   * Validate if route key exists
   * @param routeKey - The route key to validate
   * @returns Boolean indicating if route exists
   */
  export const isValidRoute = (routeKey: string): boolean => {
    return routeKey in VOICE_NAVIGATION_ROUTES;
  };
  
  /**
   * Get all available route keys
   * @returns Array of all route keys
   */
  export const getAllRouteKeys = (): string[] => {
    return Object.keys(VOICE_NAVIGATION_ROUTES);
  };
  
  /**
   * Search routes by description or key
   * @param searchTerm - Term to search for
   * @returns Array of matching routes
   */
  export const searchRoutes = (searchTerm: string) => {
    const term = searchTerm.toLowerCase();
    return Object.entries(VOICE_NAVIGATION_ROUTES)
      .filter(([key, config]) => 
        key.toLowerCase().includes(term) || 
        config.description.toLowerCase().includes(term)
      )
      .map(([key, config]) => ({ key, ...config }));
  };