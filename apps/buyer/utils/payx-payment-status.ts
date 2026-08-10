import Cookies from 'js-cookie';

/**
 * `GET /wtx/payment-status?key=<rfqId || orderId>` — the PayX-side answer to
 * "is a payment already in flight, or already settled, for this quote?".
 *
 * This is the only server signal that survives a page reload / tab close: the
 * `orderStatusUpdated` / `orderPurchased` socket events are live-only and are
 * gone forever if this client wasn't connected when they fired. Deriving the Pay
 * button from session state instead of this call is what leaves a Pay button
 * over a payment that already succeeded.
 *
 * Auth is the same PayX token already used for the socket handshake
 * (`refreshAccessToken`, see utils/socket.tsx) — no new credential, no new client.
 */

export type PayxPaymentStatus = {
  key: string;
  hasPayment: boolean;
  isPending: boolean;
  isPaid: boolean;
  /**
   * `PENDING`, or a terminal value (`EXPIRED` / `DECLINE` / `CANCELLED` /
   * `FAILED`). Terminal statuses come back with both booleans false, meaning a
   * fresh payment attempt is legitimate. Casing is inconsistent across paths —
   * the expiry cron emits uppercase while the cancel path emits lowercase — so
   * always compare case-insensitively.
   */
  status: string | null;
  transactionId: string | null;
  orderId: string | null;
  rfqId: string | null;
  amount: number | null;
  sendAmount: number | null;
  createdAt: string | null;
  updatedAt: string | null;
};

/**
 * The key the backend dedupes on — the same value we send in `orderCreate`,
 * i.e. `rfqId || orderId`.
 *
 * Note the argument order matters per flow: GoX/TransX puts the quote id in
 * `rfqId` and the RFQ id in `orderId`, the reverse of Seller/PPD. Build this from
 * whatever was passed to `orderCreate`, not from a fixed field name.
 */
export const buildPayxKey = (rfqId?: string | null, orderId?: string | null) =>
  rfqId || orderId || '';

/**
 * Returns `null` when the status could not be read (offline, 401, 5xx). A null
 * result must be treated as "unknown", never as "no payment exists" — falling
 * back to CAN PAY on a failed lookup re-opens the double-payment hole this call
 * exists to close.
 */
export const fetchPayxPaymentStatus = async (
  key: string,
  signal?: AbortSignal
): Promise<PayxPaymentStatus | null> => {
  if (!key) return null;

  const baseUrl = process?.env?.NEXT_PUBLIC_PAYX_SOCKET_URL || '';
  if (!baseUrl) return null;

  const token = Cookies.get('refreshAccessToken');
  if (!token) return null;

  try {
    const response = await fetch(
      `${baseUrl.replace(/\/+$/, '')}/wtx/payment-status?key=${encodeURIComponent(key)}`,
      {
        method: 'GET',
        headers: { Authorization: token },
        signal,
      }
    );

    if (!response.ok) return null;

    const body = await response.json();
    if (!body?.success || !body?.data) return null;

    const data = body.data;
    return {
      key: data?.key ?? key,
      hasPayment: Boolean(data?.hasPayment),
      isPending: Boolean(data?.isPending),
      isPaid: Boolean(data?.isPaid),
      status: data?.status ?? null,
      transactionId: data?.transactionId ?? null,
      orderId: data?.orderId ?? null,
      rfqId: data?.rfqId ?? null,
      amount: data?.amount ?? null,
      sendAmount: data?.sendAmount ?? null,
      createdAt: data?.createdAt ?? null,
      updatedAt: data?.updatedAt ?? null,
    };
  } catch (err: any) {
    if (err?.name === 'AbortError') return null;
    console.error('[payx-payment-status] lookup failed', err);
    return null;
  }
};
