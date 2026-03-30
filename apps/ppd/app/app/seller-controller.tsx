// @ts-nocheck
'use client';
import { GraphQLQuery } from '@aws-amplify/api';
import { API, Auth } from 'aws-amplify';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import Cookies from 'js-cookie';
import { useApolloClient, useMutation, useQuery } from '@apollo/client';
import moment from 'moment';
// custom
import messageIcon from '../../../ppd/assets/message-icon.svg';
import { BELL_ICON } from 'libs/shared/new-rfq/assets';
import Message from './message';
import { usePathname, useRouter } from 'next/navigation';
import { handleDeleteFCM, handleGlobalLogout } from 'apps/ppd/utils/functions';
import { useMessageSocketHook } from 'apps/ppd/utils/useMessageSocketHook';
import { UnReadCountListener } from 'apps/ppd/utils/messageSocket';
import { NotificationListener } from 'apps/ppd/utils/notificationSocket';
import { useNotificationSocketHook } from 'apps/ppd/utils/useNotificationSocketHook';
import { resolvePpdNotificationType } from 'apps/ppd/utils/notificationType';
// api
import {
  GET_MSG_UNREAD_COUNT,
  GET_NOTIFICATIONS,
  GET_USER_DATA,
} from 'apps/ppd/graphql/queries';
import { MARK_AS_READ_MUTATION } from 'apps/ppd/graphql/mutation/query';
import { trackMixpanelEvent } from 'apps/ppd/utils/mixPanel';
import { PPD_PREFERRED_LANGUAGE } from 'apps/ppd/constants/mix_panel_constant';
import VoiceNavigation from 'apps/ppd/components/voice-navigation';
import { Globe } from 'lucide-react';

