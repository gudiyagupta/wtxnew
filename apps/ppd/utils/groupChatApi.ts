/**
 * Group Chat API Utilities (PPD)
 * Handles all API calls for group chat functionality
 */

import Cookies from 'js-cookie';
import toast from 'react-hot-toast';

const GROUP_CHAT_BASE_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'https://tracker-socket.worldtradex.com';

const getAuthToken = (): string => {
  return Cookies.get('accessToken') || localStorage.getItem('authToken') || '';
};

const getHeaders = () => {
  const token = getAuthToken();
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
};

const handleError = (error: any, defaultMessage: string = 'An error occurred') => {
  console.error('API Error:', error);
  if (error.response?.status === 401) {
    toast.error('Session expired. Please login again.');
    setTimeout(() => { window.location.href = '/login'; }, 2000);
    throw new Error('Unauthorized');
  }
  if (error.response?.status === 403) {
    const msg = error.response?.data?.message || 'Access forbidden';
    if (msg === 'ChatClosed') toast.error('This chat is read-only (order delivered/cancelled)');
    else toast.error(msg);
    throw new Error(msg);
  }
  toast.error(error.response?.data?.message || error.message || defaultMessage);
  throw new Error(error.response?.data?.message || error.message || defaultMessage);
};

export const getGroupsTab = async () => {
  try {
    const response = await fetch(`${GROUP_CHAT_BASE_URL}/groups-tab`, { method: 'GET', headers: getHeaders() });
    if (!response.ok) throw { response: { status: response.status, data: await response.json().catch(() => ({})) } };
    const data = await response.json();
    return data.items || [];
  } catch (error: any) {
    handleError(error, 'Failed to fetch groups');
    return [];
  }
};

export const getGroupDetails = async (groupChatId: string) => {
  try {
    const response = await fetch(`${GROUP_CHAT_BASE_URL}/group-chats/${groupChatId}/details`, { method: 'GET', headers: getHeaders() });
    if (!response.ok) throw { response: { status: response.status, data: await response.json().catch(() => ({})) } };
    const data = await response.json();
    return data.data || null;
  } catch (error: any) {
    handleError(error, 'Failed to fetch group details');
    return null;
  }
};

export const getOrderStatus = async (groupChatId: string) => {
  try {
    const response = await fetch(`${GROUP_CHAT_BASE_URL}/group-chats/${groupChatId}/order-status`, { method: 'GET', headers: getHeaders() });
    if (!response.ok) throw { response: { status: response.status, data: await response.json().catch(() => ({})) } };
    const data = await response.json();
    const apiData = data.data || null;
    if (apiData) {
      return {
        orderStatus: apiData.status || apiData.orderStatus,
        status: apiData.status,
        inputDisabled: apiData.inputDisabled ?? (apiData.status === 'Delivered' || apiData.status === 'Cancelled'),
      };
    }
    return null;
  } catch (error: any) {
    handleError(error, 'Failed to fetch order status');
    return null;
  }
};

export const getOnlinePresence = async (groupChatId: string) => {
  try {
    const response = await fetch(`${GROUP_CHAT_BASE_URL}/group-chats/${groupChatId}/presence`, { method: 'GET', headers: getHeaders() });
    if (!response.ok) throw { response: { status: response.status, data: await response.json().catch(() => ({})) } };
    const data = await response.json();
    return data.data?.onlineCount || 0;
  } catch (error: any) {
    console.error('Failed to fetch online presence:', error);
    return 0;
  }
};

export const getGroupMessages = async (groupChatId: string) => {
  try {
    const response = await fetch(`${GROUP_CHAT_BASE_URL}/group-chats/${groupChatId}/messages`, { method: 'GET', headers: getHeaders() });
    if (!response.ok) throw { response: { status: response.status, data: await response.json().catch(() => ({})) } };
    const data = await response.json();
    return data.data?.items || [];
  } catch (error: any) {
    handleError(error, 'Failed to fetch messages');
    return [];
  }
};

