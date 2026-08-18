'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  fetchPayxPaymentStatus,
  PayxPaymentStatus,
} from '../utils/payx-payment-status';
import { payxError, payxLog } from '../utils/payx-log';

/**
 * The three states the Pay button must be derived from — see §2.3 of the PayX FE
 * guide. Every one of them comes from a **server fetch**, never from a local
 * `paymentInProgress` / "did I see the event this session" flag. Those flags are
 * exactly what is lost when the tab is closed, which is bug 1.
 *
 *   ORDER_CREATED — an order exists (or the payment is settled). No Pay button.
 *   PROCESSING    — money taken, backend worker still running. No Pay button:
 *                   showing one here invites the double payment we are fixing.
 *   CAN_PAY       — nothing in flight. Pay button allowed.
 *   NOT_PAYABLE   — the RFQ was rejected. No Pay button, but no order either.
 *   UNKNOWN       — first load. Treated as "not CAN_PAY" by callers so we never
 *                   render Pay before the server has answered.
 */
export type PayxPaymentPhase =
  | 'UNKNOWN'
  | 'CAN_PAY'
  | 'PROCESSING'
  | 'ORDER_CREATED'
  | 'NOT_PAYABLE';

type UsePayxPaymentStateArgs = {
  /** `rfqId || orderId` — the same value sent in `orderCreate`. */
  paymentKey: string;
  /**
   * `data.status` from the detail query — the RFQ-level status.
   *
   * All three accepts write `status: 'Accepted'` onto the RFQ record, which makes
   * this the one accepted-signal that behaves identically across flows. Do NOT
   * substitute `quoteStatus`: it is nested under `data.quote` on Seller and does
   * not exist at all on `QuoteDetailsTransx`, so it cannot be read uniformly.
   */
  rfqStatus?: string | null;
  /**
   * The per-flow order id — `sellerPoId` (Seller), `ppdPoId` (PPD), `poId` (GoX).
   * Truthy => ORDER_CREATED. These are not interchangeable: the *other* PO id on
   * each response points at the upstream order the RFQ was raised against.
   */
  linkedOrderId?: string | null;
  /** Call 1 of refreshPaymentState(): the RFQ/quote detail query refetch. */
  refetchDetail?: () => Promise<any> | any;
  /** Skip entirely (e.g. before the ids are known). */
  enabled?: boolean;
  /** Poll cadence while PROCESSING. */
  pollIntervalMs?: number;
  /** Give up polling after this long and fall back to a manual refresh. */
  pollTimeoutMs?: number;
};

const POLL_INTERVAL_MS = 3000;
const POLL_TIMEOUT_MS = 30000;
/**
 * Floor between full (two-call) refreshes. Tab return fires `visibilitychange`
 * AND `focus`, and a socket event can arrive in the same instant — without this
 * one return trip costs several duplicate round trips.
 */
const MIN_FULL_REFRESH_GAP_MS = 1500;

