'use client';
import Image from 'next/image';
import { useEffect, useState, useMemo, useRef } from 'react';
import { useQuery } from '@apollo/client';
import Cookies from 'js-cookie';
import { usePathname } from 'next/navigation';
import { GET_MSG_UNREAD_COUNT } from '../../graphql/queries';
import { GET_ORDER_LIST } from '../../graphql/queries/new-rfq';
import { GET_USER_DETAILS } from '../../graphql/queries/profile';
import { GET_COMBINED_RFQS } from '../../graphql/queries/rfq';
import { useMessageSocketHook } from '../../utils/useMessageSocketHook';
import { useNotificationSocketHook } from '../../utils/useNotificationSocketHook';
import {
  ChangeRequestCountListener,
  OrderNotificationCountListener,
} from '../../utils/notificationSocket';
import { slugify, UnReadCountListener } from '../../utils';
import SellerProfileSection from './SellerProfileSection';
import MenuCategory from './MenuCategory';
import MenuItem from './MenuItem';
import LogoutBtn from './Logout';
import items from '../../data/admin_menu';
import applePlayImage from '../../assets/rfq/appleplay.png';
import googlePlayImage from '../../assets/rfq/googleplay.png';
import './admin.css';
import { ACTIVE_ORDER_ICON, AWARDED_ICON, COMPLETED_ORDER_ICON, DASHBOARD_ICON, DISPUTE_ICON, MESSAGE_ICON, MYSTORE_ICON, NEW_RFQ_ICON, ONGOING_ICON, PRODUCT_ICON, PROFILE_ICON, REVIEW_ICON, TRACKER_ICON, TRAINING_ICON, TRANSACTION_ICON } from 'libs/shared/new-rfq/assets';