const SellerController = () => {
  const pathname = usePathname();
  const router = useRouter();
  const client = useApolloClient();
  const [user, setUser] = useState<any>({});
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [socketUnreadActive, setSocketUnreadActive] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const notificationDropdownRef = useRef<HTMLLIElement | null>(null);
  const userId = Cookies.get('userId')

  const { data } = useQuery(GET_MSG_UNREAD_COUNT, {
    fetchPolicy: 'network-only',
  });

  const { data: userProfile } = useQuery(GET_USER_DATA, {
    variables: {
      getUserId: userId
    },
    fetchPolicy: 'network-only',
  });
  const image = userProfile?.getUser?.data?.image

  // Store payxAccountId and payxRefreshToken in cookies when user data loads (for PayX socket)
  useEffect(() => {
    const userData = userProfile?.getUser?.data;
    if (!userData?.payxAccountId) return;
    const payxAccounts = userData?.payxAccounts;
    const linkedAccount =
      Array.isArray(payxAccounts) &&
      payxAccounts.find(
        (acc: any) =>
          acc?.payxAccount === userData?.payxAccountId ||
          acc?.isPayxAccountLink === true
      );
    const refreshToken = linkedAccount?.refreshAccessToken;
    if (refreshToken) {
      Cookies.set('payxRefreshToken', refreshToken, { expires: 7, secure: true });
      Cookies.set('payxAccountId', userData.payxAccountId, {
        expires: 7,
        secure: true,
      });
    }
  }, [userProfile?.getUser?.data]);

  const [markAsReadNotification] = useMutation(MARK_AS_READ_MUTATION);
  const {
    data: notificationData,
    loading,
    refetch: listApi,
  } = useQuery(GET_NOTIFICATIONS);
  const list = notificationData?.listNotifications?.notificationList;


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
    if (!notificationSocket) return;

    const cleanup = NotificationListener(notificationSocket, () => {
      listApi();
    });

    return cleanup;
  }, [notificationSocket, listApi]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        notificationDropdownRef.current &&
        !notificationDropdownRef.current.contains(event.target as Node)
      ) {
        setIsNotificationOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);



  const handleNavigate = () => {
    setIsNotificationOpen(false);
    window.location.href = '/app/notifications';
    // router.push('/app/notifications');
  };
  const handleProfile = () => {
    router.push('/app/profile');
  };

  const handleNotificationRedirection = (data: any) => {
    const notificationType = resolvePpdNotificationType(data);
    setIsNotificationOpen(false);

    switch (notificationType) {
      case 'CHAT':
        return router.push('app/message');
      case 'RFQ':
        return router.push('app/new-rfq');
      case 'PAYMENT':
        return router.push('app/transactions');
      case 'ORDER':
        return router.push(`/app/active-order/${data?.typeId}`);

      default:
        break;
    }
  };

  const handleNotificationToggle = (
    event: React.MouseEvent<HTMLAnchorElement>
  ) => {
    event.preventDefault();
    setIsNotificationOpen((previousState) => !previousState);
  };
  const handleMarkAsRead = async (data: any, index: string) => {
    try {
      const { data: newData } = await markAsReadNotification({
        variables: {
          index: index || '',
        },
      });
      if (newData?.markNotificationAsRead?.success) {
        listApi();
        if (data) {
          handleNotificationRedirection(data);
        }
      }
    } catch (err) {
      console.log('Error', err);
    }
  };
  const googleTranslateElementInit = () => {
    const isLangCookie = Cookies.get('googtrans');
    if (!isLangCookie) {
      Cookies.set('googtrans', '/en/en');
    }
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
    var addScript = document?.createElement('script');
    trackMixpanelEvent(PPD_PREFERRED_LANGUAGE);
    addScript.setAttribute(
      'src',
      '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit'
    );
    document?.body?.appendChild(addScript);

    // @ts-ignore
    window.googleTranslateElementInit = googleTranslateElementInit;

    // hide default Google Translate widget after 2 seconds
    const hideTranslateWidget = setTimeout(() => {
      const skipTranslateDiv =
        document?.getElementsByClassName('skiptranslate')?.[0];
      if (skipTranslateDiv) {
        // @ts-ignore
        skipTranslateDiv.childNodes[0].style.visibility = 'hidden';
      }
    }, 2000);

    // clear timeout on unmount
    return () => clearTimeout(hideTranslateWidget);
  }, []);
  const notificationCount = Number(notificationData?.listNotifications?.unreadCount ?? 0);
  return (
    <div>
      <ul className="list-unstyled d-flex align-items-center mb-0 ms-5 ms-lg-0 px-2 px-md-0">
        {/* <p className='mt-3'>Welcome, {user?.name}</p> */}
        {/* google translate */}


        <li className="ms-3">
          <VoiceNavigation />
        </li>

        <li className="dropdown ms-3" ref={notificationDropdownRef}>
          <a
            href=""
            role="button"
            aria-expanded={isNotificationOpen}
            className="position-relative"
            onClick={handleNotificationToggle}
          >
            <img
              src={BELL_ICON.src}
              alt="bell"
              height={24}
              width={24}
            />
            {notificationCount > 0 && (
              <div className="msg-count">{notificationCount}</div>
            )}
          </a>
          <div
            className={`dropdown-menu dropdown-menu-end p-0 nots-menu ppd-notification-menu${isNotificationOpen ? ' show' : ''
              }`}
            style={{
              boxShadow: '0px 4px 4px 0px #0000001A',
              maxHeight: 'auto',
              height: 'auto',
              width: '562px',
            }}
          >
            <div className="border-top px-1 py-1 notification-wrapper-scroll">
              <div className="p-2 d-flex align-items-center justify-content-between">
                <h2 className="header-main-2">Notifications</h2>
                {notificationCount > 0 && (
                  <div>
                    <span>
                      <img
                        src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-kouc5tc75p.png"
                        alt="tick"
                      />
                    </span>
                    <span
                      className="cursor-pointer"
                      onClick={() => handleMarkAsRead(null, '')}
                    >
                      {' '}
                      Mark all as read
                    </span>
                  </div>
                )}
              </div>
              <div className="notification-wrapper">
                {list?.length ? (
                  list?.slice(0, 5)?.map((item: any, idx: number) => (
                    <div
                      className="p-2 d-flex justify-content-between align-items-center cursor-pointer"
                      key={idx}
                      onClick={() => handleMarkAsRead(item, item?.index)}
                    >
                      <div className="d-flex align-items-center w-370">
                        {!item?.read && <div className="message-dot"></div>}
                        <div className="header-main-1-a">{item?.content}</div>
                      </div>
                      <div>
                        <span>
                          {moment(item?.createdAt)?.format('MMM DD YYYY,HH:mm')}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className='d-flex justify-content-center align-items-center' style={{
                    height: "100px"
                  }} >
                    <div className=" mt-4 mb-4">No Notification Found</div>
                  </div>

                )}
              </div>

              {list?.length > 5 ? (
                <div>
                  <p className="see-all" onClick={handleNavigate}>
                    See all
                  </p>
                </div>
              ) : null}
            </div>
          </div>
        </li>

        <li className='d-flex align-items-center ms-3 gap-1'>
          <Globe size={22} className="text-dark " />
          <div id="google_translate_element"></div>{' '}
        </li>
      </ul>
    </div>
  );
};

export default SellerController;

