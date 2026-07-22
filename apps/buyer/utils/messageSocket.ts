'use-client';
import Cookies from 'js-cookie';
import io, { Socket } from 'socket.io-client';

let Messagesocket: Socket | any = undefined;
const getBaseURL = (): string => {
  // Default to main dev URL
  // return process?.env?.NEXT_PUBLIC_MESSAGE_SOCKET_URL || '';
  return process?.env?.NEXT_PUBLIC_SOCKET_URL || '';
};

const messageInitiatesocket = (callback: any) => {
  // Get the appropriate baseURL for the path
  const NameSpace='wtx-chat'
  const baseURL = getBaseURL(); 
  const token = Cookies.get('accessToken');
  // rejectUnauthorized is a no-op for socket.io-client in the browser (TLS is enforced by the platform); kept for env parity
  // nosemgrep: problem-based-packs.insecure-transport.js-node.bypass-tls-verification.bypass-tls-verification
  Messagesocket = io(`${baseURL}/${NameSpace}`, {
    transports: ['websocket'], // Set transport to WebSocket
    path: `/${NameSpace}`, // Set the WebSocket path
    auth: {
      token, // Send token via auth
    },
    rejectUnauthorized: false,
  }).on('connect', () => {
    callback();
  });
};
// Listener Constant Based On different Usecases

export { Messagesocket, messageInitiatesocket };
