'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { usePathname, useRouter } from 'next/navigation';

import {
  GET_NOTIFICATIONS,
  GET_PROFILE_INFO,
  LOGOUTFCMTOEKN,
  READ_NOTIFICATION,
} from '../../graphql/queries';
import messageIcon from '../../assets/Message.png';
import notification from '../../assets/notification.png';
import { GET_MSG_UNREAD_COUNT } from 'apps/ppd/graphql/queries';
import toast from 'react-hot-toast';
import moment from 'moment';
import Cookies from 'js-cookie';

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
  const { data, refetch } = useQuery(GET_MSG_UNREAD_COUNT, {
    fetchPolicy: 'network-only',
  });

  useEffect(() => {
    const interval = setInterval(() => {
      refetch();
      listapi();
    }, 10000);

    return () => clearInterval(interval);
  }, [refetch, listapi]);

  useEffect(() => {
    if (data && data.unreadCount) {
      setUnreadCount(data.unreadCount.total);
    }
  }, [data]);
  useEffect(() => {
    if (notificationData && notificationData?.listNotifications) {
      setList(notificationData?.listNotifications?.notificationList);
    }
  }, [notificationData]);
  const CountNumber = Number(notificationData?.listNotifications?.unreadCount);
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
      window.location.href = '/login';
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
      {!pathname.includes('/onboarding') && (
        <ul className="list-unstyled d-flex align-items-center mb-0 ms-5 ms-lg-0">
          
          {/* google translate */}
          {/* <li><div id="google_translate_element" ></div> </li> */}
        
          {/* <p className='mt-3'>Welcome, {user?.name}</p> */}
          <li className="dropdown ms-4">
            <a
              className="d-flex align-items-center w-auto cursor-pointer"
              href=""
              role="button"
              data-bs-toggle="dropdown"
              aria-expanded="false"
            >
              <div className="notification-icon">
                <img src={notification.src} alt="bell" />
                <span className="notification-count">
                  {CountNumber > 0 && CountNumber < 98
                    ? CountNumber
                    : CountNumber > 99
                    ? '99+'
                    : 0}
                </span>
              </div>

              <p className="m-0 ms-2 text-primary d-none d-sm-block">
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

                        <h2 className="header-main-1-a">{item?.content}</h2>
                      </div>
                      <div className="w-15">
                        <span>{moment(item?.createdAt)?.format('lll')}</span>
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
                <div className="text-center mt-4"> No Notification Found</div>
              )}
            </div>
          </li>
          <li className="dropdown ms-4">
            <a href="/app/message" className="d-flex align-items-center w-auto">
              <div className="notification-icon">
                <img src={messageIcon.src} alt="bell" />
                <span className="notification-count">
                  {unreadCount > 0 && unreadCount < 98
                    ? unreadCount
                    : unreadCount > 99
                    ? '99+'
                    : 0}
                </span>
              </div>

              <p className="m-0 ms-2 text-primary d-none d-sm-block">
                Messages
              </p>
            </a>
          </li>

          <li className="dropdown ms-4">
            <a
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
                  <p className="m-0 ms-2 text-primary d-none d-sm-block">
                    {`${profileName?.slice(0, 20)}${
                      profileName?.length > 20 ? '...' : ''
                    }`}
                  </p>
                )}
              </div>
            </a>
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
                        Hi{' '}
                        {`${profileName?.slice(0, 20)}${
                          profileName?.length > 20 ? '...' : ''
                        }`}
                      </p>
                    </li>
                    <li>
                      <Link
                        className="dropdown-item"
                        style={{ cursor: 'pointer' }}
                        href="#"
                      >
                        Explore WorldTradeX
                      </Link>
                    </li>
                    <li>
                      <Link
                        className="dropdown-item"
                        style={{ cursor: 'pointer' }}
                        href="/app/dashboard"
                      >
                        My WorldTradeX
                      </Link>
                    </li>
                    <li>
                      <Link
                        className="dropdown-item"
                        style={{ cursor: 'pointer' }}
                        href="/app/orders"
                      >
                        Orders
                      </Link>
                    </li>
                    <li>
                      <Link
                        className="dropdown-item"
                        style={{ cursor: 'pointer' }}
                        href="/app/message"
                      >
                        Messages
                      </Link>
                    </li>
                    <li>
                      <Link
                        className="dropdown-item"
                        style={{ cursor: 'pointer' }}
                        href="/app/rfq"
                      >
                        RFQ & PO
                      </Link>
                    </li>
                    <li>
                      <Link
                        className="dropdown-item"
                        style={{ cursor: 'pointer' }}
                        href="/app/profile"
                      >
                        My Profile
                      </Link>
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
      )}
    </div>
  );
};

export default SellerController;
