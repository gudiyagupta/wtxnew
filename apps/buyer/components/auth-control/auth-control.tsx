'use client';

import { clearUserData } from 'apps/buyer/utils/functions';
import { Auth } from 'aws-amplify';
import Cookies from 'js-cookie';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

function AuthControl() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>();
  const username = currentUser?.email.split('@')[0];
  const pathname = usePathname();

  useEffect(() => {
    // getCurrentUser()
    checkAuth();
  }, []);

  async function checkAuth() {
    try {
      const token = window.localStorage.getItem('accessToken');
      if (token) setLoggedIn(true);

      // else{
      //   window.location.href = "/login"
      // }
    } catch (error) {
      console.log(error);
    }
  }

  const getCurrentUser = async () => {
    try {
      const user = await Auth.currentAuthenticatedUser();
      if (user?.attributes?.sub) {
        setCurrentUser(user?.attributes);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleLogout = async () => {
    clearUserData()
    Cookies.remove('accessToken')
    Cookies.remove('iv')
    Cookies.remove('PayxId')
    Cookies.remove('refreshAccessToken')
    localStorage.clear();
    // await Auth.signOut();
    window.location.href = '/login';
  };

  return (
    <div className="btn-hover-box auth_button d-flex justify-content-end">
      {loggedIn ? (
        <>
          <Link className="btn btn-outline-dark me-2" href="/app/dashboard">
            Dashboard
          </Link>
          <button className="btn btn-dark" onClick={handleLogout}>
            {/* Hi, {currentUser?.name ? currentUser?.name : username } */}
            Logout
          </button>
          {/* <div className='btn-hover-box-dropdown p-5'>
            <div>
              <Link href="/app/orders">
                <p className="text-primary">My Orders</p>
              </Link>
              <Link href="/app/messages">
                <p className="text-primary"> Messages</p>
              </Link>
              <Link href="/app/profile">
                <p className="text-primary"> Account</p>
              </Link>
              <a onClick={() => handleLogout()}>
                <p className="text-primary"> Logout</p>
              </a>
            </div>
          </div> */}
        </>
      ) : (
        <>
          {/* {!pathname.includes('/onboarding') && ( */}
            <>
              <Link className="btn btn-dark me-3" href="/login">
                Sign In
              </Link>
              <Link className="btn btn-outline-dark" href="/user-selection">
                Sign Up
              </Link>
            </>
          {/* )} */}
        </>
      )}
    </div>
  );
}

export default AuthControl;
