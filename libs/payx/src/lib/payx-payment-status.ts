import Cookies from 'js-cookie';
import { payxError, payxLog, payxWarn } from './payx-log';

/**
 * `GET /wtx/payment-status?key=<rfqId || orderId>` — the PayX-side answer to
 * "is a payment already in flight, or already settled, for this order?".
 *
 * This is the only server signal that survives a page reload or tab close: the
 * `orderStatusUpdated` / `orderPurchased` socket events are live-only and are
 * gone forever if this client was not connected when they fired. Deriving the
 * Buy button from session state instead of this call is what leaves a Buy button
 * over a payment that already succeeded.
 *
 * ## Host
 *
 * Served by **PayX**, NOT by the Seller/PPD GraphQL host. The `/wtx/` prefix
 * means "WTX-related endpoint hosted on PayX" — it sits beside the pre-existing
 * `/wtx/pending-orders`. A 404 here fails silently: the caller reads it as "no
 * payment status", falls back to `orderStatus` alone, and every benefit of the
 * integration disappears.
 *
 * ## Auth
 *
 * The seller/ppd PayX credential is **`payxRefreshToken`**, not the buyer's
 * `refreshAccessToken`. Sending the wrong cookie 401s silently and the Buy
 * button never appears. `authorizePASETO` strips an optional `Bearer ` prefix,
 * so the bare token is accepted as-is.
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
 * The key the backend dedupes on — the same value sent in `orderCreate`.
 *
 * For the tracker flow `rfqId` is always `''`, so this always resolves to the
 * tracker order id. Build it from whatever was passed to `orderCreate` rather
 * than from a fixed field name.
 */
export const buildPayxKey = (rfqId?: string | null, orderId?: string | null) =>
  rfqId || orderId || '';

/**
 * The PayX API origin. `NEXT_PUBLIC_PAYX_API_URL` exists only so the REST base
 * can be split from the socket base if the two ever diverge; today they are the
 * same host and `NEXT_PUBLIC_PAYX_SOCKET_URL` is the one actually set.
 */
export const resolvePayxBaseUrl = () =>
  (
    process?.env?.NEXT_PUBLIC_PAYX_API_URL ||
    process?.env?.NEXT_PUBLIC_PAYX_SOCKET_URL ||
    ''
  ).replace(/\/+$/, '');

/**
 * Returns `null` when the status could not be read (offline, 401, 5xx, or no
 * PayX token at all). A null result must be treated as **UNKNOWN**, never as
 * "no payment exists" — falling back to CAN BUY on a failed lookup re-opens the
 * double-payment hole this call exists to close.
 *
 * Direct-bank-only accounts have no PayX token, so this returns null forever and
 * the caller falls back to `orderStatus` alone. That is expected, not an error.
 *
 * The fail-soft behaviour is also why a wrong base URL is so quiet: a 404 from
 * the GraphQL host looks identical to being offline. Hence the explicit warning
 * rather than a silent null.
 */
export const fetchPayxPaymentStatus = async (
  key: string,
  signal?: AbortSignal
): Promise<PayxPaymentStatus | null> => {
  if (!key) return null;

  const baseUrl = resolvePayxBaseUrl();
  if (!baseUrl) {
    payxWarn(
      'no PayX base URL configured — set NEXT_PUBLIC_PAYX_SOCKET_URL. ' +
        'Without it every lookup is UNKNOWN and cold-start recovery cannot work.'
    );
    return null;
  }

  // Seller/PPD PayX credential. Not `refreshAccessToken` — that one is buyer's.
  const token = Cookies.get('payxRefreshToken');
  if (!token) {
    payxLog('no payxRefreshToken cookie — direct-bank-only account, status unknown');
    return null;
  }

  payxLog('payment-status ->', { key, baseUrl });

  try {
    const response = await fetch(
      `${baseUrl}/wtx/payment-status?key=${encodeURIComponent(key)}`,
      {
        method: 'GET',
        headers: { Authorization: token },
        signal,
      }
    );

    if (!response.ok) {
      if (response.status === 404) {
        payxWarn(
          `payment-status 404 from ${baseUrl} — this route is served by PayX, not by the Seller/PPD GraphQL host. Check NEXT_PUBLIC_PAYX_SOCKET_URL.`
        );
      } else if (response.status === 401) {
        payxWarn(
          'payment-status 401 — the seller/ppd PayX credential is `payxRefreshToken`, not `refreshAccessToken`.'
        );
      } else {
        payxWarn('payment-status failed', { key, status: response.status });
      }
      return null;
    }

    const body = await response.json();
    if (!body?.success || !body?.data) {
      payxWarn('payment-status returned no data', { key, body });
      return null;
    }

    const data = body.data;
    payxLog('payment-status <-', {
      key: data?.key ?? key,
      status: data?.status ?? null,
      hasPayment: Boolean(data?.hasPayment),
      isPending: Boolean(data?.isPending),
      isPaid: Boolean(data?.isPaid),
      transactionId: data?.transactionId ?? null,
    });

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
    payxError('payment-status lookup failed', err);
    return null;
  }
};
