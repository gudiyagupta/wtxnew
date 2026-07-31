'use client';

import { useMutation } from '@apollo/client';
import { LOGOUTFCMTOEKN } from 'apps/ppd/graphql/mutation/auth';
import { clearUserData } from 'apps/ppd/utils';
import Cookies from 'js-cookie';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

function AuthControl() {
  const [deleteFCMToken] = useMutation(LOGOUTFCMTOEKN);

  const [loggedIn, setLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>();
  const username = currentUser?.email.split('@')[0];
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    checkAuth();
  }, []);

  async function checkAuth() {
    try {
      const token = Cookies.get('accessToken');
      if (token) setLoggedIn(true);
    } catch (error) {
      console.log(error);
    }
  }

  const handleLogout = async () => {
    // FcmTokenId only exists once CreateUserDevice actually created a record, so
    // guard it: deleteUserDeviceId is a required String! and an undefined id
    // would reject before the request is sent, leaving the user signed in.
    const id = Cookies.get('FcmTokenId');

    if (id) {
      try {
        await deleteFCMToken({
          variables: {
            deleteUserDeviceId: id,
          },
        });
      } catch (err) {
        // never block logout if the device cleanup fails
        console.log('[CHECK] [PPD-LOGOUT] DeleteUserDevice failed', err);
      }
    } else {
      console.warn(
        '[CHECK] [PPD-LOGOUT] FcmTokenId cookie missing, skipping DeleteUserDevice'
      );
    }

    localStorage.clear();
    clearUserData();
    Cookies.remove('accessToken');
    router.push('/');
  };

  return (
    <div className="btn-hover-box auth_button">
      {loggedIn ? (
        <>
          {!pathname.includes('/onboarding') && (
            <>
              <Link className="btn btn-outline-dark me-3" href="/app/dashboard">
                Dashboard
              </Link>
              <button onClick={() => handleLogout()} className="btn btn-dark">
                Logout
              </button>
            </>
          )}
        </>
      ) : (
        <>
          <Link className="btn btn-dark me-3" href="/login">
            Sign In
          </Link>
          <Link className="btn btn-outline-dark" href="/user-selection">
            Sign Up
          </Link>
        </>
      )}
    </div>
  );
}

export default AuthControl;
