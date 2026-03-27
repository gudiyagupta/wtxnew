'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { usePathname, useRouter } from 'next/navigation';

import {
  GET_MSG_UNREAD_COUNT,
  GET_PROFILE_INFO,
  LOGOUTFCMTOEKN,
  READ_NOTIFICATION,
} from '../../graphql/queries';
import messageIcon from '../../assets/Message.png';
import notification from '../../assets/notification-icon.png';
import { GET_NOTIFICATIONS } from '../../graphql/queries/index';
import moment from 'moment';
import toast from 'react-hot-toast';
import SearchProduct from 'apps/buyer/components/search-producet/search-product-variant';
import { useMessageSocketHook } from 'apps/buyer/utils/useMessageSocketHook';
import { UnReadCountListener } from 'apps/buyer/utils/SocketData';
import { NotificationListener } from 'apps/buyer/utils/notificationSocket';
import { useNotificationSocketHook } from 'apps/buyer/utils/useNotificationSocketHook';
import { clearAllCookies } from 'apps/buyer/utils/functions';
import { resolveBuyerNotificationType } from 'apps/buyer/utils/notificationType';
import Cookies from 'js-cookie';
// import FcmTokenComp from 'apps/buyer/components/firebaseForeground/firebaseForeground';

const SellerController = () => {
  const pathname = usePathname();
  const router = useRouter();
  const [buyerId, setBuyerId] = useState('');
  const [list, setList] = useState<any>([]);
  const { data: notificationData, refetch: listapi } = useQuery(
    GET_NOTIFICATIONS,
    { fetchPolicy: 'cache-first' }
  );
  const [deleteUserDevice] = useMutation(LOGOUTFCMTOEKN);
  const [markNotificationAsRead] = useMutation(READ_NOTIFICATION);

  const [unreadCount, setUnreadCount] = useState(0);
  const { data, refetch: refetchUnreadCount } = useQuery(GET_MSG_UNREAD_COUNT, {
    fetchPolicy: 'network-only',
  });
  const Messagesocket = useMessageSocketHook(); // Always call the hook
  const notificationSocket = useNotificationSocketHook();

  useEffect(() => {
    if (pathname === '/app/message' || !Messagesocket) return;

    const cleanup = UnReadCountListener(Messagesocket, setUnreadCount);
    return cleanup;
  }, [Messagesocket, pathname]);

  useEffect(() => {
    if (data && data.unreadCount) {
      setUnreadCount(data.unreadCount.total);
    }
  }, [data]);

  useEffect(() => {
    if (!notificationSocket) return;

    const cleanup = NotificationListener(notificationSocket, () => {
      listapi();
      refetchUnreadCount();
    });

    return cleanup;
  }, [notificationSocket, listapi, refetchUnreadCount]);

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
    const userID = Cookies.get('userId') || '';
    setBuyerId(userID);
  };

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
      window.sessionStorage.clear();
      clearAllCookies();
      window.location.href = '/login';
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
        ? router.push('app/rfq')
        : notificationType === 'PAYMENT'
        ? router.push('app/transactions')
        : notificationType === 'ORDER'
        ? router.push(`app/orders/track-order/${typeId}`)
        : notificationType === 'QUOTE'
        ? router.push('app/rfq')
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
        notificationType === 'CHAT'
          ? router.push('app/message')
          : notificationType === 'RFQ'
          ? router.push('app/rfq')
          : notificationType === 'PAYMENT'
          ? router.push('app/transactions')
          : notificationType === 'ORDER'
          ? router.push(`app/orders/track-order/${typeId}`)
          : notificationType === 'QUOTE'
          ? router.push('app/rfq')
          : '';
        listapi();
        refetchUnreadCount();
      } else {
        toast.error(data?.markQuoteUnread?.message);
      }
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
    }
  };

  // Check if pathname includes search-page or seller-search-page
  const shouldHideSearch = pathname?.includes('search-page') || pathname?.includes('seller-search-page');

  return (
    <div>
      {/* <FcmTokenComp /> */}
      <ul className="list-unstyled d-flex align-items-center mb-0 ms-5 ms-lg-0">
        {!shouldHideSearch && (
          <li className="dropdown ms-4 search-size">
            <SearchProduct />
          </li>
        )}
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
                        item?.type,
                        item?.title,
                        item?.content,
                        item?.app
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
              <div className="text-center my-4"> No Notification Found</div>
            )}
          </div>
        </li>

        {/* message */}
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

            <p className="m-0 ms-2 text-primary d-none d-sm-block">Messages</p>
          </a>
        </li>
        {/* profile */}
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
              {buyerData?.fullName && (
                <p className="m-0 ms-2 text-primary d-none d-sm-block">
                  {`${buyerData?.fullName?.slice(0, 20)}${
                    buyerData?.fullName.length > 20 ? '...' : ''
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
                      {`${buyerData?.fullName?.slice(0, 20)}${
                        buyerData?.fullName.length > 20 ? '...' : ''
                      }`}
                    </p>
                  </li>
                  <li>
                    <Link
                      className="dropdown-item"
                      style={{ cursor: 'pointer' }}
                      href="#"
                    >
                      Explore World TradeX
                    </Link>
                  </li>
                  <li>
                    <Link
                      className="dropdown-item"
                      style={{ cursor: 'pointer' }}
                      href="/app/dashboard"
                    >
                      Dashboard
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
                      href="/app/new-rfq"
                    >
                      New RFQ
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
    </div>
  );
};

export default SellerController;
