/* eslint-disable no-undef */
export const NODE_ENV = process.env.NODE_ENV;
export const AUTH_SUBDOMIN = 'mvp-auth-api';
export const USER_SUBDOMIN = process.env.REACT_APP_BACK_URL;
export const SELLER_URL = process.env.NEXT_PUBLIC_BASE_URL_SELLER;
export const BUYER_URL = process.env.NEXT_PUBLIC_BASE_URL_BUYER;
export const ADMIN_URL = process.env.NX_BASE_URL_ADMIN;
export const LOGISTICS_URL = process.env.NEXT_PUBLIC_BASE_URL_LOGISTICS;
export const PPD_URL = process.env.NEXT_PUBLIC_BASE_URL_PPD;
export const TRANSX_URL = process.env.NEXT_PUBLIC_BASE_URL_TRANSX;
export const PAYX_URL = process.env.NEXT_PUBLIC_PAYX_URL;
export const FIREBASE_API_KEY = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
export const FIREBASE_AUTH_DOMAIN =
  process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN;
export const FIREBASE_PROJECT_ID = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
export const FIREBASE_STORAGE_BUCKET =
  process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;
export const FIREBASE_MESSAGING_SENDER_ID =
  process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID;
export const FIREBASE_APP_ID = process.env.NEXT_PUBLIC_FIREBASE_APP_ID;
export const FIREBASE_MEASURMENTID =
  process.env.NEXT_PUBLIC_FIREBASE_MEASURMENTID;
export const FIREBASR_VAPID_KEY = process.env.NEXT_PUBLIC_FIREBASR_VAPID_KEY;
export const COUNTRIES_STATES_API =
  process.env.NEXT_PUBLIC_COUNTRIES_STATES_API;

export const FEDEX_TRACKING_URL = process.env.NEXT_PUBLIC_FEDEX_TRACKING_URL;

// elastic search
export const ELASTIC_SEARCH_URL = `${process.env.NEXT_PUBLIC_ELASTIC_SEARCH_BASE_URL}`;
export const ELASTIC_SEARCH_PRODUCT_URL =
  process.env.NEXT_PUBLIC_PRODUCT_ELASTIC_SEARCH_BASE_URL;
// Farm index search URL (same ES cluster) — used for the product↔farm geo join.
export const ELASTIC_SEARCH_FARM_URL =
  process.env.NEXT_PUBLIC_FARM_ELASTIC_SEARCH_BASE_URL;
export const ELASTIC_USER_NAME = process.env.NEXT_PUBLIC_USER_NAME;
export const ELASTIC_USER_PASSWORD = process.env.NEXT_PUBLIC_USER_PASSWORD;

// App store url's
export const APPLE_STORE_URL = process.env.NEXT_PUBLIC_APPLE_STORE_URL;
export const GOOGLE_PLAY_STORE_URL =
  process.env.NEXT_PUBLIC_GOOGLE_PLAY_STORE_URL;

export const IOS_SCHEME = process.env.NEXT_PUBLIC_IOS_SCHEME;
export const IOS_OPEN_URL = process.env.NEXT_PUBLIC_IOS_OPEN_URL;
export const ANDROID_PACKAGE_NAME =
  process.env.NEXT_PUBLIC_ANDROID_PACKAGE_NAME;
export const ANDROID_SCHEME = process.env.NEXT_PUBLIC_ANDROID_SCHEME;
export const ANDROID_INTENT_URL = process.env.NEXT_PUBLIC_ANDROID_INTENT_URL;
// Investor CMS URL
export const PUBLIC_INVESTOR_CMS_URL = `${process.env.NEXT_PUBLIC_SOCKET_URL}/api/cms/`;
export const PUBLIC_GDPR_URL = process.env?.NEXT_PUBLIC_GDPR_BASE_URL;
export const PUBLIC_AI_TOP_MATCH = process.env?.NEXT_PUBLIC_AI_TOP_MATCH;
// TOP MICROPHONE
export const TOP_MICROPHONE_URL =
  process.env.NEXT_PUBLIC_AI_VOICE_NAVIGATION_URL;
export const ALBY_URL = process.env?.NEXT_PUBLIC_ALBY_CHATBOT;
// Help Route URL
export const PUBLIC_HELP_ROUTE_URL = process.env?.NEXT_PUBLIC_HELP_ROUTE_URL;

// Buyer Module Password
export const BUYER_MODULE_PASSWORD = process.env.NEXT_PUBLIC_MODULE_PASSWORD;
