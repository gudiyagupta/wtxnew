import { payxError, payxLog } from './payx-log';

/**
 * PayX socket wiring for the **tracker purchase** flow (Seller / PPD → WTX
 * Admin). The RFQ flow lives in the buyer app and is deliberately not shared:
 * the two differ structurally (see below), and merging them would mean a
 * conditional on every branch.
 *
 * How tracker differs from RFQ:
 *
 *   - the order already exists when the socket opens (`orderTrackerInBulk` runs
 *     first), so there is nothing to create afterwards;
 *   - `rfqId` is always `''`, so the dedupe key is the tracker order id;
 *   - **`orderAccepted` never fires** — it is RFQ-only and is not bound here;
 *   - the backend advances the order on CRB settlement, so no client mutation
 *     completes the payment.
 */

export const PAYX_TRACKER_EVENTS = {
  ORDER_CREATE: 'orderCreate',
  ERROR: 'error',
  STATUS: 'orderStatusUpdated',
  ORDER_PURCHASE: 'orderPurchased',
  ORDER_FAILED: 'orderFailed',
};

/**
 * `orderPurchased` payload contract.
 *
 * Match on `event` + `success`, never on the outer `message` string: that text
 * is kept unchanged only for back-compat and is not part of the contract.
 *
 * `paymentStage` is what makes the CRB double-fire legible — the event fires
 * twice because there are two stages, not because it is redelivered:
 *   INITIATED — money taken. The actionable one, and the ONLY stage carrying
 *               `paymentId`.
 *   ESCROWED  — advisory settlement confirmation. No `paymentId`.
 */
export const PAYX_PURCHASE = {
  EVENT: 'ORDER_PURCHASED',
  STAGE_INITIATED: 'INITIATED',
  STAGE_ESCROWED: 'ESCROWED',
};

export type PayxTerminalKind = 'expired' | 'cancelled' | 'declined';

export type PayxTrackerHandlers = {
  /** A non-terminal `orderStatusUpdated` (i.e. pending) for this order. */
  onPending?: (data: any) => void;
  /** EXPIRED / cancelled / DECLINE — close the waiting UI and re-derive state. */
  onTerminal?: (info: {
    kind: PayxTerminalKind;
    reason?: string;
    data: any;
  }) => void;
  /** `orderPurchased` at stage INITIATED — money taken, `paymentId` present. */
  onPurchased?: (data: any) => void;
  /** `orderPurchased` at stage ESCROWED — advisory. Refresh only. */
  onSettled?: (data: any) => void;
  onError?: (data: any) => void;
};

/** Crypto is injected: seller and ppd have their own, and they differ. */
export type PayxCrypto = {
  decrypt: (body: string, iv: any) => Promise<string | null> | string | null;
  encrypt: (payload: any) => { encryptedData?: string } | undefined | null;
};

const decryptPayxEvent = async (data: any, crypto: PayxCrypto) => {
  try {
    // A payload without `data` can still reach us (some paths send plaintext),
    // so fall back to the raw envelope rather than throwing.
    if (!data?.data) return data ?? null;
    const decrypted: any = await crypto.decrypt(data?.data, data?.iv);
    if (!decrypted) return null;
    return JSON.parse(decrypted);
  } catch (err) {
    // Previously this was a bare `JSON.parse` on a possibly-null decrypt result,
    // which threw and killed the handler silently.
    payxError('failed to decrypt event payload', err);
    return null;
  }
};

/**
 * Attach the server→client listeners, and nothing else.
 *
 * Kept separate from `emitOrderCreate` because the two have very different
 * lifetimes. Emitting starts a payment, so it belongs to the moment the user
 * presses Buy. Listening has to outlive that: a terminal event can arrive after
 * the dialog closes, and binding it to the dialog means the events most likely
 * to be late are listened for the shortest time. Bind on mount instead.
 *
 * `orderId` is the tracker order id returned by `orderTrackerInBulk` — the same
 * value sent in `orderCreate`, and therefore the key every inbound event is
 * matched against.
 */
