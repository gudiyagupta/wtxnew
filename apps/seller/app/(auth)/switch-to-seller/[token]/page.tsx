'use client';

import { useMutation } from '@apollo/client';
import { useParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';
import { Store } from 'lucide-react';
import Image from 'next/image';

import switchBackground from '../../../../assets/background.jpeg';

import styles from './switch-account.module.css';
import { GENERATE_AUTHTOKEN_ACTION } from 'apps/seller/graphql/mutation/auth';
import { CREATE_PUSH_NOTIFICATION } from 'apps/seller/graphql/mutation/notifications';
import FcmTokenComp from 'apps/seller/components/firebaseForeground/firebaseForeground';
import { registerUserDeviceOnAuth } from 'apps/seller/utils/userDevice';

// suspended / banned accounts are final - the user gets the message and no
// retry, unlike an invalid or expired code which just needs another Switch
const isAccountBlocked = (message: string) => {
  const text = message.toLowerCase();
  return text.includes('suspend') || text.includes('banned');
};

const SwitchToSeller = () => {
  const { token } = useParams();
  const [fcmCalled, setFCMCalled] = useState(false);
  const [blockedMessage, setBlockedMessage] = useState('');
  const [generateAuthTokenAction] = useMutation(GENERATE_AUTHTOKEN_ACTION);
  // api - register this device for push notifications
  const [createPushNotification] = useMutation(CREATE_PUSH_NOTIFICATION);
  // the code is single use and is destroyed the moment it is redeemed, so a
  // second exchange would come back "Invalid code" and lose the session
  const hasRedeemed = useRef(false);

  // handle switch ppd to seller
  useEffect(() => {
    const code = Array.isArray(token) ? token[0] : token;

    if (!code || hasRedeemed.current) return;
    hasRedeemed.current = true;

    const redeemCode = async () => {
      // the PPD app hands over the id of the seller profile the code was
      // written to - with it the row is read by primary key, without it the
      // service falls back to a paginated table scan that misses rows
      const targetUserId = new URLSearchParams(window.location.search).get(
        'userId'
      );

      // strip the code from the URL before anything can capture it - it is a
      // whole session in one string and must not reach history, the referrer
      // header or access logs. the placeholder keeps the [token] route shape
      // valid while the component stays mounted.
      window.history.replaceState(null, '', '/switch-to-seller/redeemed');

      try {
        // call api - exchange the ppd code for a seller session
        const { data: response } = await generateAuthTokenAction({
          variables: {
            input: {
              code,
              ...(targetUserId ? { userId: targetUserId } : {}),
            },
          },
        });

        const result = response?.generateAuthToken;

        // handle response
        if (result?.success) {
          toast.success(result?.message);
          setFCMCalled(true);
          Cookies.set('onboardedStatus', result?.onboardedStatus, {
            expires: 1,
            secure: true,
          });
          Cookies.set('accessToken', result?.accessToken, {
            expires: 1,
            secure: true,
          });
          Cookies.set('idToken', result?.idToken, {
            expires: 1,
            secure: true,
          });
          Cookies.set('refreshToken', result?.refreshToken, {
            expires: 1,
            secure: true,
          });
          Cookies.set('userId', result?.userId, {
            expires: 1,
            secure: true,
          });
          if (result?.userName) localStorage.setItem('userName', result.userName);
          if (result?.email) localStorage.setItem('email', result.email);
          // register device for push - runs after the tokens are stored and
          // never gates the redirect below
          await registerUserDeviceOnAuth(createPushNotification);
          // a profile the switch just created comes back not onboarded, and so
          // does one left half finished by SSO consent - both belong in
          // onboarding rather than the dashboard
          window.location.href = result?.onboardedStatus
            ? '/app/dashboard'
            : '/onboarding';
          return;
        }

        // if api fails
        const message = result?.message || 'Unable to switch to Seller';
        toast.error(message);

        // the profile exists but never completed OTP verification - hand the
        // email to the login screen so it resumes at the OTP step
        if (message.toLowerCase().includes('not confirmed') && result?.email) {
          setTimeout(() => {
            window.location.href = `/login?verifyEmail=${encodeURIComponent(
              result.email
            )}`;
          }, 2000);
          return;
        }

        // suspended or banned - stop here, there is nothing to retry
        if (isAccountBlocked(message)) {
          setBlockedMessage(message);
          return;
        }

        // invalid or expired code - the user has to press Switch again
        setTimeout(() => {
          window.location.href = '/login';
        }, 2000);
      } catch (error) {
        console.error('Error fetching auth token:', error);
        setTimeout(() => {
          window.location.href = '/login';
        }, 2000);
      }
    };

    redeemCode();
  }, [token]);

  return (
    <div
      className="col-12 col-md-12 col-xl-12 sign_up_container p-4"
      style={{ position: 'relative', backgroundImage: 'none' }}
    >
      {/* The backdrop is a heavy JPEG that the global stylesheet only requests
          once layout reaches this screen - rendering it here instead preloads
          it with the document, so the switch never shows a bare background */}
      <Image
        src={switchBackground}
        alt=""
        fill
        priority
        sizes="100vw"
        className={styles.backdrop}
      />
      {fcmCalled && <FcmTokenComp />}

      <div
        className={`${styles.card} z-index-100`}
        role="status"
        aria-live="polite"
      >
        <div className={styles.iconWrap}>
          {/* the rings read as "working" - a blocked account is not working on
              anything, so the badge sits still */}
          {!blockedMessage && (
            <>
              <span className={styles.pulse} aria-hidden="true" />
              <span className={styles.pulse} aria-hidden="true" />
              <span className={styles.pulse} aria-hidden="true" />
            </>
          )}
          <span className={styles.iconBadge}>
            <Store size={28} strokeWidth={1.75} aria-hidden="true" />
          </span>
        </div>
        <div>
          {blockedMessage ? (
            <>
              <p className={styles.title}>{blockedMessage}</p>
              <p className={styles.subtitle}>
                <a className="auth-footer-link" href="/login">
                  Back to Log In
                </a>
              </p>
            </>
          ) : (
            <>
              <p className={styles.title}>Switching to Seller</p>
              <p className={styles.subtitle}>Hold tight, almost there</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SwitchToSeller;
