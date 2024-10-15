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

  // const getCurrentUser = async () => {
  //   try {
  //     const user = await Auth.currentAuthenticatedUser()
  //     if (user?.attributes?.sub) {
  //       setCurrentUser(user?.attributes)
  //     }
  //   } catch (error) {
  //     console.log(error)
  //   }
  // }

  async function checkAuth() {
    try {
      const token = localStorage.getItem('accessToken');
      if (token) setLoggedIn(true);

      // else{
      //   window.location.href = "/login"
      // }
    } catch (error) {
      console.log(error);
    }
  }

  const handleLogout = async () => {
    const id = localStorage.getItem('FcmTokenId');

    const data = await deleteFCMToken({
      variables: {
        deleteUserDeviceId: id,
      },
    });
    if (data) {
      localStorage.clear();
      clearUserData();
      Cookies.remove('accessToken');
      router.push('/');
    }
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
