'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { fetchPayxPaymentStatus, PayxPaymentStatus } from './payx-payment-status';
import { payxError, payxLog } from './payx-log';

/**
 * The Buy-button state. Every value is derived from a **server fetch** — the
 * tracker order list plus `GET /wtx/payment-status` — never from a local "did I
 * see the event this session" flag. Those flags die with a modal close or a page
 * refresh, which on web is the common case, not the edge case.
 *
 *   COMPLETE            — the order has moved past payment. No Buy.
 *   AWAITING_FULFILMENT — money settled, but the order has not advanced yet. The
 *                         backend moves it to `Not_yet_shipped` on CRB
 *                         settlement, so this is a short transient. A long stay
 *                         here means that server-side advance did not happen.
 *                         No Buy either way: offering one over settled money
 *                         invites a second payment.
 *   PROCESSING          — a request is live in PayX, or the pay-in reached the
 *                         engine. No Buy.
 *   BLOCKED             — an unpaid, undelivered order exists, so
 *                         `orderTrackerInBulk` will refuse a second one. The
 *                         cleanup cron deletes it after ~10-15 min, so this is
 *                         temporary rather than a dead end — say so in the UI.
 *   CAN_BUY             — nothing outstanding.
 *   UNKNOWN             — first load. Callers must treat it as "not CAN_BUY" so
 *                         Buy is never rendered before the server answers.
 */
export type TrackerPaymentPhase =
  | 'UNKNOWN'
  | 'CAN_BUY'
  | 'BLOCKED'
  | 'PROCESSING'
  | 'AWAITING_FULFILMENT'
  | 'COMPLETE';

type UseTrackerPaymentStateArgs = {
  /**
   * The newest non-delivered tracker order id, or null when there is none. This
   * is also the payment key: tracker emits `rfqId: ''`, so the backend's
   * `rfqId || orderId` key resolves to exactly this value.
   */
  activeOrderId?: string | null;
  /** `orderStatus` of that order. Compared case-insensitively — see below. */
  activeOrderStatus?: string | null;
  /** Call 1 of the refresh: the tracker-order list refetch. */
  refetchOrders?: () => Promise<any> | any;
  /** Skip entirely (e.g. before the user id is known). */
  enabled?: boolean;
  /** Poll cadence while PROCESSING. */
  pollIntervalMs?: number;
  /** Give up polling after this long and fall back to a manual refresh. */
  pollTimeoutMs?: number;
};

const POLL_INTERVAL_MS = 3000;
const POLL_TIMEOUT_MS = 30000;
/**
 * Floor between full (two-call) refreshes. A tab return fires `visibilitychange`
 * AND `focus`, and a socket event can arrive in the same instant — without this
 * one return trip costs several duplicate round trips.
 */
const MIN_FULL_REFRESH_GAP_MS = 1500;

/**
 * The order has moved past payment. `Shipped` is real and reachable — admin
 * writes it — so it belongs here.
 */
const COMPLETE_STATUSES = new Set(['not_yet_shipped', 'shipped', 'delivered']);

/**
 * Both `Payment_initiated` and `Payment_Initiated` are genuinely written to the
 * same field by different services, so every read of `orderStatus` has to be
 * case-insensitive. A case-sensitive comparison leaves the order stuck forever.
 */
const normaliseStatus = (status?: string | null) =>
  String(status ?? '').trim().toLowerCase();

