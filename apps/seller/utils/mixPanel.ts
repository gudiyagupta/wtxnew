import mixpanel from 'mixpanel-browser';

// register
export function MixPanelRegister(properties = {}) {
  try {
    mixpanel.register(properties);
  } catch (error) {
    // Silently ignore any error from mixpanel
  }
}

// login ID
export function MixpanelUserIdentity(
  identity: string,
  name: string,
  email: string
) {
  try {
    if (identity) {
      mixpanel.identify(identity);
    }
    mixpanel.people.set({
      '$name': name,
      '$email': email
    });
  } catch (error) {
    // Silently ignore any error from mixpanel
  }
}

// logout
export function MixpanelUserReset() {
  try {
    mixpanel.reset();
  } catch (error) {
    // Silently ignore any error from mixpanel
  }
}


// track mixpanel events
export function trackMixpanelEvent(eventName: string, properties = {}) {
  try {
    if (eventName && mixpanel?.track) {
      mixpanel.track(eventName, properties);
    }
  } catch (error) {
    // Silently ignore any error from mixpanel
  }
}

