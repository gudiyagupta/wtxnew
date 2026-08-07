import { ApolloClient } from '@apollo/client';
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';
import moment from 'moment';
import axios from 'axios';
import parse from 'html-react-parser';
import DOMPurify from 'dompurify';
// custom
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { LOGOUTFCMTOEKN } from '../graphql/mutation/auth';
import {
  ELASTIC_SEARCH_URL,
  ELASTIC_USER_NAME,
  ELASTIC_USER_PASSWORD,
} from '../constants/env';
import { DEVICE_ID_COOKIE } from './deviceId';

export const clearUserData = async () => {
  try {
    // Clear Realtime Database data
    await signOut(auth);
  } catch (error) {
    console.error('Error clearing user data or storage:', error);
  }
};

export const handleDeleteFCM = async (client: ApolloClient<any>) => {
  const id = Cookies.get('FcmTokenId');

  if (!id) {
    return;
  }
  // api call - delete fcm token
  const data = await client.mutate({
    mutation: LOGOUTFCMTOEKN,
    variables: { deleteUserDeviceId: id },
  });
};

// fucntion to handle logout
export const handleGlobalLogout = () => {
  try {
    toast.success('Logout Success!');
    localStorage.clear();
    clearUserData();
    Cookies.remove('accessToken');
    Cookies.remove('googtrans');

    window.location.href = '/login';
  } catch (err: any) {
    console.log(err);
    toast.error(err.message);
  }
};

export const formatChatDate = (date: any) => {
  const today = moment().format('YYYY-MM-DD');
  const yesterday = moment().subtract(1, 'day').format('YYYY-MM-DD');
  if (date === today) {
    return 'Today';
  } else if (date === yesterday) {
    return 'Yesterday';
  } else {
    return moment(date).format('YYYY-MM-DD');
  }
};
// Function to find common dates
export const findCommonDates = (messagesByDate: any) => {
  const commonDates = [];
  for (const date in messagesByDate) {
    if (messagesByDate[date].length >= 1) {
      commonDates.push(date);
    }
  }
  return commonDates;
};
// function to remove empty key-value pairs
export const removeEmptyKeys = (obj: any) => {
  return Object.fromEntries(
    Object.entries(obj).filter(
      ([_, v]) => v !== '' && v !== null && v !== undefined
    )
  );
};
// ai queries
export const fetchAiQuery = async (user_query: string , page?: string) => {
  const authToken = typeof window !== "undefined" ? Cookies.get("accessToken") : "";
  const sessionId = typeof window !== "undefined" ? localStorage.getItem("SessionId") : "";
  const body: Record<string, any> = { user_query };
  if (sessionId) body.sessionId = sessionId;
  if (page) body.page = page;
  const headers: Record<string, string> = {};
  if (authToken) headers.token = authToken;

  const response = await axios.post(
    `${process.env.NEXT_PUBLIC_AI_ASSISTANCE_QUERY}chat-ppd`,
    body,
    { headers }
  );

  // Store sessionId for subsequent queries
  if (response?.data?.session_id && !sessionId) {
    localStorage.setItem('SessionId', response.data.session_id);
  }

  return response.data;
};

export const GetAiHistory = async () => {
  const authToken = typeof window !== "undefined" ? Cookies.get("accessToken") : "";
  const response = await axios.get(
    `${process.env.NEXT_PUBLIC_SOCKET_URL}/ai-chats`,
    {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    }
  );

  // map to preserve the order of chats
  const mappedData =
    response.data?.items?.map((item: any, idx: number) => ({
      id: item.id || `${item.source}-${idx}`,
      text: item.message,
      sender: item.source === null || item.source === 'user' ? 'user' : 'ai',
      response:
        item.source === 'gpt' || item.source === 'rag'
          ? item.message
          : undefined,
      source: item.source,
    })) || [];

  return mappedData;
};

