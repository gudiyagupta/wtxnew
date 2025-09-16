'use client';
import { useEffect, useState } from 'react';
import { getMessaging, getToken } from 'firebase/messaging';
import { useMutation } from '@apollo/client';
import { CREATE_PUSH_NOTIFICATION } from '../graphql/mutation/notifications';
import { FIREBASR_VAPID_KEY } from '../constants/env';
import { firebaseApp } from '../firebase';
import Cookies from 'js-cookie';

const useFcmToken = () => {
  const [token, setToken] = useState('');
  const [notificationPermissionStatus, setNotificationPermissionStatus] =
    useState('');
  const [createPushNotification] = useMutation(CREATE_PUSH_NOTIFICATION);

  const create_UUID = () => {
    var dt = new Date().getTime();
    var uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(
      /[xy]/g,
      function (c) {
        var r = (dt + Math.random() * 16) % 16 | 0;
        dt = Math.floor(dt / 16);
        return (c == 'x' ? r : (r & 0x3) | 0x8).toString(16);
      }
    );
    return `SELLER:${uuid}`;
  };

  useEffect(() => {
    const retrieveToken = async () => {
      const UUID = create_UUID()
      Cookies.set("FcmTokenId",UUID, {
        expires: 1,
        secure: true,
      })
      try {
        if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
          const messaging = getMessaging(firebaseApp);

          // Request notification permission
          const permission = await Notification.requestPermission();
          setNotificationPermissionStatus(permission);

          if (permission === 'granted') {
            const currentToken = await getToken(messaging, {
              vapidKey: FIREBASR_VAPID_KEY, // Replace with your Firebase project's VAPID key
            });
            const id = Cookies.get("FcmTokenId")
            const { data } = await createPushNotification({
              variables: {
                input: {
                  "userId": Cookies.get('userId'),
                  "type": 'WEB',
                  "token": currentToken,
                  "app": 'SELLER',
                  "id": id,
                }
              },
            });

            if (currentToken) {
              setToken(currentToken);
            } else {
              console.log(
                'No registration token available. Request permission to generate one.'
              );
            }
          }
        }
      } catch (error) {
        console.log('Error retrieving token:', error);
      }
    };

    retrieveToken();
  }, []);

  return { fcmToken: token, notificationPermissionStatus };
};

export default useFcmToken;
