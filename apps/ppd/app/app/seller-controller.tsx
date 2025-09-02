// @ts-nocheck
'use client';
import { GraphQLQuery } from '@aws-amplify/api';
import { API, Auth } from 'aws-amplify';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import Cookies from 'js-cookie';
import { useApolloClient, useMutation, useQuery } from '@apollo/client';
import moment from 'moment';
// custom
import messageIcon from '../../../ppd/assets/message-icon.svg';
import notificationIcon from '../../../ppd/assets/message-icon.svg';
import Message from './message';
import { usePathname, useRouter } from 'next/navigation';
import { handleDeleteFCM, handleGlobalLogout } from 'apps/ppd/utils/functions';
import { useMessageSocketHook } from 'apps/ppd/utils/useMessageSocketHook';
import { UnReadCountListener } from 'apps/ppd/utils/messageSocket';
// api
import {
  GET_MSG_UNREAD_COUNT,
  GET_NOTIFICATIONS,
} from 'apps/ppd/graphql/queries';
import { MARK_AS_READ_MUTATION } from 'apps/ppd/graphql/mutation/query';
import { trackMixpanelEvent } from 'apps/ppd/utils/mixPanel';
import { PPD_PREFERRED_LANGUAGE } from 'apps/ppd/constants/mix_panel_constant';

const SellerController = () => {
  const pathname = usePathname();
  const router = useRouter();
  const client = useApolloClient();

  const [seller, setSeller] = useState<any>({});
  const [sellers, setSellers] = useState<any>({});
  const [user, setUser] = useState<any>({});
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [socketUnreadActive, setSocketUnreadActive] = useState(false);


  const { data } = useQuery(GET_MSG_UNREAD_COUNT, {
    fetchPolicy: 'network-only',
  });

  const [markAsReadNotification] = useMutation(MARK_AS_READ_MUTATION);
  const {
    data: notificationData,
    loading,
    refetch: listApi,
  } = useQuery(GET_NOTIFICATIONS);
  const list = notificationData?.listNotifications?.notificationList;

  // useEffect(() => {
  //     try {
  //         if (typeof window !== 'undefined' && window.localStorage) {
  //             let currentSellerId = JSON.parse(window.localStorage.getItem("seller") || '');
  //             let allSellers = JSON.parse(window.localStorage.getItem("sellers") || '');
  //             setSeller(currentSellerId)
  //             setSellers(allSellers)
  //         } else {
  //             console.log("not avaialable");
  //         }
  //         getUserInfo()
  //     } catch (error) {
  //         window.location.href = "/"
  //       console.log(error)
  //     }
  // }, [])

  // async function getUserInfo() {
  //   try {
  //     let user: any = await Auth.currentAuthenticatedUser();
  //     const currentUser = await API.graphql<GraphQLQuery<any>>({
  //       query: customGetUser,
  //       variables: {
  //         id: user?.attributes?.sub,
  //       },
  //     });
  //     setUser(currentUser?.data?.getUser);
  //   } catch (error) {
  //     console.log(error);
  //     window.location.href = '/';
  //   }
  // }
  const Messagesocket = useMessageSocketHook(); // Always call the hook

  useEffect(() => {
    if (pathname !== '/app/message' && data?.unreadCount?.total !== undefined && !socketUnreadActive) {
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

  const handleNavigate = () => {
    window.location.href = '/app/notifications';
    // router.push('/app/notifications');
  };
  const handleProfile = () => {
    router.push('/app/profile');
  };

  const handleNotificationRedirection = (data: any) => {
    switch (data?.type) {
      case 'CHAT':
        return router.push('app/message');
      case 'RFQ':
        return router.push('app/rfq');
      case 'PAYMENT':
        return router.push('app/transactions');
      case 'ORDER':
        return router.push(`/app/order-history/${data?.typeId}`);

      default:
        break;
    }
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
        handleNotificationRedirection(data);
      }
    } catch (err) {
      console.log('Error', err);
    }
  };
  const googleTranslateElementInit = () => {
    const isLangCookie = Cookies.get('googtrans');
    if(!isLangCookie){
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
    trackMixpanelEvent(PPD_PREFERRED_LANGUAGE)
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
  const NotificationCount = notificationData?.listNotifications?.unreadCount;
  return (
    <div>
      <ul className="list-unstyled d-flex align-items-center mb-0 ms-5 ms-lg-0 px-2 px-md-0">
        {/* <p className='mt-3'>Welcome, {user?.name}</p> */}
        {/* google translate */}
        <li>
          <div id="google_translate_element"></div>{' '}
        </li>

        <li className="dropdown ms-3 d-flex align-items-center gap-2">
          <a
            href=""
            role="button"
            data-bs-toggle="dropdown"
            aria-expanded="false"
            className="position-relative"
            onClick={() => {
              listApi();
            }}
          >
            <img
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-7nt53eowbn5.png"
              alt="bell"
              height={24}
              width={24}
            />
            <div className="msg-count">{NotificationCount || 0}</div>
          </a>
          <Link
            href="/app/message"
            aria-expanded="false"
            className="position-relative"
          >
            <img
              className="messageIcon"
              src={messageIcon.src}
              alt="message"
              height={24}
            />
            {unreadCount > 0 && <div className="msg-count">{unreadCount > 99 ? '99+' : unreadCount}
            </div>}
          </Link>
          <div
            className="dropdown-menu dropdown-menu-end p-0 nots-menu"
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
                {list?.length && (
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
                  <div className="text-center mb-3">
                    Notification not found!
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
        <li className="dropdown ms-2 ms-md-4 ">
          <a
            href="#"
            role="button"
            data-bs-toggle="dropdown"
            aria-expanded="false"
          >
            {seller?.seller?.image ? (
              <img
                src={seller?.seller?.image}
                width={200}
                alt=""
                className="avatar avatar-md rounded-circle"
              />
            ) : (
              <img
                src="https://wtx-cdn.s3.amazonaws.com/img/profile.png"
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
                    <button className="dropdown-item" onClick={handleProfile}>
                      My Profile
                    </button>
                  </li>
                  <li>
                    <button
                      className="dropdown-item"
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
        </li>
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
