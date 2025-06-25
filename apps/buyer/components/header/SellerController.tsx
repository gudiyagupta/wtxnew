'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { usePathname, useRouter } from 'next/navigation';
import Cookies from 'js-cookie';

import {
  GET_MSG_UNREAD_COUNT,
  GET_NOTIFICATIONS,
  GET_PROFILE_INFO,
  LOGOUTFCMTOEKN,
  READ_NOTIFICATION,
} from '../../graphql/queries';
import messageIcon from '../../assets/Message.png';
import notification from '../../assets/notification-icon.png';
import toast from 'react-hot-toast';
import moment from 'moment';
import SearchProduct from '../search-producet/search-product-variant';
import { useMessageSocketHook } from 'apps/buyer/utils/useMessageSocketHook';
import { UnReadCountListener } from 'apps/buyer/utils/SocketData';
import {
  MixpanelUserReset,
  trackMixpanelEvent,
} from 'apps/buyer/utils/mixPanel';
import {
  BUYER_LOGOUT,
  BUYER_PREFERRED_LANGUAGE,
} from 'apps/buyer/constants/mix_panel_constant';

const SellerController = () => {
  const router = useRouter();
  const pathname = usePathname();
  const [buyerId, setBuyerId] = useState('');
  const [list, setList] = useState<any>([]);

  const { data: notificationData, refetch: listapi } = useQuery(
    GET_NOTIFICATIONS,
    { fetchPolicy: 'network-only' }
  );
  const [deleteUserDevice] = useMutation(LOGOUTFCMTOEKN);
  const [markNotificationAsRead] = useMutation(READ_NOTIFICATION);
  const [unreadCount, setUnreadCount] = useState(0);
  const { data } = useQuery(GET_MSG_UNREAD_COUNT, {
    fetchPolicy: 'network-only',
  });
  // Call useMessageSocketHook only when pathname is NOT "/message"
  const Messagesocket = useMessageSocketHook(); // Always call the hook

  useEffect(() => {
    if (pathname === '/app/message' || !Messagesocket) return;

    const cleanup = UnReadCountListener(Messagesocket, setUnreadCount);
    return cleanup;
  }, [Messagesocket, pathname]);

  // useEffect(() => {
  //   if (data && data.unreadCount) {
  //     setUnreadCount(data.unreadCount.total);
  //   }
  // }, [data]);
  useEffect(() => {
    if (notificationData && notificationData?.listNotifications) {
      setList(notificationData?.listNotifications?.notificationList);
    }
  }, [notificationData]);
  const CountNumber = Number(data?.unreadCount?.notificationCount);
  const { data: profileData, loading: profileLoader } = useQuery(
    GET_PROFILE_INFO,
    {
      variables: {
        getBuyerId: buyerId,
      },
      skip: !buyerId,
    }
  );

  const buyerData = profileData?.getBuyer?.data;

  useEffect(() => {
    if (buyerData) {
      localStorage.setItem('profile', JSON.stringify(buyerData));
    }
  }, [buyerData]);

  const getBuyerID = () => {
    const userID = window.localStorage.getItem('userId') || '';
    setBuyerId(userID);
  };

  useEffect(() => {
    getBuyerID();
  }, []);
  const [profileName, setProfileName] = useState('');

  useEffect(() => {
    if (buyerData) {
      localStorage.setItem('profile', JSON.stringify(buyerData));
      setProfileName(buyerData?.fullName);
    }
  }, [buyerData]);

  useEffect(() => {
    getBuyerID();
  }, []);

  const handleLogout = async () => {
    const id = localStorage.getItem('FcmTokenId');
    const data = await deleteUserDevice({
      variables: {
        deleteUserDeviceId: id,
      },
    });

    console.log('data', data);
    if (data) {
      // Auth.signOut()
      window.localStorage.clear();
      // trackMixpanelEvent(BUYER_LOGOUT)
      // MixpanelUserReset()
      Cookies.remove('accessToken');
      Cookies.remove('iv');
      Cookies.remove('PayxId');
      Cookies.remove('googtrans');
      Cookies.remove('refreshAccessToken');
      window.location.href = '/';
    }
  };

  const MarkNotificationRead = async (
    AllRead: any,
    indexId?: any,
    read?: boolean,
    typeId?: any,
    type?: any
  ) => {
    if (read) {
      type === 'CHAT'
        ? router.push('app/message')
        : type === 'RFQ'
        ? router.push('app/rfq')
        : type === 'PAYMENT'
        ? router.push('app/transactions')
        : type === 'ORDER'
        ? router.push(`app/orders/track-order/${typeId}`)
        : type === 'QUOTE'
        ? router.push('app/rfq')
        : '';
      return; // Exit the function to avoid making the API call
    }
    console.log('indexedId', indexId);
    try {
      const { data } = await markNotificationAsRead({
        variables: {
          index: AllRead === 'allread' ? undefined : indexId,
        },
      });
      if (data?.markNotificationAsRead?.success) {
        type === 'CHAT'
          ? router.push('app/message')
          : type === 'RFQ'
          ? router.push('app/rfq')
          : type === 'PAYMENT'
          ? router.push('app/transactions')
          : type === 'ORDER'
          ? router.push(`app/orders/track-order/${typeId}`)
          : type === 'QUOTE'
          ? router.push('app/rfq')
          : '';
      } else {
        toast.error(data?.markQuoteUnread?.message);
      }
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
    }
  };

  // const googleTranslateElementInit = () => {
  //   Cookies.set('googtrans', '/en/en');
  //   // @ts-ignore
  //   new window.google.translate.TranslateElement(
  //     {
  //       // pageLanguage: "en",
  //       autoDisplay: false,
  //     },
  //     'google_translate_element'
  //   );
  // };

  // useEffect(() => {
  //   var addScript = document.createElement('script');

  //   addScript.setAttribute(
  //     'src',
  //     '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit'
  //   );
  //   addScript.setAttribute('id', 'google-translate-script');
  //   document.body.appendChild(addScript);

  //   // @ts-ignore
  //   window.googleTranslateElementInit = googleTranslateElementInit;

  //   // hide default Google Translate widget after 2 seconds
  //   const hideTranslateWidget = setTimeout(() => {
  //     const skipTranslateDiv =
  //       document.getElementsByClassName('skiptranslate')[0];
  //     if (skipTranslateDiv) {
  //       // @ts-ignore
  //       skipTranslateDiv.childNodes[0].style.visibility = 'hidden';
  //     }
  //   }, 2000);

  //   return () => {
  //     // Remove the script element from the DOM
  //     // document.body.removeChild(addScript);

  //     // Clear the timeout
  //     // const scriptElement = document.getElementById('google-translate-script');
  //     // if (scriptElement) {
  //     //   document.body.removeChild(scriptElement);
  //     // }
  //     clearTimeout(hideTranslateWidget);
  //   };
  // }, []);
  useEffect(() => {
    // Avoid adding script more than once
    // if (document.getElementById('google-translate-script')) return;

    // Attach init to window before script loads
    // @ts-ignore
    window.googleTranslateElementInit = () => {
      // Clear any previously added widgets
      const element = document.getElementById('google_translate_element');
      if (element) {
        element.innerHTML = '';
      }

      // Set cookie
      Cookies.set('googtrans', '/en/en');
      trackMixpanelEvent(BUYER_PREFERRED_LANGUAGE);

      // Initialize Google Translate
      // @ts-ignore
      new window.google.translate.TranslateElement(
        {
          autoDisplay: false,
        },
        'google_translate_element'
      );
    };

    // Load Google Translate script
    const addScript = document.createElement('script');
    addScript.setAttribute(
      'src',
      '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit'
    );
    addScript.setAttribute('id', 'google-translate-script');
    document.body.appendChild(addScript);

    // Hide the widget visually after load
    // const hideTranslateWidget = setTimeout(() => {
    //   const skipTranslateDiv = document.getElementsByClassName('skiptranslate')[0];
    //   if (skipTranslateDiv) {
    //     // @ts-ignore
    //     skipTranslateDiv.childNodes[0].style.visibility = 'hidden';
    //   }
    // }, 2000);

    return () => {
      // Clean up script and timeout on unmount
      // clearTimeout(hideTranslateWidget);

      // const scriptElement = document.getElementById('google-translate-script');
      // if (scriptElement) {
      //   document.body.removeChild(scriptElement);
      // }

      const element = document.getElementById('google_translate_element');
      if (element) {
        element.innerHTML = '';
      }
    };
  }, []);

  return (
    <>
      <div>
        {!pathname.includes('/onboarding') && (
          <>
            <div
              className={`d-flex ${
                pathname.includes('/app')
                  ? 'justify_navbar align-items-center'
                  : 'justify-content-end align-items-center'
              }`}
            >
              {/* navbar icon */}
              <div
                className={`d-flex align-items-center display_navbar ${
                  pathname.includes('/app') ? 'd-block' : 'd-none'
                }`}
              >
                <a
                  className="text-inherit d-block d-xl-none me-4"
                  data-bs-toggle="offcanvas"
                  href="#offcanvasExample"
                  role="button"
                  aria-controls="offcanvasExample"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="32"
                    height="32"
                    fill="currentColor"
                    className="bi bi-text-indent-right"
                    viewBox="0 0 16 16"
                  >
                    <path d="M2 3.5a.5.5 0 0 1 .5-.5h11a.5.5 0 0 1 0 1h-11a.5.5 0 0 1-.5-.5zm10.646 2.146a.5.5 0 0 1 .708.708L11.707 8l1.647 1.646a.5.5 0 0 1-.708.708l-2-2a.5.5 0 0 1 0-.708l2-2zM2 6.5a.5.5 0 0 1 .5-.5h6a.5.5 0 0 1 0 1h-6a.5.5 0 0 1-.5-.5zm0 3a.5.5 0 0 1 .5-.5h6a.5.5 0 0 1 0 1h-6a.5.5 0 0 1-.5-.5zm0 3a.5.5 0 0 1 .5-.5h11a.5.5 0 0 1 0 1h-11a.5.5 0 0 1-.5-.5z"></path>
                  </svg>
                </a>
              </div>
              <div className="d-none d-md-block d-flex align-items-center w-50 px-2">
                <SearchProduct />
              </div>
              {/* navbar options */}
              <ul className="list-unstyled d-flex align-items-center mb-0 ms-2 ms-lg-0">
                {/* {pathname.includes('/app') && ( */}

                {/* )} */}

                {/* google translate */}
                <li>
                  <div id="google_translate_element"></div>{' '}
                </li>

                {/* notifications */}
                <li className="dropdown ms-2">
                  <a
                    className="d-flex align-items-center w-auto cursor-pointer"
                    href=""
                    role="button"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                    onClick={() => {
                      listapi();
                    }}
                  >
                    <div className="notification-icon">
                      <img src={notification.src} alt="bell" />
                      {CountNumber > 0 && (
                        <span
                          className={`notification-count ${
                            pathname === '/payx'
                              ? 'notification-count-payx'
                              : 'notification-count-buyer'
                          }`}
                        >
                          {CountNumber > 99 ? '99+' : CountNumber}
                        </span>
                      )}
                    </div>

                    <p className="m-0 ms-2 text-primary d-none d-lg-block">
                      Notifications
                    </p>
                  </a>
                  <div
                    className="dropdown-menu dropdown-menu-end p-0 nots-menu"
                    style={{
                      boxShadow: '0px 4px 4px 0px #0000001A',
                      height: '410px',
                      width: '590px',
                      overflowY: 'scroll',
                    }}
                  >
                    {list?.length > 0 ? (
                      <div className="border-top px-2 py-1">
                        <div className="p-2 d-flex align-items-center justify-content-between">
                          <h2 className="header-main-2">Notifications</h2>
                          <div
                            onClick={() => MarkNotificationRead('allread')}
                            className="cursor-pointer "
                          >
                            <span>
                              <img
                                src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-kouc5tc75p.png"
                                alt="tick"
                              />
                            </span>
                            <span> Mark as all read</span>
                          </div>
                        </div>
                        {list?.slice(0, 10)?.map?.((item: any) => (
                          <div
                            key={item?.typeId}
                            className="d-flex justify-content-between cursor-pointer nots-container"
                          >
                            <div
                              className="d-flex w-100"
                              onClick={() =>
                                MarkNotificationRead(
                                  'read',
                                  item?.index,
                                  item?.read,
                                  item?.typeId,
                                  item?.type
                                )
                              }
                            >
                              {item?.read ? (
                                <span className="read-dot"></span>
                              ) : (
                                <span className="message-dot"></span>
                              )}

                              <h2 className="header-main-1-a">
                                {item?.content}
                              </h2>
                            </div>
                            <div className="w-15">
                              <span>
                                {moment(item?.createdAt)?.format('lll')}
                              </span>
                            </div>
                          </div>
                        ))}

                        <div
                          onClick={(e: any) => {
                            e.preventDefault();
                            router.push('/app/notification');
                          }}
                        >
                          <p className="see-all">See all</p>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center mt-4">
                        {' '}
                        No Notification Found
                      </div>
                    )}
                  </div>
                </li>

                {/* messages */}
                <li className="dropdown ms-4">
                  <a
                    href="/app/message"
                    className="d-flex align-items-center w-auto"
                  >
                    <div className="notification-icon">
                      <img src={messageIcon.src} alt="bell" />
                      {unreadCount > 0 && (
                        <span className={`notification-count ${
                            pathname === '/payx'
                              ? 'notification-count-payx'
                              : 'notification-count-buyer'
                          }`}>
                          
                          {unreadCount > 99 ? '99+' : unreadCount}
                        </span>
                       )}
                    </div>

                    <p className="m-0 ms-2 text-primary d-none d-lg-block">
                      Messages
                    </p>
                  </a>
                </li>

                {/* profile */}
                <li className="dropdown ms-4">
                  <button
  type="button"
  className="d-block w-auto bg-transparent border-0"
  data-bs-toggle="dropdown"
  aria-expanded="false"
>
  <div className="d-flex align-items-center">
    <img
      src={
        buyerData?.image ||
        'https://wtx-cdn.s3.amazonaws.com/img/profile.png'
      }
      width={200}
      alt=""
      className="avatar avatar-md rounded-circle"
    />
    {profileName?.length > 0 && (
      <p
        className="m-0 ms-2 text-primary d-none d-sm-block no-translate"
        translate="no"
      >
        {`${profileName?.slice(0, 20)}${
          profileName?.length > 20 ? '...' : ''
        }`}
      </p>
    )}
  </div>
</button>

                  {/* <a
                    href=""
                    className="d-block w-auto"
                    role="button"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                  >
                    <div className="d-flex align-items-center">
                      <img
                        src={
                          buyerData?.image ||
                          'https://wtx-cdn.s3.amazonaws.com/img/profile.png'
                        }
                        width={200}
                        alt=""
                        className="avatar avatar-md rounded-circle"
                      />
                      {profileName?.length > 0 && (
                        <p
                          className="m-0 ms-2 text-primary d-none d-sm-block no-translate"
                          translate="no"
                        >
                          {`${profileName?.slice(0, 20)}${
                            profileName?.length > 20 ? '...' : ''
                          }`}
                        </p>
                      )}
                    </div>
                  </a> */}
                  {/* dropdown */}
                  <div className="dropdown-menu dropdown-menu-end p-0">
                    <div className="border-top px-1 py-1">
                      <div>
                        <ul className="list-unstyled py-3">
                          <li>
                            <p
                              className="dropdown-item m-0"
                              style={{
                                cursor: 'pointer',
                                borderBottom: '1px solid #dfe2e1',
                              }}
                            >
                              Hi&nbsp;
                              {`${profileName?.slice(0, 20)}${
                                profileName?.length > 20 ? '...' : ''
                              }`}
                            </p>
                          </li>
                          <li>
                            <a
                              className="dropdown-item"
                              style={{ cursor: 'pointer' }}
                              onClick={() =>
                                (window.location.href = '/search-page')
                              }
                              // className="dropdown-item"
                              // style={{ cursor: 'pointer' }}
                              // href="/search-page"
                            >
                              Search Products
                            </a>
                          </li>
                          <li>
                            <a
                              className="dropdown-item"
                              style={{ cursor: 'pointer' }}
                              onClick={() =>
                                (window.location.href = '/app/dashboard')
                              }
                              // className="dropdown-item"
                              // style={{ cursor: 'pointer' }}
                              // href="/search-page"
                            >
                              Dashboard
                            </a>
                            {/* <Link
                              className="dropdown-item"
                              style={{ cursor: 'pointer' }}
                              href="/app/dashboard"
                            >
                              Dashboard
                            </Link> */}
                          </li>
                          <li>
                            <a
                              className="dropdown-item"
                              style={{ cursor: 'pointer' }}
                              onClick={() =>
                                (window.location.href = '/app/orders')
                              }
                              // className="dropdown-item"
                              // style={{ cursor: 'pointer' }}
                              // href="/search-page"
                            >
                              Orders
                            </a>
                            {/* <Link
                              className="dropdown-item"
                              style={{ cursor: 'pointer' }}
                              href="/app/orders"
                            >
                              Orders
                            </Link> */}
                          </li>
                          <li>
                            <a
                              className="dropdown-item"
                              style={{ cursor: 'pointer' }}
                              onClick={() =>
                                (window.location.href = '/app/message')
                              }
                              // className="dropdown-item"
                              // style={{ cursor: 'pointer' }}
                              // href="/search-page"
                            >
                              Messages
                            </a>
                            {/* <Link
                              className="dropdown-item"
                              style={{ cursor: 'pointer' }}
                              href="/app/message"
                            >
                              Messages
                            </Link> */}
                          </li>
                          <li>
                            <a
                              className="dropdown-item"
                              style={{ cursor: 'pointer' }}
                              onClick={() =>
                                (window.location.href = '/app/rfq')
                              }
                              // className="dropdown-item"
                              // style={{ cursor: 'pointer' }}
                              // href="/search-page"
                            >
                              RFQ & PO
                            </a>
                            {/* <Link
                              className="dropdown-item"
                              style={{ cursor: 'pointer' }}
                              href="/app/rfq"
                            >
                              RFQ & PO
                            </Link> */}
                          </li>
                          <li>
                            <a
                              className="dropdown-item"
                              style={{ cursor: 'pointer' }}
                              onClick={() =>
                                (window.location.href = '/app/profile')
                              }
                              // className="dropdown-item"
                              // style={{ cursor: 'pointer' }}
                              // href="/search-page"
                            >
                              My Profile
                            </a>
                            {/* <Link
                              className="dropdown-item"
                              style={{ cursor: 'pointer' }}
                              href="/app/profile"
                            >
                              My Profile
                            </Link> */}
                          </li>
                          <li>
                            <button
                              className="dropdown-item"
                              style={{
                                cursor: 'pointer',
                                borderTop: '1px solid #dfe2e1',
                              }}
                              onClick={handleLogout}
                            >
                              Sign Out
                            </button>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </li>
              </ul>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default SellerController;
