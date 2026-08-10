import { decryptAES256CBC, encryptAES256CBC } from './functions';
import {
  SOCKET_EVENTS,
  SOCKET_MESSAGE_EVENTS,
} from '../constants/socket_constant';
import { v4 as uuidv4 } from 'uuid';

export const initializeSocketListeners = (
  socket: any,
  type: any,
  setSecondaryList: React.Dispatch<React.SetStateAction<any[]>>
) => {
  if (!socket) return;
  //  Listen Different events based on DSR Use Cases Like create ,Delete and confirm Order
  const handleNewlyCreate = (data: any) => {
    if (type === 'List') {
      setSecondaryList((prevList) => [data, ...prevList]);
    }
  };

  const handleAuction = (data: any) => {
    if (type === 'List') {
      setSecondaryList((prevList: any) =>
        prevList?.map((item: any) => {
          if (item.id === data.orderId) {
            return {
              ...item,
              highestBid: data.bidPrice,
            };
          }
          return item;
        })
      );
    } else {
      setSecondaryList((prevList: any) => {
        // Check if the current list matches the orderId and update
        if (prevList?.id === data.orderId) {
          return {
            ...prevList,
            highestBid: data.bidPrice,
          };
        }
        // If no match, return the previous record as is
        return prevList;
      });
    }
  };

  const handleDelete = (data: any) => {
    if (type === 'List') {
      setSecondaryList((prevList) =>
        prevList.filter((order) => order?.id !== data?.orderId)
      );
    }
  };
  const handleConfirmOrder = (data: any) => {
    if (type === 'List') {
      setSecondaryList((prevList: any) =>
        prevList?.map((item: any) => {
          if (item.id === data.orderId) {
            return {
              ...item,
              status: data.status,
            };
          }
          return item;
        })
      );
    } else {
      setSecondaryList((prevList: any) => {
        // Check if the current list matches the orderId and update
        if (prevList?.id === data.orderId) {
          return {
            ...prevList,
            status: data.status,
          };
        }
        // If no match, return the previous record as is
        return prevList;
      });
    }
  };

  // Clear existing listeners
  socket.off(SOCKET_EVENTS.CREATE_SECONDARY_ORDER_EVENT, handleNewlyCreate);
  socket.off(SOCKET_EVENTS.AUCTION_EVENT, handleAuction);
  socket.off(SOCKET_EVENTS.DELETE_SECONDARY_ORDER_EVENT, handleDelete);
  socket.off(SOCKET_EVENTS.CONFIRM_SECONDARY_ORDER_EVENT, handleConfirmOrder);

  // Attach listeners
  socket.on(SOCKET_EVENTS.CREATE_SECONDARY_ORDER_EVENT, handleNewlyCreate);
  socket.on(SOCKET_EVENTS.AUCTION_EVENT, handleAuction);
  socket.on(SOCKET_EVENTS.DELETE_SECONDARY_ORDER_EVENT, handleDelete);
  socket.on(SOCKET_EVENTS.CONFIRM_SECONDARY_ORDER_EVENT, handleConfirmOrder);
  // Order create for Payx

  // Return a cleanup function
  return () => {
    socket.off(SOCKET_EVENTS.CREATE_SECONDARY_ORDER_EVENT);
    socket.off(SOCKET_EVENTS.AUCTION_EVENT);
    socket.off(SOCKET_EVENTS.DELETE_SECONDARY_ORDER_EVENT);
    socket.off(SOCKET_EVENTS?.CONFIRM_SECONDARY_ORDER_EVENT);
  };
};
/**
 * Every socket authenticated with the buyer's linked PayX account joins **one
 * room**, and the backend broadcasts to the room rather than to a socket. So this
 * client receives every `orderStatusUpdated` / `orderPurchased` / `orderFailed`
 * for that PayX account — including events caused by a payment started on the
 * Flutter app, or on another quote entirely.
 *
 * Hence: an incoming event means "something happened to this account", not "my
 * payment progressed". Every handler below is gated on the `rfqId || orderId`
 * key match before it is allowed to touch this screen's state.
 */
export type PayxTerminalKind = 'expired' | 'cancelled' | 'declined';

