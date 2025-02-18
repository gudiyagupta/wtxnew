'use-client';
// third party
import Cookies from 'js-cookie';
import io, { Socket } from 'socket.io-client';
// custom
import { generateIV } from './socketFunctions';
import { PAYX_SOCKET_URL, SOCKET_URL } from '../constants/env';

// Main Dev URl
const baseURL = SOCKET_URL as string;
// payx socket URL
const payxSocketURL = PAYX_SOCKET_URL as string;

let socket: Socket | undefined = undefined;

const initiateSocket = (type: string, callback: any) => {
  const token = localStorage.getItem('accessToken') as string;
  const payxRefreshToken = Cookies.get('payxRefreshToken') as string;

  let socketURL: string = ''
  let socketHeaders: { [key: string]: string } = {}
  
  if (type === 'payx') {
    const iv:any = generateIV()
    Cookies.set('iv', iv)
    socketURL = payxSocketURL
    socketHeaders = {
      token: payxRefreshToken!,
      iv: iv
    }
  }else {
    socketURL = baseURL
    socketHeaders = {
      token: token!,
    }
  }

  console.log("socketURL", socketURL)
  console.log("socketHeaders", socketHeaders)

  socket = io(`${socketURL}/`, {
    extraHeaders: socketHeaders,
    rejectUnauthorized: false,
  }).on('connect', () => {
    callback();
  });
};
const SOCKET_EVENTS = {
  SUCCESSFULLY_SUBSCRIBE: 'successfullySubscribe', //emit
  SUCCESSFULLY_SUBSCRIBE_TO_SUMMARIZE: 'successfullySubscribeToSummarize', //emit
  SUCCESSFULLY_SUBSCIBE_TO_LOCATION_UPDATE:
    'successfullySubscribeToLocationUpdate', //emit
  UPDATED_LOCATION: 'UpdatedLocations',
  LIVE_TRACKER_DATA: 'liveTrackerData',
  LAST_UPDATED_CALLED: 'lastUpdateCalled',
  RECORDED_UPDATED: 'RecordUpdated',
  ERROR: 'Error',
  ORDER_CREATE: 'orderCreate',
  PAYX_ERROR: 'error',
  PAYX_STATUS:"orderStatusUpdated",
};

export { SOCKET_EVENTS, socket, initiateSocket };
