// third party
import { signOut } from 'firebase/auth';
import { jwtDecode } from 'jwt-decode';
import moment from 'moment';
import { auth } from '../firebase';
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';
import { ApolloClient } from '@apollo/client';
import axios from 'axios';
import parse from 'html-react-parser';
import DOMPurify from 'dompurify';
// custom
import { LOGOUTFCMTOEKN } from '../graphql/queries';
import { MixpanelUserReset, trackMixpanelEvent } from './mixPanel';
import { TRACK_LOGOUT } from '../constants';
import { DEVICE_ID_COOKIE } from './deviceId';

export const decodeJWTToken = (jwtToken: string) => {
  const decodedToken = jwtDecode(jwtToken);
  return decodedToken;
};
export const selectColor = (theme: any) => ({
  ...theme,
  colors: {
    ...theme.colors,
    primary25: '#ececec',
    primary: 'black',
  },
});

// function to remove empty key-value pairs
export const removeEmptyKeys = (obj: any) => {
  return Object.fromEntries(
    Object.entries(obj).filter(
      ([_, v]) => v !== '' && v !== null && v !== undefined
    )
  );
};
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
// function to handle download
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

// function to open image in new tab
export const openImageInNewTab = (url: any, fileName?: string) => {
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const formatDate = (dateValue: any, format?: any) => {
  const dateFormat = format ? format : 'MM/DD/YYYY, HH:mm';
  return dateValue ? moment.utc(dateValue).format(dateFormat) : 'N/A';
};

// Same as formatDate but converts the stored UTC value to the user's device
// time zone before formatting. Use this for timestamps that should reflect the
// viewer's local time (e.g. chat message times).
export const formatLocalDate = (dateValue: any, format?: any) => {
  const dateFormat = format ? format : 'MM/DD/YYYY, HH:mm';
  return dateValue ? moment.utc(dateValue).local().format(dateFormat) : 'N/A';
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

// function to map product attributes
export const getProductAttribute = (attr: string) => {
  const attributes: any = {
    brand: 'Brand',
    cultivationType: 'Cultivation Type',
    customAttributes: 'Custom Attributes',
    expiryDate: 'Expiry Date',
    hsnCode: 'HS Code',
    manufacturerDate: 'Manufacturer Date',
    packing: 'Packing',
    placeOfOrigin: 'Place Of Origin',
    shelfLife: 'Shelf Life (Days)',
    productType: 'Product Type',
    sku: 'SKU',
    variety: 'Variety',
    storageTypeId: 'Storage Type',
    value: 'Value',
  };
  return attributes[attr];
};

export const positionDropdownValues = [
  { label: 'CEO', value: 'CEO' },
  { label: 'CTO', value: 'CTO' },
  { label: 'Co-Founder', value: 'Co-Founder' },
  { label: 'Director', value: 'Director' },
  { label: 'Manager', value: 'Manager' },
  { label: 'Team Lead', value: 'Team Lead' },
  { label: 'Supervisor', value: 'Supervisor' },
  { label: 'Employee', value: 'Employee' },
];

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
    // track mixpanel event
    MixpanelUserReset();
    trackMixpanelEvent(TRACK_LOGOUT);
    toast.success('Logout Success!');
    localStorage.clear();
    clearUserData();
    clearAllCookies()
   

    window.location.href = '/login';
  } catch (err: any) {
    console.log(err);
    toast.error(err.message);
  }
};

// get tracker order status in tracker details modal
export const getTrackerOrderStatus = (val: string) => {
  const trackerOrder: any = {
    Pending: 'Pending',
    Payment_Initiated: 'Payment Initiated',
    Payment_completed: 'Payment Completed',
    Dispatch: 'Dispatched',
    Delivered: 'Delivered',
  };
  return trackerOrder[val] || val;
};

// replace emojies with empty string
export const removeEmojis = (text: string) => {
  const emojiRegex =
    /[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F700}-\u{1F77F}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]|[\u{1F900}-\u{1F9FF}]|[\u{1FA00}-\u{1FA6F}]|[\u{1FB00}-\u{1FBFF}]/gu;

  // show error if there's any emojis
  if (emojiRegex.test(text)) {
    toast.error('Emojis are not allowed');
  }
  return text.replace(emojiRegex, '');
};

