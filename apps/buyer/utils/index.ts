/**
 * Voice Navigation Utilities
 * Professional routing system for voice-controlled navigation
 */

// Route configuration
export * from './voiceNavigationRoutes';

// Navigation handler
export * from './voiceNavigationHandler';

// Re-export commonly used functions for convenience
export {
  getRouteConfig,
  isValidRoute,
  getRouteDescription,
  VOICE_NAVIGATION_ROUTES
} from './voiceNavigationRoutes';

export {
  VoiceNavigationHandler,
  createVoiceNavigationHandler,
  navigateVoiceRoute,
  getNavigationActionDescription,
  validateNavigationRequest
} from './voiceNavigationHandler';
