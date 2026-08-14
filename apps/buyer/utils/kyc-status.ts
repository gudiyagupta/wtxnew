/**
 * Shufti Pro bounces the browser back to our `redirect_url` the moment the user
 * leaves the hosted journey — that redirect is NOT the verification result. The
 * decision arrives separately on the Shufti webhook, which is what writes
 * `kyc.status` onto the user record. So anything in the query string is a hint
 * at best; the `kyc.status` we read back from our own API is the only answer
 * worth showing.
 *
 * `utils/functions.ts` already answers the two questions the rest of the app
 * asks — `getKycStatus()` ("does this user still need to verify?") and
 * `KycStatus()` ("what label goes in the badge?"). This module answers the third
 * one, which only the redirect page needs: "has Shufti actually finished
 * deciding, and what do we show while it hasn't?"
 */

export type KycOutcome =
  | 'verified'
  | 'processing'
  | 'declined'
  | 'expired'
  | 'cancelled'
  | 'unknown';

export type KycTone = 'success' | 'danger' | 'warning' | 'info';

export type KycView = {
  outcome: KycOutcome;
  tone: KycTone;
  /** Short badge text in Shufti's own vocabulary, e.g. "Accepted". */
  badge: string;
  title: string;
  message: string;
  /** Shufti has reached a decision — stop polling. */
  isSettled: boolean;
};

/**
 * Every Shufti event we can receive on `kyc.status`. Anything not listed here
 * maps to `unknown`, which keeps the page polling rather than declaring a
 * result we can't back up.
 */
const OUTCOME_BY_STATUS: Record<string, KycOutcome> = {
  'verification.accepted': 'verified',
  'verification.declined': 'declined',
  'verification.cancelled': 'cancelled',
  'verification.expired': 'expired',
  'request.timeout': 'expired',
  'request.pending': 'processing',
  'request.received': 'processing',
  'verification.pending': 'processing',
  'verification.status.changed': 'processing',
  'review.pending': 'processing',
  'request.invalid': 'unknown',
  'request.unauthorized': 'unknown',
  'request.deleted': 'unknown',
};

export const resolveKycOutcome = (status?: string | null): KycOutcome =>
  (status && OUTCOME_BY_STATUS[status]) || 'unknown';

/**
 * True once Shufti has committed to an answer. `processing` and `unknown` are
 * both non-settled: the first because the review is genuinely still running,
 * the second because a status we don't recognise is far more likely to be a
 * webhook that hasn't landed yet than a real verdict.
 */
export const isSettledOutcome = (outcome: KycOutcome): boolean =>
  outcome === 'verified' ||
  outcome === 'declined' ||
  outcome === 'expired' ||
  outcome === 'cancelled';

/**
 * Restarting a check belongs in the app the user came from, not on a status
 * screen, so the copy points them back there instead of offering a retry of
 * its own.
 *
 * @param status  `kyc.status` straight off the user record.
 * @param label   'KYC' or 'KYB' — the check this app puts its users through.
 * @param appName  'Buyer', 'Seller' or 'PPD' — the app this page belongs to,
 *                 named in the copy so users know where to pick things up.
 * @param waitedOut  We stopped polling without a decision, so soften the copy
 *                   from "checking..." to "still under review".
 */
export const buildKycView = (
  status: string | null | undefined,
  label: string,
  appName: string,
  waitedOut: boolean
): KycView => {
  const outcome = resolveKycOutcome(status);

  switch (outcome) {
    case 'verified':
      return {
        outcome,
        tone: 'success',
        badge: 'Accepted',
        title: `${label} verification successful`,
        message: `Your documents cleared our verification partner. Your account is verified and full access is unlocked.`,
        isSettled: true,
      };

    case 'declined':
      return {
        outcome,
        tone: 'danger',
        badge: 'Rejected',
        title: `${label} verification declined`,
        message: `Our verification partner could not approve the documents you submitted. Start a new ${label} check from the ${appName} app with clear, in-date documents, or contact support if you think this is a mistake.`,
        isSettled: true,
      };

    case 'expired':
      return {
        outcome,
        tone: 'warning',
        badge: 'Expired',
        title: `${label} verification session expired`,
        message: `The verification link timed out before it was completed. Nothing was saved — you can start a fresh ${label} check from the ${appName} app whenever you are ready.`,
        isSettled: true,
      };

    case 'cancelled':
      return {
        outcome,
        tone: 'warning',
        badge: 'Cancelled',
        title: `${label} verification cancelled`,
        message: `The verification was closed before it finished, so no result was recorded. You can start the ${label} check again from the ${appName} app at any time.`,
        isSettled: true,
      };

    // An unrecognised status before the poll window closes is far more likely to
    // be a webhook still in flight than a real verdict, so it reads as pending
    // and only becomes "Not confirmed" once we have genuinely given up waiting.
    case 'unknown':
      return waitedOut
        ? {
            outcome,
            tone: 'warning',
            badge: 'Not confirmed',
            title: `We could not confirm your ${label} status`,
            message: `We did not get a verification result back for your account. Refresh in a few minutes, or start the ${label} check again from the ${appName} app if you never reached the end of it.`,
            isSettled: false,
          }
        : {
            outcome,
            tone: 'info',
            badge: 'Pending',
            title: `Checking your ${label} verification`,
            message: `We are fetching your verification result. This only takes a moment.`,
            isSettled: false,
          };

    case 'processing':
    default:
      return waitedOut
        ? {
            outcome: 'processing',
            tone: 'info',
            badge: 'Pending',
            title: `Your ${label} verification is still under review`,
            message: `Our verification partner has not returned a final decision yet. This usually finishes within a few minutes — refresh to check again, or carry on in the ${appName} app and we will notify you once it is done.`,
            isSettled: false,
          }
        : {
            outcome: 'processing',
            tone: 'info',
            badge: 'Pending',
            title: `Checking your ${label} verification`,
            message: `We are waiting for the verification result to reach us. This only takes a moment.`,
            isSettled: false,
          };
  }
};