export const bindPayxTrackerListeners = (
  socket: any,
  orderId: any,
  crypto: PayxCrypto,
  handlers?: PayxTrackerHandlers
) => {
  if (!socket) return;

  const screenKey = orderId ? String(orderId) : '';

  /**
   * Every socket authenticated with the same PayX account joins ONE room, and
   * the backend broadcasts to the room rather than to a socket. So this client
   * receives every event for that account — including payments started in the
   * Flutter app, or for a different tracker order entirely.
   *
   * An event without any usable key is let through: dropping it would discard
   * payloads that only carry a transaction id.
   */
  const belongsToThisScreen = (payload: any) => {
    const candidates = [payload?.rfqId, payload?.orderId, payload?.quoteId]
      .filter(Boolean)
      .map((value: any) => String(value));
    if (!candidates.length || !screenKey) return true;
    return candidates.includes(screenKey);
  };

  /**
   * Every inbound event passes through here first, so the log shows what the
   * room broadcast, not only what this screen acted on. A payment that appears
   * to do nothing is usually one whose events were all for another order.
   */
  const receive = (event: string, payload: any) => {
    const mine = belongsToThisScreen(payload);
    payxLog(`<- ${event}${mine ? '' : ' (other order, ignored)'}`, {
      screenKey,
      eventRfqId: payload?.rfqId ?? null,
      eventOrderId: payload?.orderId ?? null,
      status: payload?.status ?? payload?.orderStatus ?? null,
      transactionId:
        payload?.transactionId ?? payload?.payxTransactionId ?? null,
    });
    return mine;
  };

  const handleError = async (data: any) => {
    const payload = await decryptPayxEvent(data, crypto);
    payxError('<- error', payload ?? data);
    handlers?.onError?.(payload ?? data);
  };

  const handleOrderStatusUpdated = async (data: any) => {
    const parsed = await decryptPayxEvent(data, crypto);
    if (!parsed) return;
    if (!receive(PAYX_TRACKER_EVENTS.STATUS, parsed)) return;

    // The expiry cron emits 'EXPIRED' (uppercase) while the cancel path emits
    // lowercase, so compare case-insensitively or one casing is always missed.
    const status = String(parsed?.status ?? '').trim().toUpperCase();

    if (status === 'EXPIRED') {
      handlers?.onTerminal?.({ kind: 'expired', data: parsed });
      return;
    }
    if (status === 'CANCELLED' || status === 'CANCELED') {
      handlers?.onTerminal?.({ kind: 'cancelled', data: parsed });
      return;
    }
    if (status === 'DECLINE' || status === 'DECLINED' || status === 'FAILED') {
      handlers?.onTerminal?.({
        kind: 'declined',
        reason: parsed?.reason,
        data: parsed,
      });
      return;
    }

    handlers?.onPending?.(parsed);
  };

  /**
   * `orderPurchased`. All three §4.3 fields are absent until PayX deploys, so a
   * payload with no `event` and no `paymentStage` must stay actionable —
   * otherwise this breaks on every environment PayX has not deployed to yet.
   */
  const handleOrderPurchase = async (data: any) => {
    const parsed = await decryptPayxEvent(data, crypto);
    if (!parsed) return;
    if (!receive(PAYX_TRACKER_EVENTS.ORDER_PURCHASE, parsed)) return;

    payxLog('orderPurchased contract fields', {
      event: parsed?.event ?? '(absent)',
      success: parsed?.success ?? '(absent)',
      paymentStage: parsed?.paymentStage ?? '(absent)',
      paymentId: parsed?.paymentId ?? null,
    });

    // An explicit failure is a terminal outcome, not a purchase.
    if (parsed?.success === false) {
      handlers?.onTerminal?.({
        kind: 'declined',
        reason: parsed?.reason || parsed?.error,
        data: parsed,
      });
      return;
    }

    const event = String(parsed?.event ?? '').trim().toUpperCase();
    if (event && event !== PAYX_PURCHASE.EVENT) {
      payxLog('orderPurchased dropped — unrecognised event', { event });
      return;
    }

    const stage = String(parsed?.paymentStage ?? '').trim().toUpperCase();
    if (stage && stage !== PAYX_PURCHASE.STAGE_INITIATED) {
      payxLog('orderPurchased is advisory — refresh only', { stage });
      handlers?.onSettled?.(parsed);
      return;
    }

    payxLog('orderPurchased actionable', {
      stage: stage || '(absent, treated as initiated)',
      paymentId: parsed?.paymentId ?? null,
    });
    handlers?.onPurchased?.(parsed);
  };

  const handleOrderFailed = async (data: any) => {
    const parsed = await decryptPayxEvent(data, crypto);
    if (!parsed) return;
    if (!receive(PAYX_TRACKER_EVENTS.ORDER_FAILED, parsed)) return;
    handlers?.onTerminal?.({
      kind: 'declined',
      reason: parsed?.reason,
      data: parsed,
    });
  };

  payxLog('tracker listeners bound', { screenKey });
  socket.on(PAYX_TRACKER_EVENTS.ERROR, handleError);
  socket.on(PAYX_TRACKER_EVENTS.STATUS, handleOrderStatusUpdated);
  socket.on(PAYX_TRACKER_EVENTS.ORDER_PURCHASE, handleOrderPurchase);
  socket.on(PAYX_TRACKER_EVENTS.ORDER_FAILED, handleOrderFailed);
  // `orderAccepted` is deliberately NOT bound — RFQ only, never fires here.

  // Remove by handler reference only. A bare `socket.off(EVENT)` drops EVERY
  // handler for that event, including ones belonging to another mounted screen.
  return () => {
    payxLog('tracker listeners released', { screenKey });
    socket.off(PAYX_TRACKER_EVENTS.ERROR, handleError);
    socket.off(PAYX_TRACKER_EVENTS.STATUS, handleOrderStatusUpdated);
    socket.off(PAYX_TRACKER_EVENTS.ORDER_PURCHASE, handleOrderPurchase);
    socket.off(PAYX_TRACKER_EVENTS.ORDER_FAILED, handleOrderFailed);
  };
};

