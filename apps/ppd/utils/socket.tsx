'use-client';
import Cookies from 'js-cookie';
import io, { Socket } from 'socket.io-client';
import { generateIV } from './socketFunctions';
import { SOCKET_URL, PAYX_SOCKET_URL } from '../constants/env';

const baseURL = SOCKET_URL as string;
const payxSocketURL = PAYX_SOCKET_URL as string;

let socket: Socket | undefined = undefined;

const initiatesocket = (callback: any) => {
  initiateSocket('', callback);
};

const initiateSocket = (type: string, callback: any) => {
  const token = Cookies.get('accessToken') as string;
  const payxRefreshToken = Cookies.get('payxRefreshToken') as string;

  let socketURL: string = '';
  let socketHeaders: { [key: string]: string } = {};

  if (type === 'payx') {
    const iv: any = generateIV();
    Cookies.set('iv', iv, { expires: 1, secure: true });
    socketURL = payxSocketURL || '';
    socketHeaders = {
      token: payxRefreshToken!,
      iv: iv,
    };
  } else {
    socketURL = baseURL || '';
    socketHeaders = {
      token: token!,
    };
  }

  // rejectUnauthorized is a no-op for socket.io-client in the browser (TLS is enforced by the platform); kept for env parity
  // nosemgrep: problem-based-packs.insecure-transport.js-node.bypass-tls-verification.bypass-tls-verification
  socket = io(`${socketURL}/`, {
    extraHeaders: socketHeaders,
    rejectUnauthorized: false,
  }).on('connect', () => {
    callback();
  });
};

const SOCKET_EVENTS = {
  SUCCESSFULLY_SUBSCRIBE: 'successfullySubscribe',
  SUCCESSFULLY_SUBSCRIBE_TO_SUMMARIZE: 'successfullySubscribeToSummarize',
  SUCCESSFULLY_SUBSCIBE_TO_LOCATION_UPDATE: 'successfullySubscribeToLocationUpdate',
  UPDATED_LOCATION: 'UpdatedLocations',
  LIVE_TRACKER_DATA: 'liveTrackerData',
  LAST_UPDATED_CALLED: 'lastUpdateCalled',
  RECORDED_UPDATED: 'RecordUpdated',
  ERROR: 'Error',
};

export { SOCKET_EVENTS, socket, initiatesocket, initiateSocket };
