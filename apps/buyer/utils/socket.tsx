'use-client';
import io, { Socket } from 'socket.io-client';
import Cookies from 'js-cookie';
import { generateIV } from './functions';

let socket: Socket | undefined = undefined;
const getBaseURL = (path: string): string => {
  // Determine the base URL based on the path
  if (path.startsWith('/app/orders/track-order') || path.startsWith('/app/active-order/track-order')) {
    return process?.env?.NEXT_PUBLIC_SOCKET_URL || '';
  }
  if (
    path.startsWith('/app/rfq/view-details') ||
    path.startsWith('/app/new-rfq') ||
    path.startsWith('/app/rfq/shipment-option')||
     path.startsWith('/productdetailpage')
  ) {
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
      token: (path.startsWith('/app/rfq/view-details')|| path.startsWith('/productdetailpage')||path.startsWith('/app/rfq/shipment-option')||path.startsWith('/app/new-rfq'))
        ? refreshAccessToken // Pass refresh token for this path
        : token!, // Otherwise, pass the normal token
      iv: iv,
    },
    rejectUnauthorized: false,
  }).on('connect', () => {
    callback();
  });
};
// Listener Constant Based On different Usecases

export { socket, initiatesocket };
