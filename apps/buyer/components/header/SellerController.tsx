'use client';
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
import toast from 'react-hot-toast';
import SearchProduct from '../search-producet/search-product-variant';
import { useMessageSocketHook } from 'apps/buyer/utils/useMessageSocketHook';
import { UnReadCountListener } from 'apps/buyer/utils/SocketData';
import { NotificationListener } from 'apps/buyer/utils/notificationSocket';
import { useNotificationSocketHook } from 'apps/buyer/utils/useNotificationSocketHook';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { BUYER_PREFERRED_LANGUAGE } from 'apps/buyer/constants/mix_panel_constant';
import ProfileDropdown from '../profileMenu/profileMenu';
import { clearAllCookies } from 'apps/buyer/utils/functions';
import { resolveBuyerNotificationType } from 'apps/buyer/utils/notificationType';
import NotificationDropdown from '../profileMenu/notificationMenu';
import VoiceNavigation from '../voice-navigation/VoiceNavigation';
import LanguageDropdown from '../currency/language-currency';

const SellerController = () => {
  const router = useRouter();
  const pathname = usePathname();
  const [buyerId, setBuyerId] = useState('');
  const [list, setList] = useState<any>([]);
  const [socketUnreadActive, setSocketUnreadActive] = useState(false);
  const { data: notificationData, refetch: listapi } = useQuery(
    GET_NOTIFICATIONS,
    { fetchPolicy: 'cache-first' }
  );
  const [deleteUserDevice] = useMutation(LOGOUTFCMTOEKN);
  const [markNotificationAsRead] = useMutation(READ_NOTIFICATION);
  const [unreadCount, setUnreadCount] = useState(0);
  const { data } = useQuery(GET_MSG_UNREAD_COUNT, {
    fetchPolicy: 'network-only',
  });
  // Call useMessageSocketHook only when pathname is NOT "/message"
  const Messagesocket = useMessageSocketHook(); // Always call the hook
  const notificationSocket = useNotificationSocketHook();

  useEffect(() => {
    if (
      pathname !== '/app/message' &&
      data?.unreadCount?.total !== undefined &&
      !socketUnreadActive
    ) {
      setUnreadCount(data.unreadCount.total);
    }
  }, [pathname, data, socketUnreadActive]);

  useEffect(() => {
    if (pathname === '/app/message' || !Messagesocket) return;
    const handleUnreadCount = (count: number) => {
      setUnreadCount(count);
      setSocketUnreadActive(true); // Only set true when event is received
    };

    const cleanup = UnReadCountListener(Messagesocket, handleUnreadCount);
    return cleanup;
  }, [Messagesocket, pathname]);

  useEffect(() => {
    if (notificationData && notificationData?.listNotifications) {
      setList(notificationData?.listNotifications?.notificationList);
    }
  }, [notificationData]);

  useEffect(() => {
    if (!notificationSocket) return;

    const cleanup = NotificationListener(notificationSocket, () => {
      listapi();
    });

    return cleanup;
  }, [notificationSocket, listapi]);

  const CountNumber = Number(notificationData?.listNotifications?.unreadCount);
  // const CountNumber = Number(data?.unreadCount?.notificationCount);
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
    const userID = Cookies.get('userId') || '';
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
    const id = Cookies.get('FcmTokenId');
    const data = await deleteUserDevice({
      variables: {
        deleteUserDeviceId: id,
      },
    });

    if (data) {
      // Auth.signOut()
      window.localStorage.clear();
      clearAllCookies();
      window.location.href = '/';
    }
  };

  const MarkNotificationRead = async (
    AllRead: any,
    indexId?: any,
    read?: boolean,
    typeId?: any,
    type?: any,
    title?: any,
    content?: any,
    app?: any
  ) => {
    const notificationType = resolveBuyerNotificationType({
      type,
      title,
      content,
      app,
    });

    if (read) {
      notificationType === 'CHAT'
        ? router.push('app/message')
        : notificationType === 'RFQ'
          ? router.push('app/new-rfq')
          : notificationType === 'PAYMENT'
            ? router.push('app/transactions')
            : notificationType === 'ORDER'
              ? router.push(`app/active-order/track-order/${typeId}`)
              : notificationType === 'QUOTE'
                ? router.push('app/new-rfq')
                : '';
      return; // Exit the function to avoid making the API call
    }
    try {
      const { data } = await markNotificationAsRead({
        variables: {
          index: AllRead === 'allread' ? undefined : indexId,
        },
      });
      if (data?.markNotificationAsRead?.success) {
        toast.success(data?.markNotificationAsRead?.message);
        notificationType === 'CHAT'
          ? router.push('app/message')
          : notificationType === 'RFQ'
            ? router.push('app/new-rfq')
            : notificationType === 'PAYMENT'
              ? router.push('app/transactions')
              : notificationType === 'ORDER'
                ? router.push(`app/active-order/track-order/${typeId}`)
                : notificationType === 'QUOTE'
                  ? router.push('app/new-rfq')
                  : '';
        listapi()
      } else {
        toast.error(data?.markNotificationAsRead?.message);
      }
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
    }
  };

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
      const isLangCookie = Cookies.get('googtrans');
      if (!isLangCookie) {
        Cookies.set('googtrans', '/en/en');
      }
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

    return () => {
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
              className={`d-flex ${pathname.includes('/app')
                ? 'justify_navbar align-items-center justify-content-between'
                : 'justify-content-end align-items-center'
                }`}
            >
              {/* navbar icon */}
              <div
                className={`d-flex align-items-center display_navbar ${pathname.includes('/app') ? 'd-block' : 'd-none'
                  }`}
              >
                <button
                  className="text-inherit d-block d-xl-none me-4 btn btn-link p-0"
                  type="button"
                  data-bs-toggle="offcanvas"
                  data-bs-target="#offcanvasExampleMobile"
                  aria-controls="offcanvasExampleMobile"
                  aria-label="Open sidebar"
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
                </button>
              </div>
              {pathname !== '/' &&
                !pathname?.includes('search-page') &&
                !pathname?.includes('seller-search-page') && (
                  <div className="d-none d-md-block d-flex align-items-center w-75 px-2 "
                    style={{ marginLeft: "25px" }}>
                    <SearchProduct />
                  </div>
                )}
              {/* navbar options */}
              <ul className="list-unstyled d-flex align-items-center mb-0 ms-2 ms-lg-0">




                {/* voice navigation */}
                <li className="ms-3">
                  <VoiceNavigation />
                </li>

                {/* notifications */}

                <NotificationDropdown
                  list={list}
                  CountNumber={CountNumber}
                  MarkNotificationRead={MarkNotificationRead}
                  pathname={pathname}
                />

                {/* messages */}

                {
                  pathname === '/' && (
                    <>
                      <li className="dropdown ms-4">
                        <a
                          href="/app/message"
                          className="d-flex align-items-center w-auto"
                        >
                          <div className="notification-icon">
                            <img src={messageIcon.src} alt="bell" />
                            {unreadCount > 0 && (
                              <span
                                className={`notification-count ${pathname.includes('/payx')
                                  ? 'notification-count-payx'
                                  : 'notification-count-buyer'
                                  }`}
                              >
                                {unreadCount > 99 ? '99+' : unreadCount}
                              </span>
                            )}
                          </div>

                          <p className="m-0 ms-2 text-primary d-none d-lg-block">
                            Messages
                          </p>
                        </a>
                      </li>
                    </>
                  )
                }
                {/* Profile dropdown: show on all routes except under /app/ */}
                {!pathname.startsWith('/app') && (
                  <ProfileDropdown
                    buyerData={buyerData}
                    profileName={profileName}
                    handleLogout={handleLogout}
                  />
                )}
                <LanguageDropdown />
              </ul>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default SellerController;
