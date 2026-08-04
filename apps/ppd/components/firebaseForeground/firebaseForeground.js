'use client';
import { getMessaging, onMessage } from 'firebase/messaging';
import { useEffect } from 'react';
import useFcmToken from 'apps/ppd/hooks/useFcmToken';
import { firebaseApp } from 'apps/ppd/firebase';

export default function FcmTokenComp() {
  const { fcmToken, notificationPermissionStatus } = useFcmToken();
  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      if (notificationPermissionStatus === 'granted') {
        console.log(
          '[CHECK] [PPD-FCM-FOREGROUND] permission granted - subscribing to foreground messages'
        );
        const messaging = getMessaging(firebaseApp);
        const unsubscribe = onMessage(messaging, (payload) => {
          console.log(
            '[CHECK] [PPD-FCM-FOREGROUND] foreground push received',
            payload
          );
          console.log('Foreground push notification received:', payload);
        });
        return () => {
          unsubscribe(); // Unsubscribe from the onMessage event on cleanup
        };
      }
    }
  }, [notificationPermissionStatus]);

  return null; // This component is primarily for handling foreground notifications
}
