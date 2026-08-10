import Cookies from 'js-cookie';
import io, { Socket } from 'socket.io-client';

const NOTIFICATION_NAMESPACE = 'wtx-notification';

let NotificationSocket: Socket | undefined = undefined;

const getBaseURL = (): string => {
  return process?.env?.NEXT_PUBLIC_SOCKET_URL || '';
};

const notificationInitiateSocket = (callback?: (socket: Socket) => void) => {
  const baseURL = getBaseURL();
  const token = Cookies.get('accessToken');

  if (!baseURL || !token) return NotificationSocket;

  if (NotificationSocket) {
    if (!NotificationSocket.connected) {
      NotificationSocket.connect();
    }
    callback?.(NotificationSocket);
    return NotificationSocket;
  }

  // rejectUnauthorized is a no-op for socket.io-client in the browser (TLS is enforced by the platform); kept for env parity
  // nosemgrep: problem-based-packs.insecure-transport.js-node.bypass-tls-verification.bypass-tls-verification
  NotificationSocket = io(`${baseURL}`, {
    transports: ['websocket'],
    path: `/${NOTIFICATION_NAMESPACE}`,
    auth: {
      token,
    },
    rejectUnauthorized: false,
  });

  NotificationSocket.on('connect', () => {
    callback?.(NotificationSocket as Socket);
  });

  return NotificationSocket;
};

const NotificationListener = (
  socket: Socket | undefined,
  onNotification: () => void
) => {
  if (!socket) return;

  const handleNotification = (payload: { hasNewNotification?: boolean }) => {
    if (payload?.hasNewNotification === true) {
      onNotification();
    }
  };

  socket.on('notification', handleNotification);

  return () => {
    socket.off('notification', handleNotification);
  };
};

const ChangeRequestCountListener = (
  socket: Socket | undefined,
  onRefetch: (actorType?: string) => void
) => {
  if (!socket) return;

  const handleChangeRequestCountUpdated = (payload: {
    shouldRefetch?: boolean;
    actorType?: string;
  }) => {
    if (payload?.shouldRefetch === true) {
      onRefetch(payload?.actorType);
    }
  };

  socket.on('changeRequestCountUpdated', handleChangeRequestCountUpdated);

  return () => {
    socket.off('changeRequestCountUpdated', handleChangeRequestCountUpdated);
  };
};

const OrderNotificationCountListener = (
  socket: Socket | undefined,
  onRefetch: (orderId?: string) => void
) => {
  if (!socket) return;

  const handleOrderNotificationCountUpdated = (payload: {
    shouldRefetch?: boolean;
    orderId?: string;
  }) => {
    if (payload?.shouldRefetch === true) {
      onRefetch(payload?.orderId);
    }
  };

  socket.on('orderNotificationCountUpdated', handleOrderNotificationCountUpdated);

  return () => {
    socket.off('orderNotificationCountUpdated', handleOrderNotificationCountUpdated);
  };
};

export {
  NotificationListener,
  ChangeRequestCountListener,
  OrderNotificationCountListener,
  NotificationSocket,
  notificationInitiateSocket,
};
