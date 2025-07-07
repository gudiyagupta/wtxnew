import mixpanel from 'mixpanel-browser';
// Initilization
// Track event
export function trackMixpanelEvent(eventName: string, properties = {}) {
  try {
    if (eventName && mixpanel?.track) {
      mixpanel.track(eventName, properties);
    }
  } catch (error) {
    // Silently ignore any error from mixpanel
  }
}

// Identity
export function MixpanelUserIdentity(identity: string) {
  try {
    if (identity) {
      mixpanel.identify(identity);
    }
  } catch (error) {
    // Silently ignore any error from mixpanel
  }
}
export function MixpanelUserReset() {
  try {
    mixpanel.reset();
  } catch (error) {
    // Silently ignore any error from mixpanel
  }
}
export function MixPanelRegister(properties = {}) {
  try {
    mixpanel.register(properties);
  } catch (error) {
    // Silently ignore any error from mixpanel
  }
}
