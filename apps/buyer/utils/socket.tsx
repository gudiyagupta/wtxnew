'use-client';
import io, { Socket } from 'socket.io-client';
import Cookies from 'js-cookie';
import { generateIV } from './functions';

let socket: Socket | undefined = undefined;
const getBaseURL = (path: string): string => {
  // Determine the base URL based on the path
  if (path.startsWith('/app/orders/track-order')) {
    return process?.env?.NEXT_PUBLIC_SOCKET_URL || '';
  }
  if (path.startsWith('/app/rfq/view-details')) {
    return process?.env?.NEXT_PUBLIC_PAYX_SOCKET_URL || '';
  }
  // Default to main dev URL
  return process?.env?.NEXT_PUBLIC_BUYER_SOCKET_URL || '';
};

const initiatesocket = (path: string, callback: any) => {
  // Get the appropriate baseURL for the path
  const baseURL = getBaseURL(path); 
  const token = localStorage.getItem('accessToken');
  // const refreshAccessToken = Cookies.get('refreshAccessToken');
  const refreshAccessToken="v3.public.eyJfaWQiOiI2N2EzMjllYzFhNGU5ZjQzNTJhZTkzMDEiLCJleHAiOiIyMDI1LTAzLTA3VDA2OjM0OjExLjgzMloiLCJpYXQiOiIyMDI1LTAyLTE0VDA2OjM0OjExLjgzMloifdX_yiG1QrF4DLAPcplP1EbGP0pwOuXpkwo08PJ3BT_hv1nD-8tMuosnuK0zgJsuR_MwAih7aNr2uHMN1Wl-t18PIc-LuDqp1VPdcxq_io98Ve0xDIdrEGTWRWMDg6Ji1Q"
  console.log("refreshAccessToken",refreshAccessToken)
  const iv:any = generateIV();
  console.log("iv",iv); 
  socket = io(`${baseURL}/`, {
    extraHeaders: {
      // @ts-ignores
    token: path.startsWith('/app/rfq/view-details')
    ? refreshAccessToken // Pass refresh token for this path
    : token!, // Otherwise, pass the normal token
    iv: "ee89e9144b4539893d6fa26de9157e76",
     },
    rejectUnauthorized: false,
  }).on('connect', () => {
    callback();
  });
};
// Listener Constant Based On different Usecases
const SOCKET_EVENTS = {
  SUCCESSFULLY_SUBSCRIBE: 'successfullySubscribe', 
  SUCCESSFULLY_SUBSCRIBE_TO_SUMMARIZE: 'successfullySubscribeToSummarize', 
  SUCCESSFULLY_SUBSCIBE_TO_LOCATION_UPDATE:
    'successfullySubscribeToLocationUpdate', 
  UPDATED_LOCATION: 'UpdatedLocations',
  LIVE_TRACKER_DATA: 'liveTrackerData',
  LAST_UPDATED_CALLED: 'lastUpdateCalled',
  RECORDED_UPDATED: 'RecordUpdated',
  CREATE_SECONDARY_ORDER_EVENT: 'newlyCreateSecondaryMarketplaceOrder',
  DELETE_SECONDARY_ORDER_EVENT: 'deleteSecondaryMarketplace',
  CONFIRM_SECONDARY_ORDER_EVENT: 'confirmSecondaryMarketplaceOrder',
  AUCTION_EVENT: 'auction',
  AUCTION_END_EVENT: 'auctionEnd',
  ORDER_CREATE: 'orderCreate',
  ERROR: 'Error',
};

export { SOCKET_EVENTS, socket, initiatesocket };
