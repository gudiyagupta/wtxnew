'use client';

// third party
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useMutation, useQuery } from '@apollo/client';
import Cookies from 'js-cookie';
import { AlertTriangle, CheckCircle2, Clock, RotateCcw, XCircle } from 'lucide-react';
// api
import { GET_KYC_STATUS } from 'apps/buyer/graphql/queries/kyc-status';
import { REQUEST_KYC } from 'apps/buyer/graphql/mutation/shufti-pro';
// custom
import { handleRequestKyc } from 'apps/buyer/utils/functions';
import { buildKycView, KycTone } from 'apps/buyer/utils/kyc-status';
import styles from './kyc-status.module.css';

/** Buyers go through individual KYC. Flip to 'KYB' if this app ever verifies businesses. */
const VERIFICATION_LABEL = 'KYC';

/**
 * Shufti redirects the browser back here as soon as the user leaves the hosted
 * journey, but the verdict reaches us over the webhook a beat later. Poll our
 * own API for ~40s so the common case resolves on screen, then stop chasing it
 * and let the user refresh — an endless poll on a stuck webhook is just noise.
 */
const POLL_INTERVAL_MS = 4000;
const MAX_POLLS = 10;

const TONE_CLASS: Record<KycTone, string> = {
  success: styles.success,
  danger: styles.danger,
  warning: styles.warning,
  info: styles.info,
};

const KycStatusClient = () => {
  const searchParams = useSearchParams();
  const [userId, setUserId] = useState('');
  const [polls, setPolls] = useState(0);

  useEffect(() => {
    setUserId(
      Cookies.get('userId') || window.localStorage.getItem('userId') || ''
    );
  }, []);

  const { data, loading, refetch } = useQuery(GET_KYC_STATUS, {
    variables: { getBuyerId: userId },
    skip: !userId,
    fetchPolicy: 'network-only',
  });

  const kyc = data?.getBuyer?.data?.kyc;
  const view = useMemo(
    () => buildKycView(kyc?.status, VERIFICATION_LABEL, polls >= MAX_POLLS),
    [kyc?.status, polls]
  );

  // Re-arms itself off `polls`, so each tick schedules exactly one refetch and
  // the whole loop stops the moment Shufti settles or we hit MAX_POLLS.
  useEffect(() => {
    if (!userId || view.isSettled || polls >= MAX_POLLS) return undefined;

    const timer = setTimeout(() => {
      refetch().catch(() => undefined);
      setPolls((count) => count + 1);
    }, POLL_INTERVAL_MS);

    return () => clearTimeout(timer);
  }, [userId, view.isSettled, polls, refetch]);

  const [requestKyc, { loading: requestingKyc }] = useMutation(REQUEST_KYC);

  // Opens a fresh Shufti journey in a new tab and restarts our polling, so this
  // page keeps working as the status screen for the retry too.
  const startVerificationAgain = useCallback(async () => {
    await handleRequestKyc(requestKyc);
    setPolls(0);
    refetch().catch(() => undefined);
  }, [requestKyc, refetch]);

  const refreshNow = useCallback(() => {
    setPolls(0);
    refetch().catch(() => undefined);
  }, [refetch]);

  // The reference Shufti puts on the redirect. Only ever used as a fallback
  // label for support — never to decide the outcome.
  const reference = kyc?.reference || searchParams.get('reference') || '';

  if (!userId) {
    return (
      <div className={styles.page}>
        <div className={styles.card}>
          <div className={`${styles.iconWrap} ${styles.warning}`}>
            <AlertTriangle size={32} />
          </div>
          <h1 className={styles.title}>Sign in to see your verification</h1>
          <p className={styles.message}>
            We could not find an active session in this browser, so we cannot
            look up your {VERIFICATION_LABEL} result. Sign in and we will show
            you where your verification stands.
          </p>
          <div className={styles.actions}>
            <Link href="/login" className={styles.primaryBtn}>
              Sign in
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const showSpinner = view.outcome === 'processing' || (loading && !kyc);

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={`${styles.iconWrap} ${TONE_CLASS[view.tone]}`}>
          {showSpinner ? (
            <span className={styles.spinner} aria-hidden="true" />
          ) : view.outcome === 'verified' ? (
            <CheckCircle2 size={34} />
          ) : view.outcome === 'declined' ? (
            <XCircle size={34} />
          ) : view.outcome === 'expired' ? (
            <Clock size={34} />
          ) : (
            <AlertTriangle size={32} />
          )}
        </div>

        <span className={`${styles.badge} ${TONE_CLASS[view.tone]}`}>
          {view.badge}
        </span>

        <h1 className={styles.title}>{view.title}</h1>
        <p className={styles.message}>{view.message}</p>

        <div className={styles.actions}>
          {view.canRetry && (
            <button
              type="button"
              className={styles.primaryBtn}
              onClick={startVerificationAgain}
              disabled={requestingKyc}
            >
              <RotateCcw size={16} />
              {requestingKyc ? 'Starting...' : 'Start verification again'}
            </button>
          )}

          <Link
            href="/app/dashboard"
            className={view.canRetry ? styles.secondaryBtn : styles.primaryBtn}
          >
            Go to dashboard
          </Link>

          {!view.isSettled && polls >= MAX_POLLS && (
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={refreshNow}
              disabled={loading}
            >
              {loading ? 'Refreshing...' : 'Refresh status'}
            </button>
          )}
        </div>

        {reference && (
          <div className={styles.meta}>
            <div className={styles.metaRow}>
              <span className={styles.metaLabel}>Reference</span>
              <span className={styles.metaValue}>{reference}</span>
            </div>
            {kyc?.retries ? (
              <div className={styles.metaRow}>
                <span className={styles.metaLabel}>Attempts</span>
                <span className={styles.metaValue}>{kyc.retries}</span>
              </div>
            ) : null}
          </div>
        )}

        {!view.isSettled && polls < MAX_POLLS && (
          <p className={styles.pollNote}>
            This page updates on its own — no need to reload.
          </p>
        )}
      </div>
    </div>
  );
};

export default KycStatusClient;
