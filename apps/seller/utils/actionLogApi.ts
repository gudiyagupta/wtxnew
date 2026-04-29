import Cookies from 'js-cookie';

const normalizeActionLogBaseUrl = (value?: string) => {
  const trimmedBaseUrl = (
    value || 'https://dev-common-api.worldtradex.com/api'
  )
    .trim()
    .replace(/\/+$/, '');

  return trimmedBaseUrl.endsWith('/api')
    ? trimmedBaseUrl
    : `${trimmedBaseUrl}/api`;
};

//development and staging notification url
const resolveActionLogBaseUrl = () =>
  process.env.NODE_ENV === 'development'
    ? process.env.NEXT_PUBLIC_HELP_ROUTE_URL
    : process.env.NEXT_PUBLIC_NOTIFICATION_STAGE_URL;

const ACTION_LOG_API_BASE_URL = normalizeActionLogBaseUrl(
  resolveActionLogBaseUrl()
);

export interface OrderActionLogEntry {
  id?: string;
  _id?: string;
  logId?: string;
  userId?: string;
  isMarkedAsRead?: boolean;
  message?: string;
  description?: string;
  actionText?: string;
  text?: string;
  title?: string;
  activity?: string;
  logMessage?: string;
  eventDescription?: string;
  action?: string;
  event?: string;
  activityType?: string;
  orderStatus?: string;
  status?: string;
  actorName?: string;
  userName?: string;
  createdByName?: string;
  performedBy?: string;
  companyName?: string;
  vendorName?: string;
  createdAt?: string;
  updatedAt?: string;
  timestamp?: string;
  time?: string;
  date?: string;
  [key: string]: unknown;
}

export interface OrderActionLogData {
  orderId: string;
  logs: OrderActionLogEntry[];
  createdAt?: string;
  updatedAt?: string;
}

interface OrderActionLogApiResponse {
  success?: boolean;
  message?: string;
  data?: {
    orderId?: string;
    logs?: OrderActionLogEntry[];
    createdAt?: string;
    updatedAt?: string;
  };
}

interface MarkOrderActionLogReadResponse {
  success?: boolean;
  message?: string;
  data?: unknown;
}

const getHeaders = (): HeadersInit => {
  const token =
    Cookies.get('accessToken') ||
    (typeof window !== 'undefined'
      ? localStorage.getItem('authToken') || ''
      : '');

  return token
    ? {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    }
    : {
      'Content-Type': 'application/json',
    };
};

const getCurrentUserId = (): string => {
  const cookieUserId = Cookies.get('userId') || '';

  if (cookieUserId) {
    return cookieUserId;
  }

  if (typeof window === 'undefined') {
    return '';
  }

  return localStorage.getItem('userId') || '';
};

export const fetchOrderActionLog = async (
  orderId: string
): Promise<OrderActionLogData | null> => {
  if (!orderId) {
    return null;
  }

  const requestUrl = `${ACTION_LOG_API_BASE_URL}/action-log/${encodeURIComponent(
    orderId
  )}`;

  const response = await fetch(requestUrl, {
    method: 'GET',
    headers: getHeaders(),
    cache: 'no-store',
  });

  const payload: OrderActionLogApiResponse | null = await response
    .json()
    .catch(() => null);

  if (
    response.status === 404 ||
    (payload?.success === false && payload?.message === 'Action log not found')
  ) {
    return {
      orderId,
      logs: [],
    };
  }

  if (!response.ok || payload?.success === false) {
    throw new Error(payload?.message || 'Failed to fetch order action log');
  }

  const actionLogData = payload?.data;
  const actionLogEntries = actionLogData?.logs;

  return {
    orderId: actionLogData?.orderId || orderId,
    logs: Array.isArray(actionLogEntries) ? actionLogEntries : [],
    createdAt: actionLogData?.createdAt,
    updatedAt: actionLogData?.updatedAt,
  };
};

export const markOrderActionLogAsRead = async (
  orderId: string
): Promise<boolean> => {
  if (!orderId) {
    return false;
  }

  const userId = getCurrentUserId();
  const requestUrl = `${ACTION_LOG_API_BASE_URL}/action-log/${encodeURIComponent(
    orderId
  )}/mark-read`;

  const response = await fetch(requestUrl, {
    method: 'PATCH',
    headers: getHeaders(),
    body: JSON.stringify({
      userId,
    }),
  });

  const payload: MarkOrderActionLogReadResponse | null = await response
    .json()
    .catch(() => null);

  if (!response.ok || payload?.success === false) {
    throw new Error(
      payload?.message || 'Failed to mark order action log as read'
    );
  }

  return true;
};
