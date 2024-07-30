'use client'
import { getMessaging, onMessage } from 'firebase/messaging';
import { useEffect } from 'react';
// import useFcmToken from 'apps/ppd/hooks/useFcmToken';
import firebaseApp from '../../firebase';
import useFcmToken from 'apps/seller/hooks/useFcmToken';

export default function FcmTokenComp() {
  const { fcmToken, notificationPermissionStatus } = useFcmToken();
console.log("Token",fcmToken);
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