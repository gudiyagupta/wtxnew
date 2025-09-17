/**
 * Voice Navigation Handler
 * Professional navigation system for voice-controlled routing
 */

import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context';
import { 
  getRouteConfig, 
  routeRequiresAuth, 
  getRouteDescription,
  isValidRoute,
  VOICE_NAVIGATION_ROUTES 
} from './voiceNavigationRoutes';
import { setRFQTabIndices, getRFQTabConfig } from './rfqTabMapping';

export interface NavigationResult {
  success: boolean;
  message: string;
  route?: string;
  requiresAuth?: boolean;
  error?: string;
}


export interface NavigationOptions {
  router?: AppRouterInstance; // Made optional since we use window.location.href
  isAuthenticated?: boolean;
  onAuthRequired?: () => void;
  onNavigationStart?: (route: string) => void;
  onNavigationComplete?: (route: string) => void;
  onNavigationError?: (error: string) => void;
}

/**
 * Professional Voice Navigation Handler Class
 */
export class VoiceNavigationHandler {
  private router?: AppRouterInstance;
  private isAuthenticated: boolean;
  private callbacks: {
    onAuthRequired?: () => void;
    onNavigationStart?: (route: string) => void;
    onNavigationComplete?: (route: string) => void;
    onNavigationError?: (error: string) => void;
  };

  constructor(options: NavigationOptions) {
    this.router = options.router;
    this.isAuthenticated = options.isAuthenticated ?? false;
    this.callbacks = {
      onAuthRequired: options.onAuthRequired,
      onNavigationStart: options.onNavigationStart,
      onNavigationComplete: options.onNavigationComplete,
      onNavigationError: options.onNavigationError
    };
  }

  /**
   * Navigate to a route based on voice command response
   * @param routeKey - Route key from API response
   * @param searchTerm - Optional search term for search routes
   * @returns Navigation result
   */
  async navigateToRoute(routeKey: string, searchTerm?: string): Promise<NavigationResult> {
    try {
      // Validate route exists
      if (!isValidRoute(routeKey)) {
        const error = `Unknown route: ${routeKey}`;
        this.callbacks.onNavigationError?.(error);
        return {
          success: false,
          message: error,
          error
        };
      }

      const routeConfig = getRouteConfig(routeKey)!;
      
      // Check authentication requirements
      if (routeConfig.requiresAuth && !this.isAuthenticated) {
        const error = 'Authentication required for this route';
        this.callbacks.onAuthRequired?.();
        return {
          success: false,
          message: error,
          requiresAuth: true,
          error
        };
      }

       // Build the final route path
       let finalPath = routeConfig.path;
       
       // Handle search routes with search terms
       if (routeKey === 'search_product' && searchTerm) {
         finalPath = `/search-page/${encodeURIComponent(searchTerm)}`;
       } else if (routeKey === 'products' && searchTerm) {
         finalPath = `/search-page/${encodeURIComponent(searchTerm)}`;
       }

       // Handle RFQ tab indices for localStorage using professional mapping
       if (routeConfig.category === 'rfq') {
         const tabConfig = getRFQTabConfig(routeKey);
         if (tabConfig) {
           // Set RFQ tab indices using the professional mapping system
           const success = setRFQTabIndices(routeKey);
           if (success) {
             console.log(`Voice Navigation: Set RFQ tabs for ${routeKey} - ${tabConfig.description}`);
           }
         }
       }

       // Notify navigation start
       this.callbacks.onNavigationStart?.(finalPath);

       // Perform navigation using window.location.href for reliable page transitions
       window.location.href = finalPath;

       // Note: onNavigationComplete won't be called since page will reload
       // This is intentional for voice navigation to ensure clean state

      return {
        success: true,
        message: `Successfully navigated to ${getRouteDescription(routeKey)}`,
        route: finalPath
      };

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Navigation failed';
      this.callbacks.onNavigationError?.(errorMessage);
      
      return {
        success: false,
        message: errorMessage,
        error: errorMessage
      };
    }
  }

