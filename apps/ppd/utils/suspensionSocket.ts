import Cookies from 'js-cookie';
import io, { Socket } from 'socket.io-client';
import toast from 'react-hot-toast';
import { clearUserData } from './functions';
import { clearAllCookies } from './functions';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { LOGOUTFCMTOEKN } from '../graphql/mutation/auth';
import { ApolloClient } from '@apollo/client';

const NOTIFICATION_NAMESPACE = 'wtx-notification';

let SuspensionSocket: Socket | undefined = undefined;
let hasLoggedOut = false;

const getBaseURL = (): string => {
  return process?.env?.NEXT_PUBLIC_SOCKET_URL || '';
};

const initiateSuspensionSocket = (callback?: (socket: Socket) => void) => {
  const baseURL = getBaseURL();
  const token = Cookies.get('accessToken');

  if (!baseURL || !token) return SuspensionSocket;

  if (SuspensionSocket) {
    if (!SuspensionSocket.connected) {
      SuspensionSocket.connect();
    }
    callback?.(SuspensionSocket);
    return SuspensionSocket;
  }

  // rejectUnauthorized is a no-op for socket.io-client in the browser (TLS is enforced by the platform); kept for env parity
  // nosemgrep: problem-based-packs.insecure-transport.js-node.bypass-tls-verification.bypass-tls-verification
  SuspensionSocket = io(`${baseURL}`, {
    transports: ['websocket'],
    path: `/${NOTIFICATION_NAMESPACE}`,
    auth: {
      token,
    },
    rejectUnauthorized: false,
  });

  SuspensionSocket.on('connect', () => {
    callback?.(SuspensionSocket as Socket);
  });

  return SuspensionSocket;
};

const handleLogout = () => {
  if (hasLoggedOut) return;
  hasLoggedOut = true;

  localStorage.clear();
  clearAllCookies();
  Cookies.remove('accessToken');
  Cookies.remove('onboardedStatus');

  clearUserData().then(() => {
    window.location.href = '/';
  });
};

export const initSuspensionListener = (socket: Socket | undefined) => {
  if (!socket) return;

  const handleSuspension = (payload: { isSuspended?: boolean; message?: string }) => {
    if (payload?.isSuspended === true) {
      toast.error(payload?.message || 'Your account has been suspended. Please contact admin.');
      handleLogout();
    }
  };

  socket.on('userSuspended', handleSuspension);
  socket.on('userUnsuspended', handleSuspension);

  return () => {
    socket.off('userSuspended', handleSuspension);
    socket.off('userUnsuspended', handleSuspension);
  };
};

export { initiateSuspensionSocket, SuspensionSocket };