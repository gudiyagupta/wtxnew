'use client';
// third party
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useQuery, useMutation, useApolloClient } from '@apollo/client';
import { GraphQLQuery } from '@aws-amplify/api';
import toast from 'react-hot-toast';
import { API } from 'aws-amplify';
import Cookies from 'js-cookie';
// custom
import messageIcon from '../../../seller/assets/Message.png';
import {
  formatDate,
  handleDeleteFCM,
  handleGlobalLogout,
  NotificationListener,
  trackMixpanelEvent,
  UnReadCountListener,
  useMessageSocketHook,
  useNotificationSocketHook,
} from 'apps/seller/utils';
import { resolveSellerNotificationType } from 'apps/seller/utils/notificationType';
import { TRACK_PREFERRED_LANGUAGE } from 'apps/seller/constants';
// api
import { GET_NOTIFICATION_LIST } from 'apps/seller/graphql/queries/notifications';
import { MARK_AS_READ_NOTIFICATION } from 'apps/seller/graphql/mutation/notifications';
import { GET_USER_DETAILS } from '../../graphql/queries/profile';
import { GET_MSG_UNREAD_COUNT } from 'apps/seller/graphql/queries';
import VoiceNavigation from 'apps/seller/components/voice-navigation';
import { BELL_ICON } from 'libs/shared/new-rfq/assets';
import { Globe } from 'lucide-react';

