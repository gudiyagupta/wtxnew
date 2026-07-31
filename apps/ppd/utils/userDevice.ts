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
  PPD_URL,
} from '../constants/env';

/**
 * CreateUserDevice registers the signed-in user's browser + web push token so the
 * backend can target notifications at this installation.
 *
 * It is a post-login, best-effort, non-blocking side effect: it runs after the
 * sign-in mutation succeeded and the tokens are stored, and its success or
 * failure never gates navigation.
 */

// Every log in this flow is prefixed '[CHECK]' so the whole
// login -> permission -> service worker -> FCM token -> CreateUserDevice chain can
// be filtered in the browser console with a single search for "[CHECK]".
const LOG = '[CHECK] [PPD-DEVICE]';

// Tokens are credentials - log only enough to tell "present/absent/changed" apart.
const preview = (value?: string | null) =>
  value ? `${value.slice(0, 12)}... (len ${value.length})` : 'EMPTY';

// A rejected CreateUserDevice arrives as an ApolloError whose useful parts sit on
// three different properties: the server's GraphQL errors, the HTTP layer (status
// code) and the raw response body. On an HTTP 400 the reason is in
// networkError.result, which `console.log(error)` alone does not show - so print
// all of them and keep the whole chain diagnosable from the console.
const describeApolloError = (error: any) => ({
  message: error?.message,
  graphQLErrors: (error?.graphQLErrors || []).map((graphQLError: any) => ({
    message: graphQLError?.message,
    path: graphQLError?.path,
    code: graphQLError?.extensions?.code,
    extensions: graphQLError?.extensions,
  })),
  networkError: error?.networkError
    ? {
        message: error?.networkError?.message,
        statusCode: error?.networkError?.statusCode,
        // server validation messages for a 4xx live here
        result: error?.networkError?.result,
        bodyText: error?.networkError?.bodyText,
      }
    : null,
  clientErrors: error?.clientErrors,
  protocolErrors: error?.protocolErrors,
});

