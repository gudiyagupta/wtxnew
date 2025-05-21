'use client';

import { clearUserData } from 'apps/buyer/utils/functions';
import { Auth } from 'aws-amplify';
import Cookies from 'js-cookie';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import SearchProduct from '../search-producet/search-product-variant';
import { MixpanelUserReset, trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { BUYER_LOGOUT, BUYER_PREFERRED_LANGUAGE } from 'apps/buyer/constants/mix_panel_constant';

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
  const googleTranslateElementInit = () => {
    Cookies.set('googtrans', '/en/en');
      //  trackMixpanelEvent(BUYER_PREFERRED_LANGUAGE)
    // @ts-ignore
    new window.google.translate.TranslateElement(
      {
        // pageLanguage: "en",
        autoDisplay: false,
      },
      'google_translate_element'
    );
  };
  useEffect(() => {
    var addScript = document.createElement('script');

    addScript.setAttribute(
      'src',
      '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit'
    );
    addScript.setAttribute('id', 'google-translate-script');
    document.body.appendChild(addScript);

    // @ts-ignore
    window.googleTranslateElementInit = googleTranslateElementInit;

    // hide default Google Translate widget after 2 seconds
    // const hideTranslateWidget = setTimeout(() => {
    //   const skipTranslateDiv =
    //     document.getElementsByClassName('skiptranslate')[0];
    //   if (skipTranslateDiv) {
    //     // @ts-ignore
    //     skipTranslateDiv.childNodes[0].style.visibility = 'hidden';
    //   }
    // }, 2000);

    // return () => {
    //   // clearTimeout(hideTranslateWidget);
    // };
    // Remove raw text nodes like "Powered by"
    const removePoweredBy = setInterval(() => {
      const treeWalker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
        null
      );

      let node;
      while ((node = treeWalker.nextNode())) {
        if (node.textContent && node.textContent.includes('Powered by')) {
          node.textContent = '';
        }
      }
    }, 300);

    // Stop checking after a few seconds
    setTimeout(() => clearInterval(removePoweredBy), 5000);
  }, []);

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
    clearUserData();
    Cookies.remove('accessToken');
    Cookies.remove('iv');
      // trackMixpanelEvent(BUYER_LOGOUT)
      // MixpanelUserReset()
    Cookies.remove('PayxId');
    Cookies.remove('googtrans');
    Cookies.remove('refreshAccessToken');
    localStorage.clear();
    // await Auth.signOut();
    window.location.href = '/login';
  };

  return (
    <div className="btn-hover-box auth_button ">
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
            <div className="d-flex align-items-center justify-content-end justify-content-lg-between">
              <div className="d-none d-md-block ms-4 w-50 ms-lg-18 px-2">
                <SearchProduct />
              </div>
              <div className="d-flex align-items-center">
                <div className="mx-1">
                  <div id="google_translate_element"></div>{' '}
                </div>

                <Link className="btn btn-dark me-2 text-nowrap" href="/login">
                  Sign In
                </Link>
                <Link
                  className="btn btn-outline-dark text-nowrap"
                  href="/user-selection"
                >
                  Sign Up
                </Link>
              </div>
            </div>
          </>
          {/* )} */}
        </>
      )}
    </div>
  );
}

export default AuthControl;
