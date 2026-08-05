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
        const messaging = getMessaging(firebaseApp);
        // subscribing keeps the SDK's foreground handler installed, which is what
        // stops a foreground push from falling through to the service worker
        const unsubscribe = onMessage(messaging, () => {
          // no foreground UI is rendered for a push today
        });
        return () => {
          unsubscribe(); // Unsubscribe from the onMessage event on cleanup
        };
      }
    }
  }, [notificationPermissionStatus]);

  return null; // This component is primarily for handling foreground notifications
}