// Client generated device id, formatted "PPD:<uuidv4>" - a fresh id per login,
// not a hardware id. DeleteUserDevice on logout deletes this same id.
const createDeviceId = () => {
  var dt = new Date().getTime();
  var uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(
    /[xy]/g,
    function (c) {
      var r = (dt + Math.random() * 16) % 16 | 0;
      dt = Math.floor(dt / 16);
      return (c == 'x' ? r : (r & 0x3) | 0x8).toString(16);
    }
  );
  return `PPD:${uuid}`;
};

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
    appUrl: PPD_URL,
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

  console.log(`${LOG} STEP 1/9 - registration started`, { force });

  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    console.log(
      `${LOG} STEP 1/9 - ABORT: no window or no serviceWorker support in this browser`
    );
    return result;
  }

  try {
    // Request notification permission
    console.log(`${LOG} STEP 2/9 - requesting notification permission`, {
      current: Notification.permission,
    });
    const permission = await Notification.requestPermission();
    result.permission = permission;
    console.log(`${LOG} STEP 3/9 - notification permission =`, permission);

    if (permission !== 'granted') {
      console.log(
        `${LOG} STEP 3/9 - ABORT: permission is "${permission}", so no FCM token can be issued and CreateUserDevice will NOT be called`
      );
      return result;
    }

    // Resolving the push token is the failure-prone half of this flow (service
    // worker registration, VAPID key, network). It gets its own try/catch so a
    // failure is logged but still falls through to CreateUserDevice below - a
    // throw here used to skip device registration entirely, leaving no trace of
    // the call in the network tab.
    let currentToken = '';
    try {
      const messaging = getMessaging(firebaseApp);

      console.log(
        `${LOG} STEP 4/9 - registering firebase messaging service worker`,
        { scope: MESSAGING_SW_SCOPE }
      );
      const serviceWorkerRegistration = await registerMessagingServiceWorker();
      console.log(`${LOG} STEP 5/9 - service worker registered`, {
        scope: serviceWorkerRegistration?.scope,
      });

      console.log(`${LOG} STEP 6/9 - calling firebase getToken()`, {
        vapidKeyPresent: Boolean(FIREBASR_VAPID_KEY),
      });
      currentToken = await getToken(messaging, {
        vapidKey: FIREBASR_VAPID_KEY, // Replace with your Firebase project's VAPID key
        serviceWorkerRegistration,
      });

      if (currentToken) {
        result.token = currentToken;
        console.log(
          `${LOG} STEP 7/9 - FCM token received:`,
          preview(currentToken)
        );
      } else {
        console.log(
          `${LOG} STEP 7/9 - getToken() returned no token; continuing to CreateUserDevice with token=null`
        );
        console.log(
          'No registration token available. Request permission to generate one.'
        );
      }
    } catch (error) {
      console.log(
        `${LOG} STEP 7/9 - getToken() failed; continuing to CreateUserDevice with token=null`,
        error
      );
      console.log('Error retrieving token:', error);
    }

    // CreateUserDevice is a post-login call: userId is the payload and the stored
    // accessToken is the Authorization header, so skip it entirely when the user
    // is not signed in instead of sending an empty userId.
    const userId = Cookies.get('userId');
    const accessToken = Cookies.get('accessToken');
    console.log(`${LOG} STEP 8/9 - auth data check`, {
      userId: userId || 'MISSING',
      accessToken: preview(accessToken),
      existingFcmTokenId: Cookies.get('FcmTokenId') || 'NONE',
    });
    if (!userId || !accessToken) {
      console.log(
        `${LOG} STEP 8/9 - ABORT: user is not signed in, CreateUserDevice will NOT be called`
      );
      console.log('Skipping CreateUserDevice: user is not signed in');
      return result;
    }

    // A device record already exists for this session and no auth event asked
    // for a new one.
    if (!force && Cookies.get('FcmTokenId')) {
      console.log(
        `${LOG} STEP 8/9 - SKIP: this session already registered a device (force=false), CreateUserDevice will NOT be called`
      );
      return result;
    }

    const id = createDeviceId();

    try {
      const input = {
        app: 'PPD',
        id: id,
        // nullable by contract - the record is still worth creating when the
        // push token could not be resolved
        token: currentToken || null,
        type: 'WEB',
        userId: userId,
      };
      console.log(`${LOG} STEP 9/9 - calling CreateUserDevice with payload`, {
        ...input,
        token: preview(input.token),
      });

      const { data } = await createPushNotification({
        variables: { input },
      });

      console.log(`${LOG} STEP 9/9 - CreateUserDevice response`, {
        success: data?.createUserDevice?.success,
        message: data?.createUserDevice?.message,
        data: data?.createUserDevice?.data,
      });

      // Store the device id only once the record actually exists - logout reads
      // it back to delete the record.
      if (data?.createUserDevice?.success) {
        Cookies.set('FcmTokenId', id, {
          expires: 1,
          secure: true,
        });
        console.log(
          `${LOG} DONE - device registered successfully, FcmTokenId=${id}`
        );
      } else {
        console.log(
          `${LOG} STEP 9/9 - CreateUserDevice returned success=false`,
          data?.createUserDevice?.message
        );
        console.log(
          'Create User Device Error:-',
          data?.createUserDevice?.message
        );
      }
    } catch (error) {
      // device registration is best effort - it must never block the user
      console.log(
        `${LOG} STEP 9/9 - CreateUserDevice failed`,
        describeApolloError(error)
      );
      console.log('Create User Device Error:-', error);
    }
  } catch (error) {
    console.log(`${LOG} registration failed`, error);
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
  if (pendingRegistration && !force) {
    console.log(
      `${LOG} reusing the registration already in flight (force=false)`
    );
    return pendingRegistration;
  }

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
  console.log(`${LOG} auth event - device registration requested`);

  if (typeof window === 'undefined' || typeof Notification === 'undefined') {
    console.log(
      `${LOG} auth event - ABORT: Notification API unavailable in this environment`
    );
    return;
  }

  // Permission has not been answered yet: the browser prompt would block the
  // redirect for as long as the user ignores it, so let it run detached.
  if (Notification.permission !== 'granted') {
    console.log(
      `${LOG} auth event - permission is "${Notification.permission}", running registration detached so the prompt cannot hold up the redirect`
    );
    registerUserDevice(createPushNotification, { force: true });
    return;
  }

  // Permission is already granted, so this is a non-interactive round trip.
  // Still capped, so a stalled service worker can never hold up the redirect.
  console.log(
    `${LOG} auth event - permission already granted, awaiting registration (2.5s cap)`
  );
  await Promise.race([
    registerUserDevice(createPushNotification, { force: true }),
    new Promise((resolve) => setTimeout(resolve, 2500)),
  ]);
  console.log(`${LOG} auth event - registration awaited, continuing redirect`);
};
