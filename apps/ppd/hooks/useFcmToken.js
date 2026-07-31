'use client';
import { useEffect, useRef, useState } from 'react';
import { useMutation } from '@apollo/client';
import { CREATE_PUSH_NOTIFICATION } from '../graphql/mutation/query';
import { registerUserDevice } from '../utils/userDevice';

const useFcmToken = () => {
  const [token, setToken] = useState('');
  const [notificationPermissionStatus, setNotificationPermissionStatus] =
    useState('');
  const [createPushNotification] = useMutation(CREATE_PUSH_NOTIFICATION);
  // React runs effects twice in dev (StrictMode), which would otherwise register
  // two device records for a single mount.
  const registeredRef = useRef(false);

  useEffect(() => {
    if (registeredRef.current) return;
    registeredRef.current = true;

    const retrieveToken = async () => {
      // Passive mount: the authentication screens already register the device for
      // the current session, so this only fills the gap when they could not.
      console.log(
        '[CHECK] [PPD-FCM-HOOK] useFcmToken mounted - starting passive device registration'
      );
      const { permission, token: currentToken } = await registerUserDevice(
        createPushNotification
      );
      console.log('[CHECK] [PPD-FCM-HOOK] passive registration finished', {
        permission,
        fcmToken: currentToken
          ? `${currentToken.slice(0, 12)}... (len ${currentToken.length})`
          : 'EMPTY',
      });
      setNotificationPermissionStatus(permission);
      if (currentToken) setToken(currentToken);
    };

    retrieveToken();
  }, []);

  return { fcmToken: token, notificationPermissionStatus };
};

export default useFcmToken;
