import { signOut } from 'firebase/auth';
import moment from 'moment';
import { auth } from '../firebase';
import {
  // ELASTIC_SEARCH_PRODUCT_URL, // no longer used — elasticSearchRequest replaced by searchProductsElastic GraphQL
  // ELASTIC_USER_NAME,
  // ELASTIC_USER_PASSWORD,
  FEDEX_TRACKING_URL,
} from '../constants/env';
import toast from 'react-hot-toast';
import * as crypto from 'crypto';
import Cookies from 'js-cookie';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import axios from 'axios'; // Import Axios
import parse from 'html-react-parser';
import DOMPurify from 'dompurify';
import {
  SET_AI_HISTORY_DATA,
  SET_AI_LOCAL_DATA,
} from '../app/(store)/constant';
import { DEVICE_ID_COOKIE } from './deviceId';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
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

export const selectColor = (theme: any) => ({
  ...theme,
  colors: {
    ...theme.colors,
    primary25: '#ececec',
    primary: 'black',
  },
});
// function to map product attributes
export const getProductAttribute = (attr: string) => {
  const attributes: any = {
    brand: 'Brand',
    cultivationType: 'Cultivation Type',
    customAttributes: 'Custom Attributes',
    expiryDate: 'Expiry Date',
    hsnCode: 'HSN Code',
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

export const clearUserData = async () => {
  try {
    // Clear Realtime Database data
    await signOut(auth);
  } catch (error) {
    console.error('Error clearing user data or storage:', error);
  }
};

export const formattedAddress = (addressVal: any): string => {
  if (!addressVal) return 'N/A';

  const addr = [
    addressVal?.addressLine1,
    addressVal?.addressLine2,
    addressVal?.city,
    addressVal?.state,
    addressVal?.country,
  ];

  // The order APIs spell the postal code `pincode`/`postalCode`, so those have
  // to be read here too or an order address prints without its ZIP. Only the
  // first value that exists is used, and the ' - ' separator is dropped entirely
  // when none does, instead of leaving the address ending in a dangling separator.
  const postalCodes = [
    addressVal?.zipCode,
    addressVal?.pinCode,
    addressVal?.pincode,
    addressVal?.postalCode,
  ];

  const formattedAddr = addr.filter(Boolean).join(', ');

  const formattedPostal = postalCodes.find(Boolean);

  return [formattedAddr, formattedPostal].filter(Boolean).join(' - ');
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
// Handle FIle Upload

export const formatPackageDimensions = (packageObj: any) => {
  if (!packageObj) return 'No package information available';

  const {
    boxCount,
    height,
    length,
    weight,
    width,
    measurementUnit = 'unit',
    unit = 'weight',
  } = packageObj;

  const dimensionString = `${length}L x ${width}W x ${height}H ${measurementUnit}`;
  const weightString = `${weight} ${unit}`;
  const boxCountString = boxCount ? `${boxCount} box(es)` : '';

  return `${boxCountString} | Dimensions: ${dimensionString} | Weight: ${weightString}`;
};

export const TransxStatusType = (status: string): string => {
  if (status === 'Transx_Main') {
    return 'GoX_Main';
  } else if (status === 'Transx_Delivery') {
    return 'GoX_Delivery';
  } else if (status === 'Transx_Pickup') {
    return 'GoX_Pickup'; // Handle other cases if needed
  } else {
    return 'GoX';
  }
};

// function to return third-party tracking URL
export const ThirdPartyTrackingURL = (
  thirdParty: string,
  trackingNumber: string
) => {
  if (thirdParty === 'FEDEX') {
    return window.open(`${FEDEX_TRACKING_URL}${trackingNumber}`, '_blank');
  }
};

// funtion to return list of unique third-party names
export const getThirdPartyList = (thirdPartyList: any) => {
  if (thirdPartyList?.length) {
    const thirdParty = thirdPartyList?.map((item: any) => item?.serviceType);
    return [...new Set(thirdParty)].join(', ');
  } else {
    return 'N/A';
  }
};
// Handle the kyc request call using kyc request api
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
  const valiedStatus = [
    'verification.accepted'
  ];

  return !valiedStatus.includes(kyc.status);
};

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
export const GetVerificationStatus = (businessType?: string | null): string => {
  if (businessType === 'Individual' || businessType === 'Farmer') {
    return 'KYC';
  } else {
    return 'KYB';
  }
};
// capitalize string
export const capitalizeString = (str: string) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
};

const algorithm = 'aes-256-cbc';
// Encrypt function
// export function encrypt(data:any) {
//   const key = Buffer.from('674ea384b5bfe62d970936cb674ea384', 'hex'); // 32-byte key
//     const iv = crypto.randomBytes(16); // Generate random IV
//     const cipher = crypto.createCipheriv(algorithm, key, iv);

//     let encrypted = cipher.update(JSON.stringify(data), 'utf8', 'hex');
//     encrypted += cipher.final('hex');

//     return {
//         encOrderData: encrypted,
//         iv: iv.toString('hex'), // IV needs to be sent separately
//     };
// }

// Decrypt function
// export function decrypt(encryptedText:any, iv:any) {
//     const decipher = crypto.createDecipheriv(algorithm, key, Buffer.from(iv, 'hex'));
//     let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
//     decrypted += decipher.final('utf8');
//     return JSON.parse(decrypted);
// }

interface EncryptionResult {
  success: boolean;
  encryptedData: string;
  iv: string;
}

interface DecryptionResult {
  success: boolean;
  data: any;
}
function bytesToHex(bytes: Buffer): string {
  return bytes.toString('hex');
}
export function generateIV(): string {
  const ivBytes = crypto.randomBytes(16);
  const ivString = bytesToHex(ivBytes);
  return ivString;
}
export function ivHexToBuffer(ivHex: string): Buffer {
  return Buffer.from(ivHex, 'hex');
}
// Encryption Function for data encryption
export function encryptAES256CBC(data: any): EncryptionResult {
  const payAccountId: any = Cookies.get('PayxId');
  const iv: any = Cookies.get('iv');
  try {
    // Convert data to JSON string
    const jsonString = JSON.stringify(data);

    // Generate key from payAccountId using SHA-256 (matches Dart implementation)
    const keyBytes = crypto.createHash('sha256').update(payAccountId).digest();
    const ivbuffer: any = ivHexToBuffer(iv);

    // Create cipher with CBC mode
    const cipher = crypto.createCipheriv(algorithm, keyBytes, ivbuffer);

    // Encrypt the data (PKCS7 padding is automatic in Node.js)
    let encrypted = cipher.update(jsonString, 'utf8', 'hex');
    encrypted += cipher.final('hex');
  

    return {
      success: true,
      encryptedData: encrypted,
      iv: iv,
    };
  } catch (e) {
    console.error('Encryption Error:', e);
    return {
      success: false,
      encryptedData: '',
      iv: '',
    };
  }
}
export const decryptAES256CBC = async (body: string,iv:any) => {
  const payAccountId: any = Cookies.get('PayxId');
  // const iv: any = Cookies.get('iv');
  try {
    if (!payAccountId) {
      return null;
    }
    const bufferKey = crypto.createHash('sha256').update(payAccountId).digest();
    const decipher = crypto.createDecipheriv(
      algorithm,
      bufferKey,
      Buffer.from(iv, 'hex')
    );
    let decrypted = decipher.update(body, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
   
    return decrypted;
  } catch (error: any) {
    console.error('Decryption failed:', error.message);
    return null;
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
export const GetAiHistory = async (dispatch?: any) => {
  const authToken: any = Cookies.get('accessToken');
  try {
    const response = await axios.get(
      `${process.env.NEXT_PUBLIC_SOCKET_URL}/ai-chats`,
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      }
    );
    const groupedBySession = response.data?.items?.reduce(
      (acc: any, msg: any) => {
        const session = msg.sessionId;
        if (!acc[session]) acc[session] = [];
        acc[session].push(msg);
        return acc;
      },
      {}
    );

    const mappedData = Object.entries(groupedBySession)?.flatMap(
      ([sessionId, messages]: any) => {
        const userMessages = messages.filter((m: any) => m.source === null);

        return userMessages.map((userMsg: any) => {
          const matchedResponse = messages.find(
            (m: any) => m.promptId === userMsg.id && m.source
          );
          let response: any = '';
          if (
            matchedResponse?.source === 'gpt' ||
            matchedResponse?.source === 'rag'
          ) {
            response = matchedResponse.message;
          } else if (matchedResponse?.source === 'supplier') {
            response = matchedResponse.message;
          } else if (
            (matchedResponse?.intent === 'ppd' ||
              matchedResponse?.intent === 'price-comparison') &&
            matchedResponse?.source === 'dynamodb'
          ) {
            const parsed = JSON.parse(matchedResponse.message);
            response = parsed.response;
          } else if (
            matchedResponse?.intent === 'Gox' &&
            matchedResponse?.source === 'dynamodb'
          ) {
            const parsed = JSON.parse(matchedResponse.message);
            response = parsed.response;
          } else if (matchedResponse?.source === 'elasticsearch') {
            try {
              const parsed = JSON.parse(matchedResponse.message);
              response = parsed.hits?.hits ?? [];
            } catch (e) {
              console.error('Failed to parse elastic search response:', e);
              response = matchedResponse.message;
            }
          } else if (matchedResponse?.source) {
            // Fallback for any other source types
            response = matchedResponse.message;
          }

          // Parse additional fields from matchedResponse if available
          // Check if fields exist directly on matchedResponse or in parsed message
          let parsedMessage: any = {};
          if (matchedResponse?.message) {
            try {
              // Try to parse if it's a JSON string
              if (typeof matchedResponse.message === 'string') {
                try {
                  parsedMessage = JSON.parse(matchedResponse.message);
                } catch {
                  // If not JSON, keep original message
                  parsedMessage = {};
                }
              } else if (typeof matchedResponse.message === 'object') {
                parsedMessage = matchedResponse.message;
              }
            } catch (e) {
              // Ignore parsing errors
            }
          }

          // Extract query similar to fetchAiQuery logic
          const queryValue = matchedResponse?.source === 'elasticsearch'
            ? userMsg.message
            : userMsg.message;

          return {
            query: queryValue,
            response: response,
            source: matchedResponse?.source ?? null,
            SessionId: sessionId,
            intent: matchedResponse?.intent,
            matched_suppliers: (() => {
              const raw = matchedResponse?.matchedSuppliers || matchedResponse?.matched_suppliers || parsedMessage?.matchedSuppliers || parsedMessage?.matched_suppliers;
              if (!raw) return null;
              if (Array.isArray(raw)) return raw;
              try { return JSON.parse(raw); } catch { return null; }
            })(),
            current_step: matchedResponse?.current_step || parsedMessage?.current_step || null,
            suggestions: (() => {
              const raw = matchedResponse?.suggestions || parsedMessage?.suggestions;
              if (!raw) return null;
              if (Array.isArray(raw)) return raw;
              try { return JSON.parse(raw); } catch { return null; }
            })(),
            extract_text: matchedResponse?.extract_text || parsedMessage?.extract_text || null,
            prompts: (() => {
              const raw = matchedResponse?.prompts || parsedMessage?.prompts;
              if (!raw) return null;
              if (Array.isArray(raw)) return raw;
              try { return JSON.parse(raw); } catch { return null; }
            })(),
            navigation: matchedResponse?.navigation || parsedMessage?.navigation || null,
            zendesk: (() => {
              const raw = matchedResponse?.zendesk || parsedMessage?.zendesk;
              if (!raw) return null;
              if (Array.isArray(raw)) return raw;
              try { return JSON.parse(raw); } catch { return null; }
            })(),
          };
        });
      }
    );

    dispatch({
      type: SET_AI_LOCAL_DATA,
      payload: mappedData,
      source: 'history',
    });
  } catch (error) {
    console.error('Error fetching products ', error);
  }
};

export const fetchAiQuery = async (searchQuery: string, dispatch: any, page?: string, productSearch?: boolean) => {
  const authToken: any = Cookies.get('accessToken');
  const SessionId: any = localStorage.getItem('SessionId');
  const body: Record<string, any> = {
    sessionId: SessionId ? SessionId : undefined,
    query: searchQuery.trim(),
  };
  if (page) body.page = page;

  const url = productSearch
    ? `${process.env.NEXT_PUBLIC_AI_ASSISTANCE_QUERY}search/products?productSearch=true`
    : `${process.env.NEXT_PUBLIC_AI_ASSISTANCE_QUERY}search/products`;

  try {
    const response = await axios.post(
      url,
      body,
      {
        headers: {
          token: authToken ? authToken : undefined,
        },
      }
    );
    if (response?.data?.sessionId && !SessionId) {
      localStorage.setItem('SessionId', response.data.sessionId);
    }
    const data = {
      query:
        response?.data?.source === 'elasticsearch'
          ? searchQuery
          : response?.data?.query,
      response:
        response?.data?.source === 'elasticsearch'
          ? response?.data?.hits?.hits
          : response?.data?.intent === 'Gox' &&
            response?.data?.source === 'dynamodb'
          ? response?.data?.response
          : response.data?.response,
      // For elasticsearch results `response` above is the hits array — this carries
      // the API's own text message (e.g. "no products found"), which would
      // otherwise be discarded since both fields share the same name upstream.
      message:
        response?.data?.source === 'elasticsearch'
          ? response?.data?.response
          : undefined,
      source: response?.data?.source,
      SessionId: response?.data?.sessionId,
      intent: response?.data?.intent,
      matched_suppliers: response?.data?.matched_suppliers,
      current_step: response?.data?.current_step,
      suggestions: response?.data?.suggestions,
      extract_text: response?.data?.extract_text,
      prompts: response?.data?.prompts,
      navigation: response?.data?.navigation,
      zendesk: response?.data?.zendesk,
    };
    if (authToken) {
      dispatch({
        type: SET_AI_LOCAL_DATA,
        payload: data,
        source: 'AiQueries',
      });
    } else {
      const existingData = sessionStorage.getItem('LocalAiData');
      const parsedData = existingData ? JSON.parse(existingData) : [];
      const updatedData = [...parsedData, data];
      sessionStorage.setItem('LocalAiData', JSON.stringify(updatedData));
    }
    return response.data;
  } catch (error) {
    console.error('Error fetching products ', error);
  }
};

// Formats a price in USD. Currency conversion is deliberately NOT applied:
// every caller renders inside the signed-in /app area, where amounts must match
// what the backend settles in. Conversion is limited to the public browse and
// search pages, which use useConvertedPrice directly.
export const formatDecimalPrice = (price: any) => {
  if (!price) return 'N/A';
  const amount = parseFloat(price);
  if (isNaN(amount)) return 'N/A';
  return `$${amount % 1 === 0 ? amount.toFixed(0) : amount.toFixed(2)}`;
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

// Function to make elastic search request
// Replaced by the searchProductsElastic GraphQL API and no longer used; kept commented for
// reference. (Only consumer was the new-arrivals page, now migrated to searchProducts().)
// export const elasticSearchRequest = async (body: any) => {
//   const elasticToken = Buffer.from(
//     `${ELASTIC_USER_NAME}:${ELASTIC_USER_PASSWORD}`,
//     'utf8'
//   ).toString('base64');
//
//   const elasticConfig = {
//     headers: {
//       Authorization: `Basic ${elasticToken}`,
//       'Content-Type': 'application/json',
//     },
//   };
//
//   const response = await axios.post(
//     `${ELASTIC_SEARCH_PRODUCT_URL}`,
//     body,
//     elasticConfig
//   );
//   return response.data;
// };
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

// handleDownload function to download file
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

export function slugify(name: string | undefined) {
  return name?.trim().replace(/\s+/g, "-"); 
}

export function deslugify(slug: string) {
  return slug?.replace(/-/g, " ");
}
// export const  getMatchScore=(rank: number,totalMatch:number)=> {
//   switch (rank) {
//     case 1:
//       return { score: "best", text: "Best Match" };
//     case 2:
//       return { score: "second", text: "Second Match" };
//     case 3:
//       return { score: "third", text: "Third Match" };
//   case 0:
//   return { score: "defaultScore", text: `${totalMatch ? Math.round(totalMatch) : 0}% Match` };
// default:
//   return { score: "defaultScore", text: `${totalMatch ? Math.round(totalMatch) : 0}% Match` };

//   }
// }
export const getMatchScore = (
  rank?: number,
  totalScore?: any,
  totalQuotes?: any,
  rankSort?: boolean  // default true
) => {
  const scorePercent = `${Math.round(totalScore)}% Match`;

  if (!rankSort) {
    // If rank sorting is disabled, always return default score
    return { score: "defaultScore", text: scorePercent };
  }

  if (totalQuotes === 1) {
    return { score: "defaultScore", text: scorePercent };
  }

  if (totalQuotes === 2 || (totalQuotes >= 3 && totalQuotes <= 4)) {
    if (rank === 1) return { score: "best", text: "Best Match" };
    return { score: "defaultScore", text: scorePercent };
  }

  if (totalQuotes >= 5) {
    switch (rank) {
      case 1:
        return { score: "best", text: "Best Match" };
      case 2:
        return { score: "second", text: "Second Best Match" };
      case 3:
        return { score: "third", text: "Third Best Match" };
      default:
        return { score: "defaultScore", text: scorePercent };
    }
  }

  // fallback
  return { score: "defaultScore", text: scorePercent };
};




export const getMatchBreakdownTooltip = (quoteDetail: any) => {
  if (!quoteDetail) return "No match details available";

  const format = (val: any) => {
    if (val == null) return "0";
    const num = parseFloat(val);
    return num % 1 === 0 ? num.toString() : num.toFixed(1);
  };

  const {
    totalScore,
    priceScore,
    productScore,
    quantityScore,
    deliveryScore,
    estimateTimeScore,
    notesScore,
  } = quoteDetail;

  const breakdown = [
    { label: "Overall Match", value: format(totalScore) },
    { label: "Price Match", value: format(priceScore) },
    { label: "Product Match", value: format(productScore) },
    { label: "Quantity Match", value: format(quantityScore) },
    { label: "Delivery Match", value: format(deliveryScore) },
    { label: "Estimate Time Match", value: format(estimateTimeScore) },
    { label: "Notes Match", value: format(notesScore) },
  ]
    .filter((item) => parseFloat(item.value) > 0)
    .map((item) => `${item.label}: ${item.value}%`)
    .join(", "); // separate by comma

  return breakdown ? `AI Match Breakdown: ${breakdown}` : "No match details available";
};


export const buildPayxExtraBody = (
  payXAccountId?:any,
  receipientId?: any,
  receipientName?: string,
  receipientType?:  string,
  paymentType?:  string,
  senderBy?:string,
  senderId?:any,
  sendamount?:any,
  recipientAmount?:any,
  platformFee?:any,
  recipientEmail?:string,
  trackerCost?:any
) => {
  const numericTrackerCost = Number(trackerCost);
  const hasTrackerCost =
    trackerCost !== null &&
    trackerCost !== undefined &&
    Number.isFinite(numericTrackerCost) &&
    numericTrackerCost > 0;

  return {
    // ✅ Receiver details
    payXAccountId:payXAccountId,
    // Empty when unknown. This used to fall back to a hardcoded test address,
    // which the payload contract does not allow.
    recipientEmail: recipientEmail || '',

    recipientId:
     receipientId,

    recipientName:
    receipientName,

    recipientType: receipientType,

    // ✅ Payment context
    paymentType:paymentType,
    senderBy: senderBy,
    senderId: senderId,

    // ✅ Amounts
    sendAmount:sendamount,

    recipientAmount:recipientAmount ,

    platformFee: platformFee || 0,

    // Sent only when there genuinely is a tracker cost. Null or zero is not
    // "no tracker" to the backend — it is an invalid amount — so the key is
    // omitted entirely rather than sent empty.
    ...(hasTrackerCost ? { trackerCost: numericTrackerCost } : {}),
  };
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