  /**
   * Handle search navigation with product name
   * @param searchTerm - Product or search term
   * @returns Navigation result
   */
  async navigateToSearch(searchTerm: string): Promise<NavigationResult> {
    if (!searchTerm?.trim()) {
      const error = 'Search term is required';
      return {
        success: false,
        message: error,
        error
      };
    }

    const encodedTerm = encodeURIComponent(searchTerm.trim());
    const searchPath = `/search-page/${encodedTerm}`;

    try {
      this.callbacks.onNavigationStart?.(searchPath);
      
      // Use window.location for search to ensure proper page load
      window.location.href = searchPath;

      this.callbacks.onNavigationComplete?.(searchPath);

      return {
        success: true,
        message: `Searching for "${searchTerm}"`,
        route: searchPath
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Search navigation failed';
      this.callbacks.onNavigationError?.(errorMessage);
      
      return {
        success: false,
        message: errorMessage,
        error: errorMessage
      };
    }
  }

  /**
   * Update authentication status
   * @param isAuthenticated - New authentication status
   */
  updateAuthStatus(isAuthenticated: boolean): void {
    this.isAuthenticated = isAuthenticated;
  }

  /**
   * Get route information without navigating
   * @param routeKey - Route key to get info for
   * @returns Route information
   */
  getRouteInfo(routeKey: string) {
    if (!isValidRoute(routeKey)) {
      return null;
    }

    const config = getRouteConfig(routeKey)!;
    return {
      key: routeKey,
      path: config.path,
      description: config.description,
      category: config.category,
      requiresAuth: config.requiresAuth,
      isAccessible: !config.requiresAuth || this.isAuthenticated
    };
  }

  /**
   * Get all accessible routes for current user
   * @returns Array of accessible routes
   */
  getAccessibleRoutes() {
    return Object.entries(VOICE_NAVIGATION_ROUTES)
      .filter(([_, config]) => !config.requiresAuth || this.isAuthenticated)
      .map(([key, config]) => ({
        key,
        path: config.path,
        description: config.description,
        category: config.category
      }));
  }
}

/**
 * Utility function to create navigation handler
 * @param options - Navigation options
 * @returns Navigation handler instance
 */
export const createVoiceNavigationHandler = (options: NavigationOptions): VoiceNavigationHandler => {
  return new VoiceNavigationHandler(options);
};

/**
 * Simple navigation function for direct use
 * @param routeKey - Route key from API
 * @param searchTerm - Optional search term
 * @param isAuthenticated - User authentication status
 * @param router - Optional Next.js router instance
 * @returns Navigation result
 */
export const navigateVoiceRoute = async (
  routeKey: string,
  searchTerm?: string,
  isAuthenticated: boolean = false,
  router?: AppRouterInstance
): Promise<NavigationResult> => {
  const handler = new VoiceNavigationHandler({
    router,
    isAuthenticated
  });

  return await handler.navigateToRoute(routeKey, searchTerm);
};

/**
 * Get user-friendly action description for voice feedback
 * @param routeKey - Route key
 * @param searchTerm - Optional search term
 * @returns Action description
 */
export const getNavigationActionDescription = (routeKey: string, searchTerm?: string): string => {
  if (!isValidRoute(routeKey)) {
    return `Navigate to ${routeKey.replace(/_/g, ' ')}`;
  }

  const description = getRouteDescription(routeKey);
  
  if (searchTerm && (routeKey === 'search_product' || routeKey === 'products')) {
    return `Searching for "${searchTerm}"`;
  }

  return `Opening ${description}`;
};

/**
 * Validate navigation request
 * @param routeKey - Route key to validate
 * @param isAuthenticated - User authentication status
 * @returns Validation result
 */
export const validateNavigationRequest = (
  routeKey: string, 
  isAuthenticated: boolean = false
): { valid: boolean; error?: string; requiresAuth?: boolean } => {
  if (!isValidRoute(routeKey)) {
    return {
      valid: false,
      error: `Unknown route: ${routeKey}`
    };
  }

  if (routeRequiresAuth(routeKey) && !isAuthenticated) {
    return {
      valid: false,
      error: 'Authentication required',
      requiresAuth: true
    };
  }

  return { valid: true };
};
