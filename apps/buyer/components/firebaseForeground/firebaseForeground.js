'use client'
import { firebaseApp } from 'apps/buyer/firebase';
import useFcmToken from 'apps/buyer/hooks/useFcmToken';
import { getMessaging, onMessage } from 'firebase/messaging';
import { useEffect } from 'react';

export default function FcmTokenComp() {
  const { fcmToken, notificationPermissionStatus } = useFcmToken();
console.log("Foreground Token",fcmToken);
  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      if (notificationPermissionStatus === 'granted') {
        const messaging = getMessaging(firebaseApp);
        const unsubscribe = onMessage(messaging, (payload) => console.log('Foreground push notification received:', payload));
        return () => {
          unsubscribe(); // Unsubscribe from the onMessage event on cleanup
        };
    }
    }
  }, [notificationPermissionStatus]);

  return null; // This component is primarily for handling foreground notifications
}