export const sendGroupMessage = async (
  groupChatId: string,
  text: string,
  media?: any[],
  replyMessageId?: string,
  mentionedRFQs?: Array<{ id: string; type: string }>,
  mentionedPOs?: Array<{ id: string; type: string }>
) => {
  try {
    const body: any = { content: { type: 'text', text } };
    if (media?.length) body.media = media;
    if (replyMessageId) body.replyMessageId = replyMessageId;
    if (mentionedRFQs?.length) body.mentionedRFQs = mentionedRFQs;
    if (mentionedPOs?.length) body.mentionedPOs = mentionedPOs;
    const response = await fetch(`${GROUP_CHAT_BASE_URL}/group-chats/${groupChatId}/messages`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(body) });
    if (response.status === 403) { toast.error('This chat is read-only now'); return null; }
    if (!response.ok) throw { response: { status: response.status, data: await response.json().catch(() => ({})) } };
    const data = await response.json();
    return data.data || null;
  } catch (error: any) {
    handleError(error, 'Failed to send message');
    return null;
  }
};

export const setMuteStatus = async (groupChatId: string, muted: boolean) => {
  try {
    const response = await fetch(`${GROUP_CHAT_BASE_URL}/group-chats/${groupChatId}/mute`, { method: 'POST', headers: getHeaders(), body: JSON.stringify({ muted }) });
    if (!response.ok) throw { response: { status: response.status, data: await response.json().catch(() => ({})) } };
    const data = await response.json();
    return data.muted ?? data.data?.muted ?? muted;
  } catch (error: any) {
    handleError(error, 'Failed to update mute status');
    return muted;
  }
};

export const clearGroupChat = async (groupChatId: string) => {
  try {
    const response = await fetch(`${GROUP_CHAT_BASE_URL}/group-chats/${groupChatId}/clear`, { method: 'POST', headers: getHeaders() });
    if (!response.ok) throw { response: { status: response.status, data: await response.json().catch(() => ({})) } };
    const data = await response.json();
    return data.success || false;
  } catch (error: any) {
    handleError(error, 'Failed to clear chat');
    return false;
  }
};

export interface ReportUserPayload {
  reportedUserId: string;
  reportedUserType: string;
  reason: string;
  concern: string;
  groupChatId: string;
}

export const reportUser = async (payload: ReportUserPayload) => {
  try {
    const response = await fetch(`${GROUP_CHAT_BASE_URL}/reports`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw { response: { status: response.status, data: await response.json().catch(() => ({})) } };
    }

    const data = await response.json();
    return data.data ?? data;
  } catch (error: any) {
    handleError(error, 'Failed to submit report');
    return null;
  }
};