export const usePayxPaymentState = ({
  paymentKey,
  rfqStatus,
  linkedOrderId,
  refetchDetail,
  enabled = true,
  pollIntervalMs = POLL_INTERVAL_MS,
  pollTimeoutMs = POLL_TIMEOUT_MS,
}: UsePayxPaymentStateArgs) => {
  const [paymentStatus, setPaymentStatus] = useState<PayxPaymentStatus | null>(
    null
  );
  const [hasResolvedOnce, setHasResolvedOnce] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Every trigger below can fire within milliseconds of another (a tab focus and
  // a terminal socket event arriving together is normal). Reuse the in-flight
  // promise rather than letting two responses race to set state.
  const inFlightRef = useRef<Promise<void> | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);
  const lastFullRefreshRef = useRef(0);
  // Latest values, so the memoised refresh() never closes over a stale key.
  const argsRef = useRef({ paymentKey, refetchDetail, enabled });
  argsRef.current = { paymentKey, refetchDetail, enabled };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
    };
  }, []);

  /**
   * refreshPaymentState() — the two calls:
   *   1. the RFQ/quote detail query you already call on first build, and
   *   2. GET /wtx/payment-status?key=<rfqId || orderId>.
   * `GetPlatFormFee` and `FetchPaymentDetails` are deliberately NOT refetched —
   * they only matter at Pay time and re-running them is wasted latency on a
   * screen the user just came back to.
   *
   * `statusOnly` runs call 2 alone. The PROCESSING poll uses it: the only
   * question a poll tick asks is "has the payment settled yet?", and that is
   * answered entirely by payment-status. Re-running the detail query on every
   * tick made a 30s wait cost ~20 GraphQL requests to learn nothing — the RFQ
   * cannot change while we sit there. Once payment-status reports `isPaid` we do
   * one full refresh to pick up the order the detail query now carries.
   */
  const runRefresh = useCallback(
    async (opts?: { statusOnly?: boolean; force?: boolean }): Promise<void> => {
      const statusOnly = opts?.statusOnly ?? false;
      const force = opts?.force ?? false;
      const { paymentKey: key, refetchDetail: refetch, enabled: on } =
        argsRef.current;
      if (!on || !key) return;
      if (inFlightRef.current) return inFlightRef.current;

      // `visibilitychange` and `focus` both fire when a tab is returned to, and a
      // socket event can land in the same instant. inFlightRef only collapses
      // genuinely concurrent calls, so add a short floor to collapse back-to-back
      // ones too. Explicit user action (`force`) always goes through.
      if (!statusOnly && !force) {
        const since = Date.now() - lastFullRefreshRef.current;
        if (since < MIN_FULL_REFRESH_GAP_MS) return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const run = (async () => {
        let followUpNeeded = false;

        // Background poll ticks must not flicker the button into "Checking…".
        if (mountedRef.current && !statusOnly) setIsRefreshing(true);
        try {
          let status: PayxPaymentStatus | null = null;

          if (statusOnly) {
            status = await fetchPayxPaymentStatus(key, controller.signal);
          } else {
            lastFullRefreshRef.current = Date.now();
            [, status] = await Promise.all([
              Promise.resolve(refetch?.()).catch((err: any) => {
                payxError('detail refetch failed', err);
                return null;
              }),
              fetchPayxPaymentStatus(key, controller.signal),
            ]);
          }

          if (!mountedRef.current || controller.signal.aborted) return;
          // A null status means "unknown", not "no payment" — keep the last known
          // value rather than downgrading a real PROCESSING to CAN_PAY.
          if (status) setPaymentStatus(status);
          setHasResolvedOnce(true);

          // The poll just saw the payment settle. The order id lives on the detail
          // query, so read it now — once, rather than on every tick.
          if (statusOnly && status?.isPaid) followUpNeeded = true;
        } finally {
          if (mountedRef.current && !statusOnly) setIsRefreshing(false);
          inFlightRef.current = null;
        }

        // Deliberately after the `finally` cleared inFlightRef, so this cannot be
        // swallowed as "already in flight" by its own parent call.
        if (followUpNeeded && mountedRef.current) {
          await runRefreshRef.current?.({ force: true });
        }
      })();

      inFlightRef.current = run;
      return run;
    },
    []
  );

  // Lets the settle follow-up above re-enter runRefresh without a forward ref.
  const runRefreshRef = useRef<typeof runRefresh | null>(null);
  runRefreshRef.current = runRefresh;

  /**
   * refreshPaymentState() for explicit, correctness-critical callers: socket
   * events, the accept handler, the user pressing "Check again". Always forced —
   * every accept branch has to actually re-read the server, so these must never
   * be swallowed by the throttle.
   */
  const refresh = useCallback(
    () => runRefresh({ force: true }),
    [runRefresh]
  );

  /**
   * The entry triggers (mount, tab return, route re-enter). Throttled, because
   * these are the ones that arrive in bursts — a single tab return fires
   * `visibilitychange` and `focus` back to back.
   */
  const refreshOnEntry = useCallback(() => runRefresh(), [runRefresh]);

  // Trigger 1 — first open / key change.
  useEffect(() => {
    if (!enabled || !paymentKey) return;
    setHasResolvedOnce(false);
    setPaymentStatus(null);
    refresh();
  }, [enabled, paymentKey, refresh]);

  // Triggers 2 & 3 — the web equivalents of `AppLifecycleState.resumed` and
  // `didPopNext`. Returning from the PayX app is exactly a tab re-focus, and
  // these two paths are what actually fix bug 1.
  //
  // Both events fire on a single tab return, so they go through the throttled
  // entry path — otherwise one return costs two full refreshes.
  useEffect(() => {
    if (!enabled || !paymentKey) return;

    const onVisible = () => {
      if (document.visibilityState === 'visible') refreshOnEntry();
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', refreshOnEntry);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', refreshOnEntry);
    };
  }, [enabled, paymentKey, refreshOnEntry]);

  /**
   * §2.3 of the guide, in order:
   *
   *   linkedOrderId != null || status == 'Accepted' || isPaid → ORDER CREATED
   *   isPending                                               → PROCESSING
   *   otherwise                                               → CAN PAY
   *
   * plus `status == 'Rejected'`, which §2.2 also excludes from canPay but which
   * is not an order — hence its own phase rather than being folded into
   * ORDER_CREATED, so the caller does not render order UI for a rejected RFQ.
   */
  const phase: PayxPaymentPhase = (() => {
    if (!enabled || !paymentKey) return 'UNKNOWN';
    const status = String(rfqStatus ?? '').trim().toLowerCase();
    if (linkedOrderId) return 'ORDER_CREATED';
    if (status === 'accepted') return 'ORDER_CREATED';
    if (paymentStatus?.isPaid) return 'ORDER_CREATED';
    if (paymentStatus?.isPending) return 'PROCESSING';
    if (status === 'rejected') return 'NOT_PAYABLE';
    if (!hasResolvedOnce) return 'UNKNOWN';
    return 'CAN_PAY';
  })();

  /**
   * The one line that answers "why is the Pay button in that state?". Logs only
   * on a real transition, with the four inputs §2.3 derives from — so a wrong
   * button is traceable to which input was wrong, not just to the outcome.
   */
  const lastLoggedPhaseRef = useRef<PayxPaymentPhase | null>(null);
  useEffect(() => {
    if (lastLoggedPhaseRef.current === phase) return;
    payxLog(`phase ${lastLoggedPhaseRef.current ?? 'none'} -> ${phase}`, {
      paymentKey,
      linkedOrderId: linkedOrderId ?? null,
      rfqStatus: rfqStatus ?? null,
      isPaid: paymentStatus?.isPaid ?? null,
      isPending: paymentStatus?.isPending ?? null,
    });
    lastLoggedPhaseRef.current = phase;
  }, [phase, paymentKey, linkedOrderId, rfqStatus, paymentStatus]);

  // Trigger 4 (partial) — the accept is asynchronous, so a single fetch on
  // resume can land microseconds before the worker commits. Poll briefly, then
  // fall back to a manual refresh rather than polling forever.
  const [pollExhausted, setPollExhausted] = useState(false);
  useEffect(() => {
    if (phase !== 'PROCESSING') {
      setPollExhausted(false);
      return;
    }
    let cancelled = false;
    const startedAt = Date.now();
    const interval = setInterval(() => {
      if (cancelled) return;
      if (Date.now() - startedAt >= pollTimeoutMs) {
        setPollExhausted(true);
        clearInterval(interval);
        return;
      }
      // One request per tick, not three. See runRefresh().
      runRefresh({ statusOnly: true });
    }, pollIntervalMs);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [phase, pollIntervalMs, pollTimeoutMs, refresh]);

  return {
    /** Derived display state. Never render Pay unless this is `CAN_PAY`. */
    phase,
    /** Raw `/wtx/payment-status` payload, for the adopted `transactionId`. */
    paymentStatus,
    /** refreshPaymentState() — safe to call repeatedly and concurrently. */
    refresh,
    /** Throttled variant for entry triggers (route re-enter). */
    refreshOnEntry,
    isRefreshing,
    /** True once polling gave up; show a manual refresh affordance. */
    pollExhausted,
  };
};

export default usePayxPaymentState;
