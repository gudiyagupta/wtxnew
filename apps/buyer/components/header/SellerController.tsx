'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useQuery } from '@apollo/client';
import { useRouter } from 'next/navigation';

import { GET_NOTIFICATIONS, GET_PROFILE_INFO } from '../../graphql/queries';
import messageIcon from '../../assets/Message.png';
import notification from '../../assets/notification.png';
import { GET_MSG_UNREAD_COUNT } from 'apps/ppd/graphql/queries';

const SellerController = () => {
  const router = useRouter();
  const [buyerId, setBuyerId] = useState('');
  const { data: notificationData } = useQuery(GET_NOTIFICATIONS);
  const [unreadCount, setUnreadCount] = useState(0);
  const { data, refetch } = useQuery(GET_MSG_UNREAD_COUNT, {
    fetchPolicy: 'network-only',
  });

  useEffect(() => {
    const interval = setInterval(() => {
      refetch();
    }, 10000);

    return () => clearInterval(interval);
  }, [refetch]);

  useEffect(() => {
    if (data && data.unreadCount) {
      setUnreadCount(data.unreadCount.total);
    }
  }, [data]);

  const list = notificationData?.listNotifications?.items;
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

  const handleLogout = async () => {
    localStorage.clear();
    // await Auth.signOut();
    window.location.href = '/login';
  };

  const [profileName, setProfileName] = useState("")

  useEffect(() => {
    if (buyerData) {
      localStorage.setItem('profile', JSON.stringify(buyerData));
      setProfileName(buyerData?.fullName)
    }
  }, [buyerData]);


  useEffect(() => {
    getBuyerID();
  }, []);

 

  return (
    <div>
      <ul className="list-unstyled d-flex align-items-center mb-0 ms-5 ms-lg-0">
        {/* <p className='mt-3'>Welcome, {user?.name}</p> */}
        <li className="dropdown ms-4">
          <a
            className="d-flex align-items-center w-auto cursor-pointer"
            onClick={(e: any) => {
              e.preventDefault();
              router.push('/app/notification');
            }}
          >
            <div className="notification-icon">
              <img src={notification.src} alt="bell" />
              <span className="notification-count">
                {list?.length > 0 && list?.length < 98
                  ? list?.length
                  : list?.length > 99
                  ? '99+'
                  : 0}
              </span>
            </div>

            <p className="m-0 ms-2 text-primary d-none d-sm-block">
              Notifications
            </p>
          </a>
          {/* <div
            className="dropdown-menu dropdown-menu-end p-0 nots-menu"
            style={{
              boxShadow: '0px 4px 4px 0px #0000001A',
              height: '410px',
              width: '562px',
            }}
          >
            <div className="border-top px-1 py-1">
              <div className="p-2 d-flex align-items-center justify-content-between">
                <h2 className="header-main-2">Notifications</h2>
                <div>
                  <span>
                    <img
                      src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-kouc5tc75p.png"
                      alt="tick"
                    />
                  </span>
                  <span> Mark as all read</span>
                </div>
              </div>
              <div className="p-2 d-flex justify-content-between">
                <span className="message-dot"></span>
                <h2 className="header-main-1-a">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                  Elementum tortor, vitae tris....
                </h2>
                <div>
                  <span>11:00 AM</span>
                </div>
              </div>
              <div className="p-2 d-flex justify-content-between">
                <span className="message-dot"></span>
                <h2 className="header-main-1-a">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                  Elementum tortor, vitae tris....
                </h2>
                <div>
                  <span>11:00 AM</span>
                </div>
              </div>
              <div className="p-2 d-flex justify-content-between">
                <h2 className="header-main-1-b">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                  Elementum tortor, vitae tris....
                </h2>
                <div>
                  <span>11:00 AM</span>
                </div>
              </div>
              <div className="p-2 d-flex justify-content-between">
                <h2 className="header-main-1-b">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                  Elementum tortor, vitae tris....
                </h2>
                <div>
                  <span>11:00 AM</span>
                </div>
              </div>
              <div className="p-2 d-flex justify-content-between">
                <h2 className="header-main-1-b">
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                  Elementum tortor, vitae tris....
                </h2>
                <div>
                  <span>11:00 AM</span>
                </div>
              </div>
              <div>
                <p className="see-all">See all</p>
              </div>
            </div>
          </div> */}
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

            <p className="m-0 ms-2 text-primary d-none d-sm-block">Messages</p>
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
    </div>
  );
};

export default SellerController;