/** Transform API group data for PPD (unreadCount.ppd) */
export const transformGroupData = (apiGroup: any) => {
  const isMuted = apiGroup.muted ?? apiGroup.mute ?? false;
  const normalizedOnlineCount = Number(apiGroup.onlineCount ?? apiGroup.onlineParticipantCount ?? 0);
  const rawParticipants = apiGroup.participants;
  let normalizedParticipants: any = rawParticipants || [];

  // Some responses omit seller/gox participant objects in the list payload.
  // Fill minimal display entries so group avatars remain role-consistent.
  if (rawParticipants && typeof rawParticipants === 'object' && !Array.isArray(rawParticipants)) {
    normalizedParticipants = { ...rawParticipants };

    const sellerName =
      normalizedParticipants?.seller?.businessName ||
      normalizedParticipants?.seller?.name ||
      normalizedParticipants?.seller?.fullName;
    if (!sellerName && apiGroup.primaryCounterparty) {
      normalizedParticipants.seller = {
        ...(normalizedParticipants.seller || {}),
        businessName: apiGroup.primaryCounterparty,
      };
    }

    const goxName =
      normalizedParticipants?.gox?.businessName ||
      normalizedParticipants?.gox?.name ||
      normalizedParticipants?.gox?.fullName;
    if (!goxName && apiGroup.goxName) {
      normalizedParticipants.gox = {
        ...(normalizedParticipants.gox || {}),
        businessName: apiGroup.goxName,
      };
    }
  }

  return {
    id: apiGroup.groupChatId,
    groupChatId: apiGroup.groupChatId,
    groupName: apiGroup.groupName,
    mainPOId: apiGroup.mainPoId,
    projectTitle: apiGroup.projectTitle,
    executionDirection: apiGroup.direction === 'OUTBOUND' ? 'Outbound' : 'Inbound',
    primaryCounterparty: apiGroup.primaryCounterparty,
    goxPartner: apiGroup.goxName,
    orderStatus: apiGroup.orderStatus,
    onlineParticipantCount: Number.isFinite(normalizedOnlineCount) ? normalizedOnlineCount : 0,
    isGroupChat: true,
    unreadCount: {
      buyer: 0,
      seller: 0,
      ppd: apiGroup.unreadCount || 0,
      transx: 0,
    },
    muted: {
      buyer: false,
      seller: false,
      ppd: isMuted,
      transx: false,
    },
    lastMessage: apiGroup.lastMessage ? {
      createdAt: apiGroup.lastMessage.createdAt,
      content: { text: apiGroup.lastMessage.text },
      sender: apiGroup.lastMessage.senderRole || 'buyer',
    } : undefined,
    participants: normalizedParticipants,
  };
};

export const transformMessageData = (apiMessage: any) => {
  const deliveryStatus = apiMessage.messageDeliveryStatus || 'SENT';
  const statusKey = deliveryStatus === 'READ' ? 'read' : deliveryStatus === 'DELIVERED' ? 'delivered' : 'sent';
  return {
    // Keep both keys separate: `_id` (Mongo ObjectId) is what the server keys
    // replies on; `id` (UUID) is used for local rendering/dedup/scroll.
    _id: apiMessage._id || null,
    id: apiMessage.id || apiMessage._id,
    sender: apiMessage.senderRole || apiMessage.sender || 'buyer',
    senderId: apiMessage.senderId || apiMessage.senderUserId || null,
    senderName: apiMessage.senderDisplayName,
    senderAvatar: apiMessage.senderAvatarUrl,
    content: apiMessage.content,
    media: apiMessage.media || [],
    createdAt: apiMessage.createdAt,
    updatedAt: apiMessage.updatedAt || apiMessage.createdAt,
    status: { status: statusKey, timestamp: apiMessage.updatedAt || apiMessage.createdAt, readBy: apiMessage.readBy },
    replyMessageId: apiMessage.replyMessageId || null,
    // Preserve the full replied-to object so group replies render as replies
    // (the chat renderer reads `message.replyMessage`). Group-only path.
    replyMessage: apiMessage.replyMessage || null,
    messageDeliveryStatus: apiMessage.messageDeliveryStatus,
    readBy: apiMessage.readBy,
    mentionedRFQs: apiMessage.mentionedRFQs,
    mentionedPOs: apiMessage.mentionedPOs,
  };
};

// Direct Chat types
export interface DirectChatItem {
  _id?: string;
  id: string;
  buyerId: string | null;
  sellerId: string | null;
  ppdId: string | null;
  transxId: string | null;
  receiverUser: { fullName: string; image?: string; isOnline?: boolean; lastSeen?: string } | null;
  lastMessage: { _id: string; id: string; chatId: string; sender: string; content: { type: string; text: string }; media?: any[]; productData?: any; createdAt: string; senderRole?: string; senderDisplayName?: string; senderAvatarUrl?: string } | null;
  unreadCount: { seller: number; ppd: number; transx: number; buyer: number };
  muted: { buyer: boolean; ppd: boolean; seller: boolean; transx: boolean };
  createdAt: string;
  updatedAt: string;
  isGroup?: boolean;
  isBlockedByMe?: boolean;
  blocked?: {
    buyer?: boolean;
    seller?: boolean;
    ppd?: boolean;
    transx?: boolean;
  };
}

