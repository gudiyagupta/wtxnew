importScripts(
  'https://www.gstatic.com/firebasejs/10.5.0/firebase-app-compat.js'
);
importScripts(
  'https://www.gstatic.com/firebasejs/10.5.0/firebase-messaging-compat.js'
);

// This file is served verbatim out of /public: it is never bundled, so it can
// neither `import` from ../constants nor read process.env. A top level `import`
// here is a SyntaxError in a classic service worker, which makes the whole
// registration fail and getToken() reject - so the page hands the (public)
// Firebase web config over on the registration URL instead. See
// registerMessagingServiceWorker() in apps/seller/hooks/useFcmToken.js.
const swParams = new URL(self.location.href).searchParams;

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: swParams.get('apiKey'),
    authDomain: swParams.get('authDomain'),
    projectId: swParams.get('projectId'),
    storageBucket: swParams.get('storageBucket'),
    messagingSenderId: swParams.get('messagingSenderId'),
    appId: swParams.get('appId'),
    measurementId: swParams.get('measurementId')
};

const SELLER_URL = swParams.get('appUrl') || self.location.origin;

firebase.initializeApp(firebaseConfig);

class CustomPushEvent extends Event {
  constructor(data) {
    super('push');

    Object.assign(this, data);
    this.custom = true;
  }
}

/*
 * Overrides push notification data, to avoid having 'notification' key and firebase blocking
 * the message handler from being called
 */
self.addEventListener('push', (e) => {
  // Skip if event is our own custom event
  if (e.custom) return;

  // Kep old event data to override
  const oldData = e.data;

  // Create a new event to dispatch, pull values from notification key and put it in data key,
  // and then remove notification key
  const newEvent = new CustomPushEvent({
    data: {
      ehheh: oldData.json(),
      json() {
        const newData = oldData.json();
        newData.data = {
          ...newData.data,
          ...newData.notification,
        };
        delete newData.notification;
        return newData;
      },
    },
    waitUntil: e.waitUntil.bind(e),
  });

  // Stop event propagation
  e.stopImmediatePropagation();

  // Dispatch the new wrapped event
  dispatchEvent(newEvent);
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const { title, body, image, icon, ...restPayload } = payload.data;
  const notificationOptions = {
    body,
    icon: image || '/icons/firebase-logo.png', // path to your "fallback" firebase notification logo
    data: restPayload,
  };
  return self.registration.showNotification(title, notificationOptions);
});

const getRedirectionRoute = (type = '', id = '') => {
  switch (type) {
    case 'RFQ':
      return '/app/rfq';
    case 'CHAT':
      return '/app/message';
    case 'QUOTE':
      return '/app/rfq';
    case 'PAYMENT':
      return '/app/payment';
    case 'ORDER':
      if (id) return `/app/order/${id}`;
      else return 'app/order';
    case 'PRODUCT':
      return '/app/product';
    default:
      return '/app/notifications';
  }
};

self.addEventListener('notificationclick', (event) => {
  // redirection route
  if (event?.notification?.data && event?.notification?.data?.type) {
    self.clients.openWindow(
      `${SELLER_URL}${getRedirectionRoute(
        event?.notification?.data?.type,
        event?.notification?.data?.typeId
      )}`
    );
  }

  // close notification after click
  event.notification.close();
});
