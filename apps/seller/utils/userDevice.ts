'use client';
import { getMessaging, getToken } from 'firebase/messaging';
import Cookies from 'js-cookie';

import { firebaseApp } from '../firebase';
import {
  FIREBASE_API_KEY,
  FIREBASE_APP_ID,
  FIREBASE_AUTH_DOMAIN,
  FIREBASE_MEASURMENTID,
  FIREBASE_MESSAGING_SENDER_ID,
  FIREBASE_PROJECT_ID,
  FIREBASE_STORAGE_BUCKET,
  FIREBASR_VAPID_KEY,
  SELLER_URL,
} from '../constants/env';
import { getDeviceId, persistDeviceId } from './deviceId';

/**
 * CreateUserDevice registers the signed-in user's browser + web push token so the
 * backend can target notifications at this installation.
 *
 * It is a post-login, best-effort, non-blocking side effect: it runs after the
 * sign-in mutation succeeded and the tokens are stored, and its success or
 * failure never gates navigation.
 */

// The (device, token, user) combination already registered with the backend.
// pendingRegistration only de-dupes within a page load; this survives reloads, so
// returning to the app does not re-send CreateUserDevice for a device that is
// already registered exactly as-is. Auth events pass force and bypass it.
const REGISTERED_KEY = 'fcmRegistration';

interface RegisterResult {
  permission: string;
  token: string;
}

// Left to itself, getToken() registers the bare '/firebase-messaging-sw.js', which
// is a static asset and therefore has no access to the Firebase config. Register it
// here instead, with the (already client-side public) web config on the query
// string, and hand the registration to getToken() - the scope below is the same one
// the SDK uses by default, so nothing else changes.
const MESSAGING_SW_SCOPE = '/firebase-cloud-messaging-push-scope';

const registerMessagingServiceWorker = () => {
  const config: Record<string, string | undefined> = {
    apiKey: FIREBASE_API_KEY,
    authDomain: FIREBASE_AUTH_DOMAIN,
    projectId: FIREBASE_PROJECT_ID,
    storageBucket: FIREBASE_STORAGE_BUCKET,
    messagingSenderId: FIREBASE_MESSAGING_SENDER_ID,
    appId: FIREBASE_APP_ID,
    measurementId: FIREBASE_MEASURMENTID,
    appUrl: SELLER_URL,
  };

  // Skip unset values so the worker never reads back the string "undefined".
  const params = new URLSearchParams();
  Object.keys(config).forEach((key) => {
    if (config[key]) params.set(key, String(config[key]));
  });

  return navigator.serviceWorker.register(
    `/firebase-messaging-sw.js?${params.toString()}`,
    { scope: MESSAGING_SW_SCOPE }
  );
};