export function AdminMenu() {
  const pathname = usePathname();
  const isActiveOrderPage = pathname === '/app/active-order' || pathname?.startsWith('/app/active-order/');
  const [unreadCount, setUnreadCount] = useState(0);
  const [sellerId, setSellerId] = useState<string | null>(null);
  const [activeOrderUnreadCount, setActiveOrderUnreadCount] = useState(0);
  const [ongoingChangeRequestCount, setOngoingChangeRequestCount] = useState(0);
  const Messagesocket = useMessageSocketHook();
  const notificationSocket = useNotificationSocketHook();
  const changeRequestDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const orderNotificationDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [currentSeller, setcurrentSeller] = useState<any>(null)
  const [sellerDetails, setSellerDetails] = useState<any>(null)
  // Get seller ID from cookies
  useEffect(() => {
    const id = Cookies.get('userId') || null;
    setSellerId(id);

    // Prevent user to access site if onboarding isn't done
    const onBoardingStatus = Cookies.get('onboardedStatus');
    if (onBoardingStatus === 'false') {
      window.location.href = '/onboarding';
    }
  }, []);

  // Get seller details
  const { data: sellerData, loading: sellerLoading } = useQuery(GET_USER_DETAILS, {
    variables: { sellerId },
    skip: !sellerId,
    fetchPolicy: 'cache-and-network',
  });

  // Get unread message count
  const { data: messageData } = useQuery(GET_MSG_UNREAD_COUNT, {
    fetchPolicy: 'network-only',
  });

  // Get active order unread notification count
  const { data: activeOrderData, refetch: refetchActiveOrderData } = useQuery(GET_ORDER_LIST, {
    variables: {
      sellerId: sellerId,
      page: 1,
      limit: 1,
    },
    skip: !sellerId || isActiveOrderPage,
    fetchPolicy: 'no-cache',
  });

  // Get ongoing RFQ unread change request count.
  const { data: ongoingRfqData, refetch: refetchOngoingRfqData } = useQuery(GET_COMBINED_RFQS, {
    variables: {
      input: {
        status: 'Ongoing_Discussion',
        sellerId: sellerId,
        sort: 'NEW_TO_OLD',
        size: 10,
        from: 0,
      },
    },
    skip: !sellerId,
    fetchPolicy: 'network-only',
  });

  // Update ongoing change request badge count
  useEffect(() => {
    const count = ongoingRfqData?.getCombinedRFQs?.unreadChangeRequestCountTotal || 0;
    setOngoingChangeRequestCount(Number(count));
  }, [ongoingRfqData]);

  // Update unread message count
  useEffect(() => {
    if (messageData?.unreadCount) {
      setUnreadCount(messageData.unreadCount.total || 0);
    }
  }, [messageData]);

    useEffect(() => {
      const getToken = Cookies.get('userId');
      if (getToken) {
        setcurrentSeller(getToken);
      }
    }, []);

  // Listen for real-time message updates
  useEffect(() => {
    if (!Messagesocket) return;
    const cleanup = UnReadCountListener(Messagesocket, setUnreadCount);
    return cleanup;
  }, [Messagesocket]);

  // Refetch Ongoing / Active Orders sidebar badges in real time when the server signals a change
  useEffect(() => {
    if (!notificationSocket || !sellerId) return;

    const cleanupChangeRequestCount = ChangeRequestCountListener(notificationSocket, () => {
      if (changeRequestDebounceRef.current) clearTimeout(changeRequestDebounceRef.current);
      changeRequestDebounceRef.current = setTimeout(() => {
        refetchOngoingRfqData();
      }, 600);
    });
    const cleanupOrderNotificationCount = OrderNotificationCountListener(notificationSocket, () => {
      if (orderNotificationDebounceRef.current) clearTimeout(orderNotificationDebounceRef.current);
      orderNotificationDebounceRef.current = setTimeout(() => {
        if (!isActiveOrderPage) {
          refetchActiveOrderData();
        }
      }, 600);
    });

    return () => {
      cleanupChangeRequestCount?.();
      cleanupOrderNotificationCount?.();
      if (changeRequestDebounceRef.current) clearTimeout(changeRequestDebounceRef.current);
      if (orderNotificationDebounceRef.current) clearTimeout(orderNotificationDebounceRef.current);
    };
  }, [notificationSocket, sellerId, isActiveOrderPage, refetchOngoingRfqData, refetchActiveOrderData]);

  // Update active order unread notification count
  useEffect(() => {
    if (activeOrderData?.getOrderListBySellerId) {
      const response = activeOrderData.getOrderListBySellerId;
      const rawCount = response.hasUnreadOrderNotifications;
      const parsedCount = Number(rawCount);

      if (Number.isFinite(parsedCount) && parsedCount > 0) {
        setActiveOrderUnreadCount(parsedCount);
      } else if (rawCount === true) {
        setActiveOrderUnreadCount(1);
      } else {
        // Fallback to list-level unread counts if summary field is absent.
        const listCount = Array.isArray(response.data)
          ? response.data.reduce((sum: number, order: any) => sum + (Number(order?.unreadNotificationCount) || 0), 0)
          : 0;
        setActiveOrderUnreadCount(listCount);
      }
    }
  }, [activeOrderData]);

  // Keep active-order badge synced from active-order page response
  // so no extra order-list call is required on active-order route.
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const updateFromStorage = () => {
      const stored = window.sessionStorage.getItem('sellerActiveOrderUnreadCount');
      if (stored !== null && !Number.isNaN(Number(stored))) {
        setActiveOrderUnreadCount(Number(stored));
      }
    };

    const handleActiveOrderUnreadUpdate = (event: Event) => {
      const customEvent = event as CustomEvent<number>;
      if (typeof customEvent.detail === 'number' && !Number.isNaN(customEvent.detail)) {
        setActiveOrderUnreadCount(customEvent.detail);
      } else {
        updateFromStorage();
      }
    };

    updateFromStorage();
    window.addEventListener('seller-active-order-unread-updated', handleActiveOrderUnreadUpdate);
    window.addEventListener('storage', updateFromStorage);
    return () => {
      window.removeEventListener('seller-active-order-unread-updated', handleActiveOrderUnreadUpdate);
      window.removeEventListener('storage', updateFromStorage);
    };
  }, []);

  // Extract seller data
  const seller = sellerData?.getSellerDetailsById?.data || null;

  // Get rating from seller data
  const rating = seller?.rating || seller?.averageRating || null;

    const {
      loading,
      data,
      refetch: refetchSellerDetails,
    } = useQuery(GET_USER_DETAILS, {
      variables: {
        sellerId: currentSeller,
      },
      skip: !currentSeller,
      fetchPolicy: 'network-only',
    });

  // Menu items configuration
  const mainMenuItems = useMemo(() => {
    const dashboardItem = items.find((item: any) => item.name === 'Dashboard');
    const productItem = items.find((item: any) => item.name === 'Products');
    
    return [
      { name: 'Dashboard', href: dashboardItem?.href || '/app/dashboard', icon: DASHBOARD_ICON },
      { name: 'My Store', href: `/seller-storefront/user`, icon: MYSTORE_ICON},
      { name: 'Product', href: '/app/product', icon: PRODUCT_ICON},
      { name: 'Messages', href: '/app/message', icon: MESSAGE_ICON, badge: unreadCount > 0 ? unreadCount : null },
    ];
  }, [unreadCount]);

  const rfqItems = useMemo(() => {
    const newRfqItem = items.find((item: any) => item.name === 'New RFQs');
    return [
      { name: 'New RFQs', href: newRfqItem?.href || '/app/new-rfq', icon: NEW_RFQ_ICON },
      { name: 'Ongoing', href: '/app/ongoing-rfq', icon: ONGOING_ICON, badge: ongoingChangeRequestCount > 0 ? ongoingChangeRequestCount : null },
      // { name: 'Awarded', href: '/app/awarded-rfq', icon: AWARDED_ICON},
    ];
  }, [ongoingChangeRequestCount]);

  const orderItems = useMemo(() => {
    const activeOrderItem = items.find((item: any) => item.name === 'Active Orders');
    return [
      { name: 'Active Orders', href: activeOrderItem?.href || '/app/active-order', icon: ACTIVE_ORDER_ICON, badge: activeOrderUnreadCount > 0 ? activeOrderUnreadCount : null },
      { name: 'Completed Order', href: '/app/completed-order', icon: COMPLETED_ORDER_ICON},
      { name: 'Cancelled & Disputed Orders', href: '/app/cancel-dispute-order', icon: COMPLETED_ORDER_ICON },
      { name: 'Tracker Manager', href: '/app/tracker-manager', icon: TRACKER_ICON },
      { name: 'Transaction History', href:'/app/payment', icon: TRANSACTION_ICON }
    ];
  }, [activeOrderUnreadCount]);

  // const transactionItem = useMemo(() => {
  //   const item = items.find((item: any) => item.name === 'Payments');
  //   return 
  // }, []);

  const otherItems = useMemo(() => {
    const trainingItem = items.find((item: any) => item.name === 'Training Resources');
    const reviewItem = items.find((item: any) => item.name === 'Reviews');
    const disputesItem = items.find((item: any) => item.name === 'Disputes');
    const profileItem = items.find((item: any) => item.name === 'Profile');
    
    return [
      { name: 'Training Resources', href: trainingItem?.href || '/app/training', icon: TRAINING_ICON},
      { name: 'My Reviews', href: reviewItem?.href || '/app/review', icon: REVIEW_ICON},
      { name: 'Disputes', href: disputesItem?.href || '/app/disputes', icon: DISPUTE_ICON },
      { name: 'Profile', href: profileItem?.href || '/app/profile', icon: PROFILE_ICON},
    ];
  }, []);

  const handleMenuClick = () => {
    // Close mobile menu if needed.
    if (window.innerWidth < 1200) {
      // You can add logic here to close mobile menu
    }
  };

  useEffect(() => {
    if(data){
      setSellerDetails(data?.getSellerDetailsById?.data)
    }
  }, [data])

  return (
    <div className="simplebar-content sidebar-menu-content">
      {/* Profile Section */}
      <SellerProfileSection
        sellerData={seller}
        rating={rating}
        isLoading={sellerLoading}
      />

      <ul className="navbar-nav flex-column" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {/* Main Menu Items */}
        <div className="menu-section">
          {mainMenuItems.map((item, index) => (
            <MenuItem
              key={index}
              name={item.name}
              href={item.href}
              icon={item.icon }
              badge={item.badge}
              onClick={handleMenuClick}
            />
          ))}
        </div>

        {/* RFQs Category */}
        <MenuCategory title="RFQs" items={rfqItems} onItemClick={handleMenuClick} />

        {/* Order Category */}
        <MenuCategory title="Order" items={orderItems} onItemClick={handleMenuClick} />

        {/* Transaction History - Separate */}
        {/* <div className="menu-section">
          <MenuItem
            name={transactionItem.name}
            href={transactionItem.href}
            icon={transactionItem.icon}
            onClick={handleMenuClick}
          />
        </div> */}

        {/* Others Category */}
        <MenuCategory title="Others" items={otherItems} onItemClick={handleMenuClick} />

        {/* Logout */}
        <div className="menu-section">
          <LogoutBtn />
        </div>

        {/* App Store Links */}
        <div className="menu-section app-store-section">
          <div className="app-store-label">Available on</div>
          <div className="app-store-badges app-store-badges-horizontal">
            <a
              className="app-store-badge app-store-badge-ios"
              target="_blank"
              href="https://testflight.apple.com/join/Lqom7mZE"
              rel="noopener noreferrer"
            >
              <Image
                src={applePlayImage}
                alt="Available on the App Store"
                width={120}
                height={40}
                className="app-store-image"
              />
            </a>
            <a
              className="app-store-badge app-store-badge-android"
              target="_blank"
              href="https://appdistribution.firebase.google.com/pub/i/4f8391a88051acde"
              rel="noopener noreferrer"
            >
              <Image
                src={googlePlayImage}
                alt="GET IT ON Google Play"
                width={120}
                height={40}
                className="app-store-image"
              />
            </a>
          </div>
        </div>
      </ul>
    </div>
  );
}

export default AdminMenu;