export const useTrackerPaymentState = ({
  activeOrderId,
  activeOrderStatus,
  refetchOrders,
  enabled = true,
  pollIntervalMs = POLL_INTERVAL_MS,
  pollTimeoutMs = POLL_TIMEOUT_MS,
}: UseTrackerPaymentStateArgs) => {
  const [paymentStatus, setPaymentStatus] = useState<PayxPaymentStatus | null>(
    null
  );
  const [hasResolvedOnce, setHasResolvedOnce] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const pathname = usePathname();

  // Every trigger below can fire within milliseconds of another (a tab focus and
  // a terminal socket event arriving together is normal). Reuse the in-flight
  // promise rather than letting two responses race to set state.
  const inFlightRef = useRef<Promise<void> | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const mountedRef = useRef(true);
  const lastFullRefreshRef = useRef(0);
  // Latest values, so the memoised refresh() never closes over a stale key.
  const argsRef = useRef({ activeOrderId, refetchOrders, enabled });
  argsRef.current = { activeOrderId, refetchOrders, enabled };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
    };
  }, []);

  /**
   * The two calls:
   *   1. the tracker-order list query (`getTrackerOrdersBySellerId` / `ByPpdId`),
   *   2. `GET /wtx/payment-status?key=<tracker orderId>`.
   *
   * `getPlatFormFee` and `fetchPaymentDetails` are deliberately NOT refetched —
   * they only matter at Buy time and re-running them is wasted latency on a
   * screen the user just came back to.
   *
   * `statusOnly` runs call 2 alone. The PROCESSING poll uses it: the only
   * question a tick asks is "has the payment settled yet?", which payment-status
   * answers on its own. Once it reports `isPaid` we do one full refresh to pick
   * up the `orderStatus` the list query now carries.
   */
  const runRefresh = useCallback(
    async (opts?: { statusOnly?: boolean; force?: boolean }): Promise<void> => {
      const statusOnly = opts?.statusOnly ?? false;
      const force = opts?.force ?? false;
      const {
        activeOrderId: key,
        refetchOrders: refetch,
        enabled: on,
      } = argsRef.current;
      if (!on) return;
      if (inFlightRef.current) return inFlightRef.current;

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
            status = key
              ? await fetchPayxPaymentStatus(key, controller.signal)
              : null;
          } else {
            lastFullRefreshRef.current = Date.now();
            [, status] = await Promise.all([
              Promise.resolve(refetch?.()).catch((err: any) => {
                payxError('tracker order refetch failed', err);
                return null;
              }),
              key
                ? fetchPayxPaymentStatus(key, controller.signal)
                : Promise.resolve(null),
            ]);
          }

          if (!mountedRef.current || controller.signal.aborted) return;
          // A null status means "unknown", not "no payment" — keep the last
          // known value rather than downgrading a real PROCESSING to CAN_BUY.
          // For a direct-bank-only account there is no PayX token at all, so
          // this stays null forever and the phase falls back to `orderStatus`.
          if (status) setPaymentStatus(status);
          setHasResolvedOnce(true);

          // The poll just saw the payment settle. `orderStatus` lives on the
          // list query, so read it now — once, rather than on every tick.
          if (statusOnly && status?.isPaid) followUpNeeded = true;
        } finally {
          if (mountedRef.current && !statusOnly) setIsRefreshing(false);
          inFlightRef.current = null;
        }

        // Deliberately after the `finally` cleared inFlightRef, so this cannot
        // be swallowed as "already in flight" by its own parent call.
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
   * For explicit, correctness-critical callers: socket events, the post-payment
   * handler, the user pressing "Check again". Always forced.
   */
  const refresh = useCallback(() => runRefresh({ force: true }), [runRefresh]);

  /** The entry triggers (mount, tab return, route re-enter). Throttled. */
  const refreshOnEntry = useCallback(() => runRefresh(), [runRefresh]);

  // Trigger 1 — first render, and whenever the active order changes.
  useEffect(() => {
    if (!enabled) return;
    setPaymentStatus(null);
    setHasResolvedOnce(false);
    refresh();
  }, [enabled, activeOrderId, refresh]);

  // Triggers 2 & 3 — returning from the PayX app or another tab is exactly a
  // re-focus, and this is the path that fixes the stale-Buy-button bug. Both
  // events fire on a single tab return, so they go through the throttled path.
  useEffect(() => {
    if (!enabled) return;

    const onVisible = () => {
      if (document.visibilityState === 'visible') refreshOnEntry();
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', refreshOnEntry);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', refreshOnEntry);
    };
  }, [enabled, refreshOnEntry]);

  // Trigger 4 — route re-enter. The App Router keeps this component mounted
  // across some client navigations, so a pathname change is the closest web
  // equivalent of a navigate-back.
  useEffect(() => {
    if (!enabled) return;
    refreshOnEntry();
  }, [enabled, pathname, refreshOnEntry]);

  /**
   * `isPaid` is checked above the `pending` branch deliberately. Telling a user
   * whose money is already gone that their order "will clear automatically" is
   * actively misleading, and the cleanup cron would happily delete an order that
   * never advanced. Both phases hide Buy, so this only changes the copy, never
   * the double-payment guarantee.
   */
  const phase: TrackerPaymentPhase = (() => {
    if (!enabled) return 'UNKNOWN';
    if (!activeOrderId) return 'CAN_BUY';

    const status = normaliseStatus(activeOrderStatus);
    if (COMPLETE_STATUSES.has(status)) return 'COMPLETE';

    // An order exists but the server has not answered yet — never guess.
    if (!hasResolvedOnce) return 'UNKNOWN';

    if (paymentStatus?.isPaid) return 'AWAITING_FULFILMENT';
    if (paymentStatus?.isPending) return 'PROCESSING';
    if (status === 'payment_initiated') return 'PROCESSING';

    // `pending` with no live payment, and any other non-complete status: an
    // undelivered order exists, so `orderTrackerInBulk` will refuse a new one.
    return 'BLOCKED';
  })();

  // Logged on every change so the Buy button's state is always explainable.
  const lastLoggedPhaseRef = useRef<string>('');
  useEffect(() => {
    if (lastLoggedPhaseRef.current === phase) return;
    payxLog(`phase ${lastLoggedPhaseRef.current || 'none'} -> ${phase}`, {
      activeOrderId: activeOrderId ?? null,
      activeOrderStatus: activeOrderStatus ?? null,
      isPaid: paymentStatus?.isPaid ?? null,
      isPending: paymentStatus?.isPending ?? null,
      payxStatus: paymentStatus?.status ?? null,
    });
    lastLoggedPhaseRef.current = phase;
  }, [phase, activeOrderId, activeOrderStatus, paymentStatus]);

  // Poll while the payment is in flight, then fall back to a manual refresh
  // rather than polling forever.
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
      // One request per tick, not two. See runRefresh().
      runRefresh({ statusOnly: true });
    }, pollIntervalMs);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [phase, pollIntervalMs, pollTimeoutMs, runRefresh]);

  return {
    /** Derived display state. Never render Buy unless this is `CAN_BUY`. */
    phase,
    /** Raw `/wtx/payment-status` payload. */
    paymentStatus,
    /** Safe to call repeatedly and concurrently. */
    refresh,
    /** Throttled variant for entry triggers. */
    refreshOnEntry,
    isRefreshing,
    /** True once polling gave up; show a manual refresh affordance. */
    pollExhausted,
  };
};

export default useTrackerPaymentState;
