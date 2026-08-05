'use client';

import { clearAllCookies, clearUserData } from 'apps/buyer/utils/functions';
import { Auth } from 'aws-amplify';
import Cookies from 'js-cookie';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import SearchProduct from '../search-producet/search-product-variant';
import { MixpanelUserReset, trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { BUYER_LOGOUT, BUYER_PREFERRED_LANGUAGE } from 'apps/buyer/constants/mix_panel_constant';
import { Globe } from 'lucide-react';
import { AiOutlineUser } from "react-icons/ai";
import LanguageDropdown from '../currency/language-currency';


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
      const token = Cookies.get('accessToken');
      if (token) setLoggedIn(true);

      // else{
      //   window.location.href = "/login"
      // }
    } catch (error) {
      console.log(error);
    }
  }
  const googleTranslateElementInit = () => {
    const isLangCookie = Cookies.get('googtrans');
    if(!isLangCookie){
    Cookies.set('googtrans', '/en/en');
    }
       trackMixpanelEvent(BUYER_PREFERRED_LANGUAGE)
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
    const addScript = document.createElement('script');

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
    clearAllCookies()
    trackMixpanelEvent(BUYER_LOGOUT)
    MixpanelUserReset()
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
            <div className="d-flex align-items-center justify-content-end ">
              {pathname !== '/' && <div className="d-none d-md-block ms-4 w-50 ms-lg-18 px-2">
                <SearchProduct />
              </div>}
              <div className="d-flex align-items-center gap-3 buyer-auth-actions">
                {/* Language Selector */}
                <div className='list-unstyled buyer-auth-language'>

                <LanguageDropdown/>
                </div>
                {/* <div className="d-flex align-items-center gap-2">
                  <Globe size={16} className="text-black" />
                  <div id="google_translate_element"></div>
                  
                </div> */}

                {/* Sign In */}
                <Link 
                  className="d-flex align-items-center fw-bold gap-1 text-black text-nowrap text-decoration-none" 
                  href="/login"
                >
                  <AiOutlineUser size={16} />
                  <span>Sign In</span>
                </Link>

                {/* Create Account Button */}
                <Link
                  className="btn btn-dark text-nowrap fw-bold"
                  href="/user-selection"
                >
                  Create an Account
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
