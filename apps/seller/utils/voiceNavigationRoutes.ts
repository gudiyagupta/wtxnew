/**
 * Voice Navigation Route Mapping System
 * Professional routing configuration for voice-controlled navigation
 */

export interface RouteConfig {
  path: string;
  requiresAuth?: boolean;
  params?: string[];
  description: string;
  category: 'common' | 'seller' | 'rfq';
}
  
  /**
   * Comprehensive route mapping for voice navigation
   * Organized by categories for better maintainability
   */
  const create_product="create-product"
  export const VOICE_NAVIGATION_ROUTES: Record<string, RouteConfig> = {
    // ===== COMMON ROUTES =====
    home: {
      path: '/',
      requiresAuth: false,
      description: 'Home page',
      category: 'common'
    },
  
    rfq_dashboard: {
      path: '/app/new-rfq',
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

  
    message: {
      path: '/app/message',
      requiresAuth: true,
      description: 'Messages',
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
  
    notification: {
      path: '/app/notifications',
      requiresAuth: true,
      description: 'Notifications center',
      category: 'common'
    },
    create_product: {
      path: 'app/product/create?mode=manual',
      requiresAuth: true,
      description: 'Product creation',
      category: 'common'
    },
  
    ai_assistant: {
      path: '/',
      requiresAuth: false,
      description: 'AI Assistant',
      category: 'common'
    },
  
    orders: {
      path: '/app/active-order',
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
  

  
    transaction: {
      path: '/app/transactions',
      requiresAuth: true,
      description: 'Transaction history',
      category: 'common'
    },
        training_resource: {
      path: '/app/training',
      requiresAuth: true,
      description: 'Training resources',
      category: 'common'
    },
  
  // ===== SELLER-SPECIFIC ROUTES =====
  payments: {
    path: '/app/payment',
    requiresAuth: true,
    description: 'Payment management',
    category: 'seller'
  },
  
  reviews: {
    path: '/app/review',
    requiresAuth: true,
    description: 'Customer reviews',
    category: 'seller'
  },
  
  rfq_open: {
    path: '/app/new-rfq',
    requiresAuth: true,
    description: 'Open RFQs',
    category: 'rfq'
  },
  
  rfq_rejected: {
    path: '/app/new-rfq',
    requiresAuth: true,
    description: 'Rejected RFQs',
    category: 'rfq'
  },
  rfq_invited: {
    path: '/app/new-rfq',
    requiresAuth: true,
    description: 'Invited RFQs',
    category: 'rfq'
  },
  
  rfq_on_going_discussion: {
    path: '/app/new-rfq',
    requiresAuth: true,
    description: 'On-Going Discussion RFQs',
    category: 'rfq'
  },
  
  rfq_accepted: {
    path: '/app/new-rfq',
    requiresAuth: true,
    description: 'Accepted RFQs',
    category: 'rfq'
  },
  
  };
  
/**
 * Route categories for organized navigation
 */
export const ROUTE_CATEGORIES = {
  common: 'Common Navigation',
  seller: 'Seller Features',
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