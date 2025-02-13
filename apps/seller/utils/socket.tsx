'use-client';
import Cookies from 'js-cookie';
import io, { Socket } from 'socket.io-client';
// MAin Dev URl
const baseURL = process?.env?.NEXT_PUBLIC_SOCKET_URL as string;
// payx socket url
const payxSocketURL = process?.env?.NEXT_PUBLIC_PAYX_SOCKET_URL as string;

let socket: Socket | undefined = undefined;
const initiatesocket = (path: string, type: string, callback: any) => {
  const token = localStorage.getItem('accessToken') as string;
  const payxRefreshToken = Cookies.get('payxRefreshToken') as string;

  let socketURL: string = ''
  let socketToken: string = ''

  if (type === 'payx') {
    socketURL = payxSocketURL
    socketToken = payxRefreshToken
  }else {
    socketURL = baseURL
    socketToken = token
  }

  console.log("socketURL", socketURL)
  console.log("socketToken", socketToken)

  socket = io(`${socketURL}/`, {
    extraHeaders: {
      token: socketToken!,
    },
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
};

export { SOCKET_EVENTS, socket, initiatesocket };