export interface DirectChatsResponse {
  items: DirectChatItem[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface TransformedDirectChat {
  id: string;
  buyerId: string | null;
  sellerId: string | null;
  ppdId: string | null;
  transxId: string | null;
  receiverUser: { fullName: string; image?: string; isOnline?: boolean; lastSeen?: string } | null;
  lastMessage: { content: { text: string }; createdAt: string; sender: string; senderRole?: string; media?: any[]; productData?: any } | null;
  unreadCount: { buyer: number; seller: number; ppd: number; transx: number };
  muted: { buyer: boolean; seller: boolean; ppd: boolean; transx: boolean };
  isBlockedByMe: boolean;
  isBlockedByOther: boolean;
  createdAt: string;
  updatedAt: string;
}

export const getDirectChats = async (options: {
  page?: number;
  limit?: number;
  search?: string;
} = {}): Promise<DirectChatsResponse> => {
  const { page = 1, limit = 20, search = '' } = options;

  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (search.trim()) {
    params.append('search', search.trim());
  }

  try {
    const response = await fetch(`${GROUP_CHAT_BASE_URL}/list-chats?${params.toString()}`, {
      method: 'GET',
      headers: getHeaders(),
    });

    if (!response.ok) {
      throw { response: { status: response.status, data: await response.json().catch(() => ({})) } };
    }

    const data = await response.json();
    const totalPages = data.pagination?.totalPages || 1;
    const currentPage = data.pagination?.page || page;

    return {
      items: data.items || [],
      total: data.total || 0,
      page: currentPage,
      limit: data.pagination?.limit || limit,
      hasMore: currentPage < totalPages,
    };
  } catch (error: any) {
    handleError(error, 'Failed to fetch direct chats');
    return { items: [], total: 0, page: 1, limit: 20, hasMore: false };
  }
};

export const transformDirectChatData = (apiChat: DirectChatItem): TransformedDirectChat => {
  return {
    id: apiChat.id,
    buyerId: apiChat.buyerId || null,
    sellerId: apiChat.sellerId || null,
    ppdId: apiChat.ppdId || null,
    transxId: apiChat.transxId || null,
    receiverUser: apiChat.receiverUser ? {
      fullName: apiChat.receiverUser.fullName || 'User',
      image: apiChat.receiverUser.image || '',
      isOnline: apiChat.receiverUser.isOnline ?? false,
      lastSeen: apiChat.receiverUser.lastSeen,
    } : null,
    lastMessage: apiChat.lastMessage ? {
      content: { text: apiChat.lastMessage.content?.text || '' },
      createdAt: apiChat.lastMessage.createdAt,
      sender: apiChat.lastMessage.sender,
      senderRole: apiChat.lastMessage.senderRole,
      media: apiChat.lastMessage.media,
      productData: apiChat.lastMessage.productData,
    } : null,
    unreadCount: {
      buyer: apiChat.unreadCount?.buyer || 0,
      seller: apiChat.unreadCount?.seller || 0,
      ppd: apiChat.unreadCount?.ppd || 0,
      transx: apiChat.unreadCount?.transx || 0,
    },
    muted: {
      buyer: apiChat.muted?.buyer || false,
      seller: apiChat.muted?.seller || false,
      ppd: apiChat.muted?.ppd || false,
      transx: apiChat.muted?.transx || false,
    },
    // "Have I (PPD) blocked the counterparty" = my own role flag.
    isBlockedByMe: apiChat.blocked
      ? !!apiChat.blocked.ppd
      : (apiChat.isBlockedByMe ?? false),
    // "Has the counterparty blocked me" = any of the other roles' flags.
    isBlockedByOther: apiChat.blocked
      ? !!(apiChat.blocked.buyer || apiChat.blocked.seller || apiChat.blocked.transx)
      : false,
    createdAt: apiChat.createdAt || '',
    updatedAt: apiChat.updatedAt || '',
  };
};
