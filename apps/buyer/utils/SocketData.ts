import { decryptAES256CBC, encryptAES256CBC } from './functions';
import {
  PAYX_PURCHASE,
  SOCKET_EVENTS,
  SOCKET_MESSAGE_EVENTS,
} from '../constants/socket_constant';
import { v4 as uuidv4 } from 'uuid';
import { payxError, payxLog } from './payx-log';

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
  /**
   * `orderPurchased` at stage INITIATED — money taken, `paymentId` present.
   * Only this stage reaches here, so it fires once per payment.
   */
  onPurchased?: (data: any) => void;
  /**
   * `orderPurchased` at stage ESCROWED — advisory settlement confirmation with
   * no `paymentId`. Not actionable; use it to re-read the server, nothing else.
   */
  onSettled?: (data: any) => void;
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
    payxError('failed to decrypt event payload', err);
    return null;
  }
};

/** The two ids a screen owns — exactly what it sends in `orderCreate`. */
export type PayxScreenKeys = {
  rfqId?: any;
  orderId?: any;
};

/**
 * Attach the server→client PayX listeners, and nothing else.
 *
 * Kept separate from `emitOrderCreate` because the two have very different
 * lifetimes. Emitting starts a payment, so it belongs to the moment the buyer
 * presses Pay. Listening has to outlive that by a wide margin:
 *
 *   - `orderAccepted` is emitted when the server-side accept worker finishes.
 *     Observed at ~1s after `orderPurchased` on TransX, but long enough on
 *     Seller to cross a page navigation. It is also self-sufficient — it arrives
 *     whether or not this client ever saw `orderPurchased`.
 *   - `orderFailed` on a failed accept is sent only after the server stops
 *     retrying, so its delay is unbounded.
 *
 * Binding these for the lifetime of the payment dialog — which `orderPurchased`
 * closes about two seconds after it arrives — means the events most likely to be
 * late are the ones listened for the shortest time. Bind on mount instead.
 */
