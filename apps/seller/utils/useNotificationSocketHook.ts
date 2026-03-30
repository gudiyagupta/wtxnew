import { useEffect, useState } from 'react';
import {
  NotificationSocket,
  notificationInitiateSocket,
} from './notificationSocket';

export const useNotificationSocketHook = () => {
  const [notificationSocket, setNotificationSocket] = useState(
    () => NotificationSocket
  );

  useEffect(() => {
    if (notificationSocket) return;

    const socket = notificationInitiateSocket((connectedSocket) => {
      console.log('Notification socket Connected', connectedSocket);
      setNotificationSocket(connectedSocket);
    });

    if (socket) {
      setNotificationSocket(socket);
    }
  }, [notificationSocket]);

  return notificationSocket;
};
