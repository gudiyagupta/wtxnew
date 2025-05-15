import mixpanel from "mixpanel-browser";
// Initilization
export function initMixpanel(token:any, options = {}) {
    if (!token) {
      console.warn("Mixpanel token is missing.");
      return;
    }
  
    mixpanel.init(token, {
      autocapture: true,
      debug: true,
      ...options,
    });
  }
// Track event
export function trackMixpanelEvent(eventName:string, properties = {}) {
  if (!eventName) return;
  mixpanel.track(eventName, properties);
}
// Identity
export function MixpanelUserIdentity(identity:string) {
    if (!identity) return;
    mixpanel.identify(identity);
  }
export function MixpanelUserReset() {
    mixpanel.reset();
  }
  export function MixPanelRegister( properties = {}) {
    mixpanel.register(
    properties);
  }