// handle input on blur for emoji restriction
export const handleNameBlur = (
  e: React.ChangeEvent<HTMLInputElement>,
  setFieldValue: (field: string, value: any) => void
) => {
  const { name, value } = e.target;

  // remove emojis from value if any
  const cleanValue = removeEmojis(value);

  // update field value
  setFieldValue(name, cleanValue);
};

// capitalize string
export const capitalizeString = (str: string) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
};
export const handleRequestKyc = async (kycHandler: any) => {
  try {
    const { data } = await kycHandler();
    if (data?.requestKYC?.success) {
      window.open(data?.requestKYC?.data?.kyc?.verification_url, '_blank');
    } else {
      toast.error(data?.requestKYC?.message);
    }
  } catch (err: any) {
    console.error(err);
    toast.error(err.message || 'An error occurred.');
  }
};
// Handle KYC Status
export const getKycStatus = (kyc: { status?: string } | null): boolean => {
  if (!kyc || !kyc.status) return true; // Handle null kyc or null status.
  const invalidStatuses = [
    'request.pending',
    'request.timeout',
    'verification.expired',
    'verification.declined',
    'verification.cancelled',
  ];

  return invalidStatuses.includes(kyc.status);
};
// Get status of user kyb
export const KycStatus = (status: string): string => {
  if (status === 'request.pending') {
    return 'Not Verified';
  } else if (status === 'verification.cancelled') {
    return 'Verification Cancelled';
  } else if (status === 'verification.expired') {
    return 'Verification Expired'; // Handle other cases if needed
  } else if (status === 'verification.accepted') {
    return 'Verified'; // Handle other cases if needed
  } else if (status === 'verification.pending') {
    return 'Verification Pending';
  } else {
    return 'Not Verified';
  }
};

// function to get file Type
type FileType = 'image' | 'pdf' | 'doc' | 'unknown';

export const getFileType = (url: string): FileType => {
  const extension = (url.split('.').pop() || '').toLowerCase();
  const imageExtensions = ['png', 'jpg', 'jpeg', 'gif', 'bmp', 'svg', 'webp'];

  if (imageExtensions.includes(extension)) return 'image';
  if (['pdf'].includes(extension)) return 'pdf';
  if (['doc', 'docx'].includes(extension)) return 'doc';
  return 'unknown';
};

// Function to format date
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

export const formattedAddress = (addressVal: any): string => {
  if (!addressVal) return 'N/A';

  const addr = [
    addressVal?.addressLine,
    addressVal?.addressLine1,
    addressVal?.addressLine2,
    addressVal?.city,
    addressVal?.state,
    addressVal?.provinceState,
    addressVal?.country,
  ];

  // The order APIs spell the postal code `pincode`, so it has to be read here
  // too or an order address prints without its ZIP. Only the first value that
  // exists is used, and the ' - ' separator is dropped entirely when none does,
  // instead of leaving the address ending in a dangling separator.
  const postalCodes = [
    addressVal?.zipCode,
    addressVal?.pinCode,
    addressVal?.pincode,
    addressVal?.postalCode,
    addressVal?.zipPostalCode,
  ];

  const formattedAddr = addr.filter(Boolean).join(', ');

  const formattedPostal = postalCodes.find(Boolean);

  return [formattedAddr, formattedPostal].filter(Boolean).join(' - ');
};

// ai queries
export const fetchAiQuery = async (query: string, page?: string) => {
  const authToken = typeof window !== "undefined" ? Cookies.get("accessToken") : "";
  const sessionId = typeof window !== "undefined" ? localStorage.getItem("SessionId") : "";
  const body: Record<string, any> = { query };
  if (sessionId) body.sessionId = sessionId;
  if (page) body.page = page;
  const headers: Record<string, string> = {};
  if (authToken) headers.token = authToken;

  const response = await axios.post(
    `${process.env.NEXT_PUBLIC_AI_ASSISTANCE_QUERY}chat_seller`,
    body,
    { headers }
  );

  // Store sessionId
  if (response?.data?.sessionId && !sessionId) {
    localStorage.setItem('SessionId', response.data.sessionId);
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

  // map to preserve order of ai chat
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
      intent: item.intent,
      sessionId: item.sessionId,
    })) || [];

  return mappedData;
};

export const parseHtmlString = (content: string) => {
  if (!content) return 'N/A';
  const sanitized = DOMPurify.sanitize(content);
  return parse(sanitized);
};


export function slugify(name: string | undefined) {
  return name?.trim().replace(/\s+/g, "-"); 
}

export function deslugify(slug: string) {
  return slug?.replace(/-/g, " ");
}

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

