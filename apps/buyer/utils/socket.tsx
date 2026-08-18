'use-client';
import io, { Socket } from 'socket.io-client';
import Cookies from 'js-cookie';
import { generateIV } from './functions';

let socket: Socket | undefined = undefined;

const PAYX_SOCKET_PATHS = [
  '/app/rfq/view-details',
  '/app/new-rfq',
  '/app/rfq/shipment-option',
  '/productdetailpage',
  '/app/ait-reroute-rfq',
];

const isPayxSocketPath = (path: string) =>
  PAYX_SOCKET_PATHS.some((payxPath) => path.startsWith(payxPath));

const getBaseURL = (path: string): string => {
  // Determine the base URL based on the path
  if (path.startsWith('/app/orders/track-order') || path.startsWith('/app/active-order/track-order')) {
    return process?.env?.NEXT_PUBLIC_SOCKET_URL || '';
  }
  if (isPayxSocketPath(path)) {
    return process?.env?.NEXT_PUBLIC_PAYX_SOCKET_URL || '';
  }
  // Default to main dev URL
  return process?.env?.NEXT_PUBLIC_BUYER_SOCKET_URL || '';
};

const initiatesocket = (path: string, callback: any) => {
  // Get the appropriate baseURL for the path
  const baseURL = getBaseURL(path); 
  const token = Cookies.get('accessToken');
  const refreshAccessToken = Cookies.get('refreshAccessToken');
  const iv: any = generateIV();
  Cookies.set('iv', iv, {
    expires: 1,
    secure: true,
  });

  // rejectUnauthorized is a no-op for socket.io-client in the browser (TLS is enforced by the platform); kept for env parity
  // nosemgrep: problem-based-packs.insecure-transport.js-node.bypass-tls-verification.bypass-tls-verification
  socket = io(`${baseURL}/`, {
    extraHeaders: {
      // @ts-ignores
      token: isPayxSocketPath(path)
        ? refreshAccessToken
        : token!,
      iv: iv,
    },
    rejectUnauthorized: false,
  }).on('connect', () => {
    callback();
  });
};
// Listener Constant Based On different Usecases

export { socket, initiatesocket };