// elastic search request
export const elasticSearchRequest = async (body: any) => {
  const elasticToken = Buffer.from(
    `${ELASTIC_USER_NAME}:${ELASTIC_USER_PASSWORD}`,
    'utf8'
  ).toString('base64');

  const elasticConfig = {
    headers: {
      Authorization: `Basic ${elasticToken}`,
      'Content-Type': 'application/json',
    },
  };

  const response = await axios.post(
    `${ELASTIC_SEARCH_URL}ppd-rfq/_search`,
    body,
    elasticConfig
  );
  return response.data;
};

export const parseHtmlString = (content: string) => {
  if (!content) return 'N/A';
  const sanitized = DOMPurify.sanitize(content);
  return parse(sanitized);
};

// format message date
export const formatmesssageDate = (dateValue: any): string => {
  if (!dateValue) return 'N/A';

  const messageDate = moment(dateValue);
  const now = moment();

  if (messageDate.isSame(now, 'day')) {
    return `Today - ${messageDate.format('HH:mm')}`;
  }

  if (messageDate.isSame(moment().subtract(1, 'day'), 'day')) {
    return 'Yesterday';
  }

  const next5Days = [];
  for (let i = 1; i <= 5; i++) {
    next5Days.push(moment().add(i, 'day').format('YYYY-MM-DD'));
  }

  if (next5Days.includes(messageDate.format('YYYY-MM-DD'))) {
    return messageDate.format('dddd');
  }

  return messageDate.format('MM/DD/YYYY');
};

// format Address
export const formattedAddress = (addressVal: any): string => {
  if (!addressVal) return 'N/A';

  const primaryAddress = Array.isArray(addressVal?.addresses) && addressVal.addresses.length > 0
    ? addressVal.addresses[0]
    : addressVal;

  const addr = [
    primaryAddress?.addressLine,
    primaryAddress?.addressLine1,
    primaryAddress?.addressLine2,
    primaryAddress?.city,
    primaryAddress?.state,
    primaryAddress?.provinceState,
    primaryAddress?.country,
  ];

  const postalCodes = [
    primaryAddress?.zipCode,
    primaryAddress?.pinCode,
    primaryAddress?.postalCode,
    primaryAddress?.zipPostalCode,
  ];

  const formattedAddr = addr.filter(Boolean).join(', ');

  const formattedPostal = postalCodes.filter(Boolean);

  return [formattedAddr, formattedPostal].filter(Boolean).join(' - ');
};

export function slugify(name: string | undefined) {
  return name?.trim().replace(/\s+/g, "-"); 
}

export function deslugify(slug: string) {
  return slug?.replace(/-/g, " ");
}
export const clearAllCookies = () => {
  const cookies = document.cookie.split(';');

  for (const cookie of cookies) {
    const eqPos = cookie.indexOf('=');
    const name = (eqPos > -1 ? cookie.slice(0, eqPos) : cookie).trim();

    // the device id identifies the browser, not the session - keep it so a
    // returning user re-registers under the same id
    if (name === DEVICE_ID_COOKIE) continue;

    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
  }
};

export const getUserData = async (userId: string, userType: string) => {
  const authToken =
    typeof window !== "undefined" ? Cookies.get("accessToken") : "";

    const response = await axios.get(
      `${process.env.NEXT_PUBLIC_SOCKET_URL}/userData`,
      {
        params: { userId, userType},
        headers: { Authorization: `Bearer ${authToken}`, "ngrok-skip-browser-warning": "true" },
      }
    );
  return response.data;
};

export const handleDownload = async (url: string, name?: string) => {
  const imageUrl = url || 'https://example.com/image.jpg'; // Replace with your image URL
  try {
    const response = await fetch(imageUrl, { mode: 'cors' }); // or 'no-cors' if necessary
    const blob = await response.blob();

    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = name || 'my-image.jpg'; // Desired file name
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Cleanup
    window.URL.revokeObjectURL(blobUrl);
  } catch (error) {
    console.error('Failed to download image:', error);
  }
};