export const bindPayxListeners = (
  socket: any,
  keys: PayxScreenKeys,
  setPayxResponse?: any,
  handlers?: PayxEventHandlers
) => {
  if (!socket) return;

  /**
   * Both ids this screen owns. The dedupe key above collapses them to one value
   * because that is what the server keys on — but an inbound event must be
   * tested against BOTH, because the events do not all carry the same fields:
   *
   *   orderStatusUpdated  echoes the whole order → has rfqId AND orderId
   *   orderFailed         has rfqId, orderId, quoteId
   *   orderAccepted       has rfqId, orderId, quoteId
   *   orderPurchased      has ONLY orderId — no rfqId at all (§4.3)
   *
   * So on Seller/PPD, where the dedupe key resolves to `rfqId`, comparing
   * `orderPurchased` against it alone never matches and the buyer's own
   * completed payment is discarded as belonging to another quote. The visible
   * symptom is a waiting dialog that never closes over a payment that succeeded.
   */
  const screenKeys = new Set(
    [keys?.rfqId, keys?.orderId]
      .filter(Boolean)
      .map((value: any) => String(value))
  );

  /**
   * Two different payments for two different quotes can be in flight on one PayX
   * account, so never assume the next event is ours. When the payload carries no
   * usable key at all we let it through — dropping it would break the CRB
   * `orderPurchased` payloads that only carry a transaction id.
   */
  const belongsToThisScreen = (payload: any) => {
    const candidates = [payload?.rfqId, payload?.orderId, payload?.quoteId]
      .filter(Boolean)
      .map((value: any) => String(value));
    if (!candidates.length || !screenKeys.size) return true;
    return candidates.some((candidate) => screenKeys.has(candidate));
  };

  /**
   * Every inbound event goes through here first, so the log shows what the room
   * broadcast, not only what this screen chose to act on. A payment that appears
   * to do nothing is usually one whose events were all for another quote.
   */
  const receive = (event: string, payload: any) => {
    const mine = belongsToThisScreen(payload);
    payxLog(`<- ${event}${mine ? '' : ' (other quote, ignored)'}`, {
      screenKeys: Array.from(screenKeys),
      eventRfqId: payload?.rfqId ?? null,
      eventOrderId: payload?.orderId ?? null,
      quoteId: payload?.quoteId ?? null,
      status: payload?.status ?? payload?.orderStatus ?? null,
      transactionId: payload?.transactionId ?? payload?.payxTransactionId ?? null,
    });
    return mine;
  };

  const erroHandle = async (data: any) => {
    const payload = await decryptPayxEvent(data);
    payxError('<- error', payload ?? data);
    handlers?.onError?.(payload ?? data);
  };

  const handleOrderStatusUpdated = async (data: any) => {
    const NewData = await decryptPayxEvent(data);
    if (!NewData) return;
    if (!receive(SOCKET_EVENTS.PAYX_STATUS, NewData)) return;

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

  /**
   * `orderPurchased`. The payload now identifies itself (`event`, `success`) and
   * says which half of the CRB pair it is (`paymentStage`).
   *
   * Splitting on `paymentStage` is what turns the double-fire from something we
   * guess at into something we read: ESCROWED is filtered out here, so the
   * accept path downstream sees exactly one event per payment and cannot send an
   * `undefined` paymentId (ESCROWED carries none).
   *
   * All three fields are absent until PayX ships §4.3, so a payload with no
   * `event` and no `paymentStage` must stay actionable — otherwise this change
   * breaks the flow on every environment PayX has not deployed to yet.
   */
  const handleOrderPurchase = async (data: any) => {
    const NewData = await decryptPayxEvent(data);
    if (!NewData) return;
    if (!receive(SOCKET_EVENTS.PAYX_ORDER_PURCHASE, NewData)) return;

    // The three §4.3 fields decide everything below, and they are absent until
    // PayX deploys — so log what actually arrived before branching on it.
    payxLog('orderPurchased contract fields', {
      event: NewData?.event ?? '(absent)',
      success: NewData?.success ?? '(absent)',
      paymentStage: NewData?.paymentStage ?? '(absent)',
      paymentId: NewData?.paymentId ?? null,
      plaidTransactionId: NewData?.plaidTransactionId ?? null,
    });

    // An explicit failure is a terminal outcome, not a purchase. Without this
    // the waiting dialog sits on the spinner until the 11-minute backstop.
    if (NewData?.success === false) {
      handlers?.onTerminal?.({
        kind: 'declined',
        reason: NewData?.reason || NewData?.error,
        data: NewData,
      });
      return;
    }

    // Only meaningful once the field exists; an unknown `event` on a payload
    // that does carry one is not ours to act on.
    const event = String(NewData?.event ?? '').trim().toUpperCase();
    if (event && event !== PAYX_PURCHASE.EVENT) {
      payxLog('orderPurchased dropped — unrecognised event', { event });
      return;
    }

    const stage = String(NewData?.paymentStage ?? '').trim().toUpperCase();
    if (stage && stage !== PAYX_PURCHASE.STAGE_INITIATED) {
      payxLog('orderPurchased is advisory — refresh only, no accept', { stage });
      handlers?.onSettled?.(NewData);
      return;
    }

    payxLog('orderPurchased actionable — accept may proceed', {
      stage: stage || '(absent, treated as initiated)',
      paymentId: NewData?.paymentId ?? null,
    });
    setPayxResponse?.(NewData);
    handlers?.onPurchased?.(NewData);
  };

  const handleOrderFailed = async (data: any) => {
    const NewData = await decryptPayxEvent(data);
    if (!NewData) return;
    if (!receive(SOCKET_EVENTS.PAYX_ORDER_FAILED, NewData)) return;
    handlers?.onTerminal?.({
      kind: 'declined',
      reason: NewData?.reason,
      data: NewData,
    });
  };

  const handleOrderAccepted = async (data: any) => {
    const NewData = await decryptPayxEvent(data);
    if (!NewData) return;
    if (!receive(SOCKET_EVENTS.PAYX_ORDER_ACCEPTED, NewData)) return;
    payxLog('server-side accept finished', {
      accepted: NewData?.accepted,
      poId: NewData?.poId ?? null,
      error: NewData?.error ?? null,
    });
    handlers?.onAccepted?.(NewData);
  };

  payxLog('listeners bound', { screenKeys: Array.from(screenKeys) });
  socket.on(SOCKET_EVENTS.PAYX_ERROR, erroHandle);
  socket.on(SOCKET_EVENTS.PAYX_STATUS, handleOrderStatusUpdated);
  socket.on(SOCKET_EVENTS.PAYX_ORDER_PURCHASE, handleOrderPurchase);
  socket.on(SOCKET_EVENTS.PAYX_ORDER_FAILED, handleOrderFailed);
  socket.on(SOCKET_EVENTS.PAYX_ORDER_ACCEPTED, handleOrderAccepted);

  // Remove by handler reference only. The previous version also ran unqualified
  // `socket.off(EVENT)` calls before attaching, which drop EVERY handler for
  // that event — including ones belonging to another mounted screen. With two
  // screens alive at once that silently deafened one of them.
  return () => {
    payxLog('listeners released', { screenKeys: Array.from(screenKeys) });
    socket.off(SOCKET_EVENTS.PAYX_STATUS, handleOrderStatusUpdated);
    socket.off(SOCKET_EVENTS.PAYX_ERROR, erroHandle);
    socket.off(SOCKET_EVENTS.PAYX_ORDER_PURCHASE, handleOrderPurchase);
    socket.off(SOCKET_EVENTS.PAYX_ORDER_FAILED, handleOrderFailed);
    socket.off(SOCKET_EVENTS.PAYX_ORDER_ACCEPTED, handleOrderAccepted);
  };
};

/**
 * Start a payment. Separate from `bindPayxListeners` so that listening does not
 * require paying — see that function's note on lifetimes.
 *
 * Duplicate prevention stays server-side (find-or-create + re-emit) and is
 * race-free on its own. Never add a client-side pre-check: two clients always
 * race between the check and the emit.
 */
export const emitOrderCreate = (
  socket: any,
  order: {
    orderId?: any;
    rfqId?: any;
    amount?: any;
    createdAt?: any;
    extraParams?: any;
  }
) => {
  if (!socket) return;

  const requestId = uuidv4();
  // Field set and order follow the agreed `orderCreate` payload exactly. No
  // `status` — the server assigns it; sending one is not part of the contract.
  const orderData = {
    rfqId: order?.rfqId,
    orderId: order?.orderId,
    amount: order?.amount,
    currency: 'USD',
    createdAt: order?.createdAt,
    extraParams: order?.extraParams,
  };

  // The plaintext, before AES-256-CBC — the wire payload is opaque, so this is
  // the only chance to see what the dedupe key and amounts actually were.
  payxLog('-> orderCreate', {
    requestId,
    dedupeKey: order?.rfqId || order?.orderId,
    // The whole plaintext. The wire payload is AES-encrypted, so when the server
    // answers `Invalid Data` this is the only place the rejected fields are
    // visible — logging a summary meant guessing at which one was wrong.
    orderData,
  });
  socket.emit(SOCKET_EVENTS.ORDER_CREATE, {
    encOrderData: encryptAES256CBC(orderData)?.encryptedData,
    requestId: requestId,
  });
  return requestId;
};

/**
 * Bind + emit in one call, with the original argument order.
 *
 * Retained unchanged for the six screens that still pay this way. New code
 * should call `bindPayxListeners` on mount and `emitOrderCreate` on Pay, so a
 * late `orderAccepted` is not missed.
 */
export const PayxSocketListeners = (
  socket: any,
  OrderId: any,
  rfqId: any,
  amount: any,
  createdAt?: any,
  PayxExtraBody?: any,
  setPayxResponse?: any,
  handlers?: PayxEventHandlers
) => {
  if (!socket) return;

  // Bind before emitting: the reverse can drop a response that arrives between
  // the emit and the first `socket.on`.
  const cleanup = bindPayxListeners(
    socket,
    { rfqId, orderId: OrderId },
    setPayxResponse,
    handlers
  );
  emitOrderCreate(socket, {
    orderId: OrderId,
    rfqId,
    amount,
    createdAt,
    extraParams: PayxExtraBody,
  });
  return cleanup;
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
            // `newMessage` also fires for the buyer's own outgoing message — sending
            // must not add to our own unread count.
            const isOwnMessage =
              newMsg?.sender === 'buyer' || newMsg?.senderRole === 'buyer';
            const currentUnreadCount = chat?.unreadCount?.buyer || 0;

            return {
              ...chat,
              lastMessage: newMsg,
              unreadCount: {
                ...chat?.unreadCount,
                buyer: isOwnMessage
                  ? currentUnreadCount
                  : openChatId === newMsg?.chatId || isMuted
                  ? 0
                  : currentUnreadCount + 1,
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
            buyer:
              openChatId === newMsg?.chatId ||
              newMsg?.sender === 'buyer' ||
              newMsg?.senderRole === 'buyer'
                ? 0
                : 1,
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
// The `unReadCount` socket payload is not used as a badge value any more: it pushed a
// stale/scoped total (e.g. 0 right after a chat was opened) over the correct count. The
// badges now live in `useMessageUnreadCount`, which uses the event only as a signal to
// re-read the GraphQL `unreadCount` query.