const SellerController = () => {
  const router = useRouter();
  const client = useApolloClient();
  const pathname = usePathname();
  // message count
  const [unreadCount, setUnreadCount] = useState<number>(0);

  const [currentSeller, setcurrentSeller] = useState<any>(null);
  const [seller, setSeller] = useState<any>({});
  const [sellers, setSellers] = useState<any>({});
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(true);
  const [socketUnreadActive, setSocketUnreadActive] = useState(false);

  useEffect(() => {
    const getToken = Cookies.get('userId');
    if (getToken) {
      setcurrentSeller(getToken);
    }
  }, []);

  const Messagesocket = useMessageSocketHook(); // Always call the hook
  const notificationSocket = useNotificationSocketHook();

  useEffect(() => {
    if (pathname === '/app/message' || !Messagesocket) return;
    const handleUnreadCount = (count: number) => {
      setUnreadCount(count);
      setSocketUnreadActive(true); // Only set true when event is received
    };

    const cleanup = UnReadCountListener(Messagesocket, handleUnreadCount);
    return cleanup;
  }, [Messagesocket, pathname]);

  // api - msg unread count
  const { data: unreadCountData, refetch: refetchCount } = useQuery(
    GET_MSG_UNREAD_COUNT,
    {
      // pollInterval: isLoggedIn ? 10000 : 0,
      fetchPolicy: 'network-only',
    }
  );

  useEffect(() => {
    if (
      pathname !== '/app/message' &&
      unreadCountData?.unreadCount?.total !== undefined &&
      !socketUnreadActive
    ) {
      setUnreadCount(unreadCountData.unreadCount.total);
    }
  }, [pathname, unreadCountData, socketUnreadActive]);

  // notification count
  const CountNumber = Number(unreadCountData?.unreadCount?.notificationCount);

  // api - get notification list
  const {
    data: notificationData,
    loading: notificationListLoading,
    refetch: refetchNotification,
  } = useQuery(GET_NOTIFICATION_LIST, {
    fetchPolicy: 'cache-first',
  });

  const notificationList =
    notificationData?.listNotifications?.notificationList;

  // api - mark as read
  const [markAsReadAction] = useMutation(MARK_AS_READ_NOTIFICATION);

  useEffect(() => {
    if (!notificationSocket) return;

    const cleanup = NotificationListener(notificationSocket, () => {
      refetchNotification();
      refetchCount();
    });

    return cleanup;
  }, [notificationSocket, refetchNotification, refetchCount]);

  // function to call api - mark as read all notification
  const handleMarkAsRead = async (index?: string) => {
    const variables = index ? { index: index } : {};
    try {
      const { data } = await markAsReadAction({ variables });
      if (data?.markNotificationAsRead?.success) {
        if (!index) toast.success(data?.markNotificationAsRead?.message);
        refetchNotification();
        refetchCount();
      } else {
        toast.error(data?.markNotificationAsRead?.message);
      }
    } catch (error: any) {
      console.log(error);
    }
  };

  // redirection route
  const getRedirectionRoute = (type: string) => {
    switch (type) {
      case 'RFQ':
        return '/app/new-rfq';
      case 'CHAT':
        return '/app/message';
      case 'QUOTE':
        return '/app/new-rfq';
      case 'PAYMENT':
        return '/app/payment';
      case 'ORDER':
        return '/app/active-order';
      case 'PRODUCT':
        return '/app/product';
      default:
        return (window.location.href = '/app/notifications');
    }
  };

  // function to handle message redirection
  const handleMessageRedirection = (type: string) => {
    if (type !== '' && type !== 'OTHER') {
      const route = getRedirectionRoute(type);
      router.push(route);
    }
  };

  const { data } = useQuery(GET_USER_DETAILS, {
    variables: {
      sellerId: currentSeller,
    },
    skip: !currentSeller,
  });
  const SellerDetail = data?.getSellerDetailsById?.data;

  useEffect(() => {
    const sellerData = data?.getSellerDetailsById?.data;
    if (sellerData?.refreshAccessToken) {
      Cookies.set('payxRefreshToken', sellerData?.refreshAccessToken);
      Cookies.set('payxAccountId', sellerData?.payxAccountId);
    }
  }, [data?.getSellerDetailsById?.data]);

  const handleGetPresentSeller = async (data: any) => {
    try {
      const presentSellerData: any = await API.graphql<GraphQLQuery<any>>({
        query: sellerUsersByUserId,
        variables: {
          filter: { sellerId: { eq: data?.sellerId } },
          userId: seller?.userId,
        },
      });
      localStorage.setItem(
        'seller',
        JSON.stringify(presentSellerData?.data?.sellerUsersByUserId?.items[0])
      );
      window.location.reload();
    } catch (err) {
      console.log(err);
    }
  };
  const googleTranslateElementInit = () => {
    const isLangCookie = Cookies.get('googtrans');
    if (!isLangCookie) {
      Cookies.set('googtrans', '/en/en');
    }
    trackMixpanelEvent(TRACK_PREFERRED_LANGUAGE);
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
    document.body.appendChild(addScript);

    // @ts-ignore
    window.googleTranslateElementInit = googleTranslateElementInit;

    // hide default Google Translate widget after 2 seconds
    const hideTranslateWidget = setTimeout(() => {
      const skipTranslateDiv =
        document.getElementsByClassName('skiptranslate')[0];
      if (skipTranslateDiv) {
        // @ts-ignore
        skipTranslateDiv.childNodes[0].style.visibility = 'hidden';
      }
    }, 2000);

    // clear timeout on unmount
    return () => clearTimeout(hideTranslateWidget);
  }, []);


  // const googleTranslateElementInit = () => {
  //   Cookies.set('googtrans', '/en/en');
  //   trackMixpanelEvent(TRACK_PREFERRED_LANGUAGE);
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

  //   // clear timeout on unmount
  //   return () => clearTimeout(hideTranslateWidget);
  // }, []);

  return (
    <div>
      <ul className="list-unstyled d-flex align-items-center mb-1 ms-5 ms-lg-0 gap-4 ">
        {/* google translate */}

        {/* <li>
          <div id="google_translate_element"></div>{' '}
        </li> */}
        {/* notification */}
        <li className='cursor-pointer '
          style={{ marginBottom: "2px" }}
        >
          <VoiceNavigation />
        </li>
        <li className="dropdown cursor-pointer">
          <a
            href=""
            role="button"
            data-bs-toggle="dropdown"
            aria-expanded="false"
          >
            <img
              src={BELL_ICON.src}
              width={26}
              height={26}


              alt="bell"
            />
            {/* unread count */}
            {CountNumber > 0 && (
              <span className="notification-count text-center d-flex align-items-center justify-content-center">
                {CountNumber > 99 ? '99+' : CountNumber}
              </span>
            )}
          </a>
          <div
            className="dropdown-menu dropdown-menu-end p-0 nots-menu"
            style={{
              boxShadow: '0px 4px 4px 0px #0000001A',
              width: '562px',
            }}
          >
            <div className="border-top px-1 py-1">
              <div className="p-2 d-flex align-items-center justify-content-between">
                <h2 className="header-main-2">Notifications</h2>
                {notificationData &&
                  notificationData?.listNotifications &&
                  notificationData?.listNotifications?.unreadCount > 0 && (
                    <div
                      className="cursor-pointer"
                      onClick={() => handleMarkAsRead()}
                    >
                      <span>
                        <img
                          src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-kouc5tc75p.png"
                          alt="tick"
                        />
                      </span>
                      <span> Mark as all read</span>
                    </div>
                  )}
              </div>

              {/* notification list */}
              <div className="overflow-y-auto mh400px">
                {notificationList ? (
                  notificationList?.length > 0 &&
                  notificationList.slice(0, 5).map((item: any) => (
                    <>
                      <div>
                        <div
                          key={item?.typeId}
                          className={`${!item?.read ? 'bg-light-info' : ''
                            } p-2 d-flex justify-content-between cursor-pointer`}
                          onClick={() => {
                            const notificationType =
                              resolveSellerNotificationType(item);
                            if (notificationType)
                              handleMessageRedirection(notificationType);
                            if (!item?.read) handleMarkAsRead(item?.index);
                          }}
                        >
                          {/* content */}
                          <div className="d-flex col-9">
                            {/* if unread, show dot */}
                            {!item?.read && (
                              <span className="message-dot me-2"></span>
                            )}
                            <h2 className="header-main-1-a">{item?.content}</h2>
                          </div>
                          <div className="text-end">
                            <span>{formatDate(item?.createdAt, 'lll')}</span>
                          </div>
                        </div>
                      </div>
                    </>
                  ))
                ) : (
                  <div className='d-flex justify-content-center align-items-center' style={{
                    height: "100px"
                  }} >
                    <div className=" mt-4 mb-4">No Notification Found</div>
                  </div>

                )}
              </div>
              {/* see all */}
              {notificationList && notificationList?.length > 5 && (
                <div
                  onClick={() => {
                    window.location.href = '/app/notifications';
                  }}
                >
                  <p className="mb-0 p-2 see-all">See all</p>
                </div>
              )}
            </div>
          </div>
        </li>
        <li>

          <div className="d-flex align-items-center gap-2 cursor-pointer">
            {/* <img src={GLOBE_ICON.src} alt="English" width={24} height={24} /> */}
            <Globe size={22} className="text-dark " />
            {/* <div className="text-dark no-translate mt-1">ENG</div> */}
            <div id="google_translate_element"></div>{' '}
          </div>
        </li>

        {/* profile */}
        {/* <li className="dropdown ms-4">
          <a
            href=""
            role="button"
            data-bs-toggle="dropdown"
            aria-expanded="false"
          >
            {SellerDetail?.image ? (
              <img
                src={SellerDetail?.image}
                width={200}
                alt=""
                className="avatar avatar-md rounded-circle"
              />
            ) : (
              <img
                src="https://icons.veryicon.com/png/o/internet--web/prejudice/user-128.png"
                width={200}
                alt=""
                className="avatar avatar-md rounded-circle"
              />
            )}
          </a>
          <div className="dropdown-menu dropdown-menu-end p-0">
            <div className="border-top px-1 py-1">
              <div>
                {sellers?.length > 0 && (
                  <>
                    <ul className="list-unstyled px-2 py-3">
                      {sellers?.map((item: any, index: number) => (
                        <li key={index} className="mb-1">
                          <div
                            className="d-flex gap-1 align-items-center cursor-pointer"
                            onClick={() => handleGetPresentSeller(item)}
                          >
                            <img
                              src={
                                item?.seller?.image ||
                                'https://wtx-cdn.s3.amazonaws.com/img/profile.png'
                              }
                              alt=""
                              width={200}
                              className="avatar avatar-md rounded-circle"
                            />
                            <p>{item?.seller?.name}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                    <hr className="p-0 m-0" />
                  </>
                )}
                <ul className="list-unstyled py-3">
                  <li>
                    <button
                      className="dropdown-item"
                      style={{ cursor: 'pointer' }}
                      onClick={async () => {
                        setIsLoggedIn(false);
                        await handleDeleteFCM(client);
                        handleGlobalLogout();
                      }}
                    >
                      Logout
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </li> */}
      </ul>
    </div>
  );
};

export default SellerController;

const sellerUsersByUserId = /* GraphQL */ `
  query SellerUsersByUserId(
    $userId: ID!
    $sortDirection: ModelSortDirection
    $filter: ModelSellerUserFilterInput
    $limit: Int
    $nextToken: String
  ) {
    sellerUsersByUserId(
      userId: $userId
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        sellerId
        userId
        role
        seller {
          age
          address
          email
          image
          documents
          name
          phone
          profile
          rating
          verified
          active
        }
        user {
          email
          id
          deleted
          phone
          photo
          role
          name
        }
        createdAt
        updatedAt
        __typename
      }
      nextToken
      __typename
    }
  }
`;

const customGetUser = /* GraphQL */ `
  query GetUser($id: ID!) {
    getUser(id: $id) {
      id
      name
    }
  }
`;