const runRegistration = async (
  createPushNotification: any,
  force: boolean
): Promise<RegisterResult> => {
  const result: RegisterResult = { permission: '', token: '' };

  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return result;
  }

  try {
    // Request notification permission
    const permission = await Notification.requestPermission();
    result.permission = permission;

    if (permission !== 'granted') return result;

    // Resolving the push token is the failure-prone half of this flow (service
    // worker registration, VAPID key, network). It gets its own try/catch so a
    // failure is logged but still falls through to CreateUserDevice below - a
    // throw here used to skip device registration entirely, leaving no trace of
    // the call in the network tab.
    let currentToken = '';
    try {
      const messaging = getMessaging(firebaseApp);

      const serviceWorkerRegistration = await registerMessagingServiceWorker();

      currentToken = await getToken(messaging, {
        vapidKey: FIREBASR_VAPID_KEY, // Replace with your Firebase project's VAPID key
        serviceWorkerRegistration,
      });

      if (currentToken) {
        result.token = currentToken;
      } else {
        console.log(
          'No registration token available. Request permission to generate one.'
        );
      }
    } catch (error) {
      console.log('Error retrieving token:', error);
    }

    // CreateUserDevice is a post-login call: userId is the payload and the stored
    // accessToken is the Authorization header, so skip it entirely when the user
    // is not signed in instead of sending an empty userId.
    const userId = Cookies.get('userId');
    const accessToken = Cookies.get('accessToken');
    if (!userId || !accessToken) {
      console.log('Skipping CreateUserDevice: user is not signed in');
      return result;
    }

    // token is String! on CreateUserDeviceInput, so a device without a resolved
    // push token cannot be registered: sending null is rejected by variable
    // coercion (BAD_USER_INPUT) before the mutation runs. The record would carry
    // no push target anyway, so skip the call instead of sending an invalid one.
    if (!currentToken) {
      console.log('Skipping CreateUserDevice: no push token available');
      return result;
    }

    // Stable per-browser id, reused on every later visit. DeleteUserDevice on
    // logout removes this id and the next sign-in registers it again, so a browser
    // holds one device record instead of one per login.
    const id = getDeviceId('SELLER');

    // Already registered with exactly this device, token and user, and no auth
    // event asked for a new record.
    const signature = `${id}|${currentToken}|${userId}`;
    if (!force && localStorage.getItem(REGISTERED_KEY) === signature) {
      return result;
    }

    try {
      const { data } = await createPushNotification({
        variables: {
          input: {
            app: 'SELLER',
            id: id,
            token: currentToken,
            type: 'WEB',
            userId: userId,
          },
        },
      });

      // Keep the id and what it registered only once the record actually
      // exists, so a failed call is retried on the next visit and logout never
      // reads back a cookie for a device the backend does not have.
      if (data?.createUserDevice?.success) {
        persistDeviceId(id);
        localStorage.setItem(REGISTERED_KEY, signature);
      } else {
        console.log(
          'Create User Device Error:-',
          data?.createUserDevice?.message
        );
      }
    } catch (error) {
      // device registration is best effort - it must never block the user
      console.log('Create User Device Error:-', error);
    }
  } catch (error) {
    console.log('Error retrieving token:', error);
  }

  return result;
};

let pendingRegistration: Promise<RegisterResult> | null = null;

/**
 * Requests notification permission, resolves the web push token and registers the
 * device. Returns the permission/token so callers that render notification UI can
 * keep their own state in sync. Never throws.
 *
 * @param force  auth events always register a new device record. Passive mounts
 *               pass `false` so they neither duplicate a record the login flow
 *               already created for this session, nor race one that is still
 *               resolving its push token.
 */
export const registerUserDevice = (
  createPushNotification: any,
  { force = false }: { force?: boolean } = {}
): Promise<RegisterResult> => {
  if (pendingRegistration && !force) return pendingRegistration;

  const registration = runRegistration(createPushNotification, force).then(
    (result) => {
      if (pendingRegistration === registration) pendingRegistration = null;
      return result;
    }
  );
  pendingRegistration = registration;

  return registration;
};

/**
 * Registers the device from an authentication event (sign in, social sign in, OTP
 * verification), to be called once tokens are stored and before navigating on.
 *
 * Mounting a component that registers from an effect is not enough here: every
 * auth screen redirects immediately afterwards, which tears down the effect (or
 * unloads the page) before the request is ever sent. Awaiting the call keeps the
 * request on the wire, while the guards below make sure the redirect is never
 * held back by it.
 */
export const registerUserDeviceOnAuth = async (createPushNotification: any) => {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') {
    return;
  }

  // Permission has not been answered yet: the browser prompt would block the
  // redirect for as long as the user ignores it, so let it run detached.
  if (Notification.permission !== 'granted') {
    registerUserDevice(createPushNotification, { force: true });
    return;
  }

  // Permission is already granted, so this is a non-interactive round trip.
  // Still capped, so a stalled service worker can never hold up the redirect.
  await Promise.race([
    registerUserDevice(createPushNotification, { force: true }),
    new Promise((resolve) => setTimeout(resolve, 2500)),
  ]);
};
