import Cookies from 'js-cookie';
import { payxError, payxLog, payxWarn } from './payx-log';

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
 * ## Host — §1/§2 of the integration contract
 *
 * This is served by **PayX** (`wtx-ms-payx`), NOT by the WTX GraphQL host.
 * buyer-be has no such route and never did — pointing this at the GraphQL host
 * returns 404, every lookup degrades to "unknown", and the whole cold-start
 * recovery this module exists for silently does nothing.
 *
 * The `/wtx/` prefix means "WTX-related endpoints hosted on PayX" (it sits
 * beside `/wtx/pending-orders`), not "hosted on WTX". So the base URL is the
 * same one the PayX socket connects to.
 *
 * ## Auth
 *
 * PayX PASETO token — the same `refreshAccessToken` used for the socket
 * handshake (see utils/socket.tsx), not the WTX buyer token. `authorizePASETO`
 * strips an optional `Bearer ` prefix and verifies the signature, so the bare
 * token is accepted as-is.
 *
 * ## CORS
 *
 * PayX allowlists origins explicitly. Dev/stage/prod buyer domains are covered;
 * running the buyer app on localhost needs `CORS_ADDITIONAL_ORIGINS` set on the
 * PayX side — that is a PayX env change, not something this client can fix.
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
 * Returns `null` when the status could not be read (offline, 401, 5xx). A null
 * result must be treated as "unknown", never as "no payment exists" — falling
 * back to CAN PAY on a failed lookup re-opens the double-payment hole this call
 * exists to close.
 *
 * That fail-soft behaviour is also why a wrong base URL is so quiet: a 404 from
 * the GraphQL host looks identical to "offline". Hence the explicit warning
 * below rather than a silent null.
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

  const token = Cookies.get('refreshAccessToken');
  if (!token) {
    payxWarn('no refreshAccessToken cookie — cannot authorise payment-status');
    return null;
  }

  payxLog('payment-status ->', { key, baseUrl });

  try {
    const response = await fetch(
      `${baseUrl}/wtx/payment-status?key=${encodeURIComponent(key)}`,
      {
        method: 'GET',
        // Bare PASETO token. `authorizePASETO` accepts it with or without the
        // `Bearer ` prefix, so no prefix is the fewest moving parts.
        headers: { Authorization: token },
        signal,
      }
    );

    if (!response.ok) {
      // A 404 here almost always means the base URL is pointed at the WTX
      // GraphQL host instead of PayX — the one misconfiguration that disables
      // this whole module while looking like a transient failure.
      if (response.status === 404) {
        payxWarn(
          `payment-status 404 from ${baseUrl} — this route is served by PayX, not by the WTX GraphQL host. Check NEXT_PUBLIC_PAYX_SOCKET_URL.`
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