/**
 * Start a tracker payment.
 *
 * Duplicate prevention stays server-side (find-or-create + re-emit) and is
 * race-free on its own. Never add a client-side pre-check: two clients always
 * race between the check and the emit.
 */
export const emitTrackerOrderCreate = (
  socket: any,
  crypto: PayxCrypto,
  order: {
    orderId?: any;
    amount?: any;
    createdAt?: any;
    extraParams?: any;
  },
  requestId: string
) => {
  if (!socket) return;

  // `rfqId` is always empty for tracker, so the server's `rfqId || orderId`
  // dedupe key resolves to the tracker order id.
  const orderData = {
    rfqId: '',
    orderId: order?.orderId,
    amount: order?.amount,
    currency: 'USD',
    createdAt: order?.createdAt,
    extraParams: order?.extraParams,
  };

  const encrypted = crypto.encrypt(orderData)?.encryptedData;
  if (!encrypted) {
    // Emitting an unencrypted payload is rejected server-side as invalid data;
    // failing loudly here beats a silent "nothing happened".
    payxError('encryption failed — orderCreate not emitted', { orderData });
    return;
  }

  // The plaintext, before AES-256-CBC — the wire payload is opaque, so this is
  // the only chance to see what was actually sent.
  payxLog('-> orderCreate', { requestId, orderData });
  socket.emit(PAYX_TRACKER_EVENTS.ORDER_CREATE, {
    encOrderData: encrypted,
    requestId,
  });
  return requestId;
};