export type PayxEventHandlers = {
  /** A non-terminal `orderStatusUpdated` (i.e. PENDING) for this quote. */
  onPending?: (data: any) => void;
  /** EXPIRED / cancelled / DECLINE — close the waiting UI and re-derive state. */
  onTerminal?: (info: {
    kind: PayxTerminalKind;
    reason?: string;
    data: any;
  }) => void;
  /** `orderPurchased` for this quote. Fires twice on CRB — dedupe downstream. */
  onPurchased?: (data: any) => void;
  /** `orderAccepted` — the server-side accept worker finished. */
  onAccepted?: (data: any) => void;
  onError?: (data: any) => void;
};

const decryptPayxEvent = async (data: any) => {
  try {
    // `orderStatusUpdated` cancel payloads used to arrive as plaintext with an
    // `iv` attached, which made every client fail to decrypt and silently drop
    // them. That is fixed backend-side, but a payload without `data` can still
    // reach us, so fall back to the raw envelope rather than throwing.
    if (!data?.data) return data ?? null;
    const decrypted: any = await decryptAES256CBC(data?.data, data?.iv);
    if (!decrypted) return null;
    return JSON.parse(decrypted);
  } catch (err) {
    console.error('[payx] failed to decrypt event payload', err);
    return null;
  }
};

export const PayxSocketListeners = (
  socket: any,
  OrderId: any,
  rfqId:any,
  amount: any,
  createdAt?: any,
  PayxExtraBody?:any,
  setPayxResponse?:any,
  handlers?: PayxEventHandlers
) => {
  if (!socket) return;

  // The key the backend dedupes on, built from exactly the values we are about to
  // send in `orderCreate`. Matching on `rfqId` alone silently ignores our own
  // event on GoX/TransX, where `rfqId` and `orderId` hold different ids.
  const screenKey = rfqId || OrderId;

  /**
   * Two different payments for two different quotes can be in flight on one PayX
   * account, so never assume the next event is ours. When the payload carries no
   * usable key at all we let it through — dropping it would break the CRB
   * `orderPurchased` payloads that only carry a transaction id.
   */
  const belongsToThisScreen = (payload: any) => {
    const eventKey = payload?.rfqId || payload?.orderId;
    if (!eventKey || !screenKey) return true;
    if (String(eventKey) === String(screenKey)) return true;
    // `orderAccepted` / `orderFailed` carry `quoteId` explicitly as well.
    if (payload?.quoteId && String(payload.quoteId) === String(screenKey)) {
      return true;
    }
    return false;
  };

  const erroHandle = async (data: any) => {
    const payload = await decryptPayxEvent(data);
    console.log('[payx] error', payload ?? data);
    handlers?.onError?.(payload ?? data);
  };

  const handleOrderStatusUpdated = async (data: any) => {
    const NewData = await decryptPayxEvent(data);
    if (!NewData) return;
    if (!belongsToThisScreen(NewData)) return;

    // The expiry cron emits 'EXPIRED' (uppercase) while the cancel path emits
    // lowercase, so compare case-insensitively or one casing is always missed.
    const status = String(NewData?.status ?? '').trim().toUpperCase();

    if (status === 'EXPIRED') {
      handlers?.onTerminal?.({ kind: 'expired', data: NewData });
      return;
    }
    if (status === 'CANCELLED' || status === 'CANCELED') {
      handlers?.onTerminal?.({ kind: 'cancelled', data: NewData });
      return;
    }
    if (status === 'DECLINE' || status === 'DECLINED' || status === 'FAILED') {
      handlers?.onTerminal?.({
        kind: 'declined',
        reason: NewData?.reason,
        data: NewData,
      });
      return;
    }

    // Adopt a `transactionId` we did not create: the buyer may have started this
    // payment on the Flutter app, and the backend now returns that same in-flight
    // payment rather than creating a second one.
    setPayxResponse?.(NewData);
    handlers?.onPending?.(NewData);
  };

  const handleOrderPurchase = async (data: any) => {
    const NewData = await decryptPayxEvent(data);
    if (!NewData) return;
    if (!belongsToThisScreen(NewData)) return;
    setPayxResponse?.(NewData);
    handlers?.onPurchased?.(NewData);
  };

  const handleOrderFailed = async (data: any) => {
    const NewData = await decryptPayxEvent(data);
    if (!NewData) return;
    if (!belongsToThisScreen(NewData)) return;
    handlers?.onTerminal?.({
      kind: 'declined',
      reason: NewData?.reason,
      data: NewData,
    });
  };

  const handleOrderAccepted = async (data: any) => {
    const NewData = await decryptPayxEvent(data);
    if (!NewData) return;
    if (!belongsToThisScreen(NewData)) return;
    handlers?.onAccepted?.(NewData);
  };

  const requestId = uuidv4();
  const orderData = {
    orderId: OrderId,
    rfqId:rfqId,
    amount: amount,
    currency: 'USD',
    createdAt: createdAt,
    extraParams:PayxExtraBody

  };
  // Clear existing listeners
  socket.off(SOCKET_EVENTS.PAYX_STATUS);
  socket.off(SOCKET_EVENTS.PAYX_ERROR);
  socket.off(SOCKET_EVENTS.PAYX_ORDER_PURCHASE);
  socket.off(SOCKET_EVENTS.PAYX_ORDER_FAILED);
  socket.off(SOCKET_EVENTS.PAYX_ORDER_ACCEPTED);

  // Attach listeners.
  // Keep emitting `orderCreate` exactly as before: duplicate prevention is
  // server-side (find-or-create + re-emit) and is race-free on its own. A
  // client-side pre-check cannot help — two clients always race between the
  // check and the emit.
  socket.emit(SOCKET_EVENTS.ORDER_CREATE, {
    encOrderData: encryptAES256CBC(orderData)?.encryptedData,
    requestId: requestId,
  });
  socket.on(SOCKET_EVENTS.PAYX_ERROR, erroHandle);
  socket.on(SOCKET_EVENTS.PAYX_STATUS, handleOrderStatusUpdated);
  socket.on(SOCKET_EVENTS.PAYX_ORDER_PURCHASE,handleOrderPurchase);
  socket.on(SOCKET_EVENTS.PAYX_ORDER_FAILED, handleOrderFailed);
  socket.on(SOCKET_EVENTS.PAYX_ORDER_ACCEPTED, handleOrderAccepted);

  // Return a cleanup function. Remove by handler reference so a re-run of the
  // effect cannot tear down a listener another mount just attached.
  return () => {
    socket.off(SOCKET_EVENTS.PAYX_STATUS, handleOrderStatusUpdated);
    socket.off(SOCKET_EVENTS.PAYX_ERROR, erroHandle);
    socket.off(SOCKET_EVENTS.PAYX_ORDER_PURCHASE, handleOrderPurchase);
    socket.off(SOCKET_EVENTS.PAYX_ORDER_FAILED, handleOrderFailed);
    socket.off(SOCKET_EVENTS.PAYX_ORDER_ACCEPTED, handleOrderAccepted);
  };
};
export const MessageSocketListener = (
  socket: any,
  setChatList: any,
  setloading: any,
  setMessageList: any,
  getSelectedUserId: () => string | null
) => {
  if (!socket) return;

  // Function to handle list chat event
  const handleListChat = (data: any) => {
    const updatedList = [...(data?.items || [])]
      .map((chat: any) => ({
        ...chat,
        isBlockedByMe: chat.blocked
          ? !!chat.blocked.buyer
          : (chat.isBlockedByMe ?? false),
        isBlockedByOther: chat.blocked
          ? !!(chat.blocked.seller || chat.blocked.ppd || chat.blocked.transx)
          : (chat.isBlockedByOther ?? false),
      }))
      .sort((a: any, b: any) => {
      const dateA = new Date(a.lastMessage?.createdAt || 0).getTime();
      const dateB = new Date(b.lastMessage?.createdAt || 0).getTime();
      return dateB - dateA; // Sort descending (latest first)
    });
    if (updatedList.length > 0) {
      updatedList[0] = {
        ...updatedList[0],
        unreadCount: {
          ...updatedList[0].unreadCount,
          buyer: 0,
        },
      };
    }
    setChatList(updatedList);
    setloading(false);
  };
  // Function to handle New Message event
  const handleNewMessae = (data: any) => {
    const newMsg = data?.data;
    const openChatId = getSelectedUserId();
    setChatList((prevChats: any[]) => {
      // Check if chat already exists
      const existingChat = prevChats?.find(
        (chat) => chat?.id === newMsg?.chatId
      );

      if (existingChat) {
        // Update existing chat
        const updatedChats = prevChats?.map((chat) => {
          if (chat?.id === newMsg?.chatId) {
            // Check if chat is muted for buyer
            const isMuted = chat?.muted?.buyer || false;
            
            return {
              ...chat,
              lastMessage: newMsg,
              unreadCount: {
                ...chat?.unreadCount,
                buyer:
                  openChatId === newMsg?.chatId || isMuted
                    ? 0
                    : (chat?.unreadCount?.buyer || 0) + 1,
              },
            };
          }
          return chat;
        });
        // Move the updated chat to the top
        const updatedChat = updatedChats?.find(
          (chat) => chat?.id === newMsg?.chatId
        );
        const otherChats = updatedChats?.filter(
          (chat) => chat?.id !== newMsg?.chatId
        );
        return updatedChat ? [updatedChat, ...otherChats] : updatedChats;
      } else {
        // Create new chat entry for unknown chatId
        const newChat = {
          id: newMsg?.chatId,
          buyerId: newMsg?.buyerId || null,
          sellerId: newMsg?.sellerId || null,
          ppdId: newMsg?.ppdId || null,
          transxId: newMsg?.transxId || null,
          updatedAt: newMsg?.createdAt || new Date().toISOString(),
          chatMessageId: newMsg?.id || '',
          receiverUser: {
            image:
              newMsg?.senderUser?.image ||
              'https://icons.veryicon.com/png/o/internet--web/prejudice/user-128.png',
            fullName: newMsg?.senderUser?.fullName || 'Unknown User',
          },
          muted: { buyer: false, seller: false, ppd: false, transx: false },
          lastMessage: newMsg,
          unreadCount: {
            buyer: openChatId === newMsg?.chatId ? 0 : 1,
            seller: 0,
            ppd: 0,
            transx: 0,
          },
        };
        return [newChat, ...prevChats];
      }
    });
    if (setMessageList && openChatId === newMsg?.chatId) {
      // The socket `newMessage` payload carries the server `id` (UUID) but NOT the
      // Mongo `_id`, and the reply endpoint keys `replyMessageId` on `_id`. So do
      // NOT append the id-only payload (replying to it sends a bad id the server
      // rejects); refetch the thread (joinGroup -> userMessages) so the message
      // enters the list WITH its `_id`.
      if (newMsg?.chatId) {
        socket.emit(SOCKET_MESSAGE_EVENTS.JOIN_GROUP, { chatId: newMsg.chatId });
      }
    }
  };
  // Attach listeners
  socket.emit(SOCKET_MESSAGE_EVENTS.SEARCH_CHAT);
  socket.on(SOCKET_MESSAGE_EVENTS.LIST_CHAT, handleListChat);
  socket.on(SOCKET_MESSAGE_EVENTS.NEW_MESSAGE, handleNewMessae);

  // Return a cleanup function
  return () => {
    socket.off(SOCKET_MESSAGE_EVENTS.LIST_CHAT, handleListChat);
    socket.off(SOCKET_MESSAGE_EVENTS.NEW_MESSAGE, handleNewMessae);
  };
};
export const UnReadCountListener = (socket: any, setUnreadCount: any) => {
  if (!socket) return;
  //function to handle Unread COunt
  const handleUnReadCount = (data: any) => {
    if (data?.success) {
      setUnreadCount(data?.total);
    }
  };
  socket.on(SOCKET_MESSAGE_EVENTS.UNREAD_COUNT, handleUnReadCount);
  // Return a cleanup function
  return () => {
    socket.off(SOCKET_MESSAGE_EVENTS.UNREAD_COUNT, handleUnReadCount);
  };
};
