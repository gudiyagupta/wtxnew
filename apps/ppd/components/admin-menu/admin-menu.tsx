'use client';
import Image from 'next/image';
import { useEffect, useState, useMemo } from 'react';
import { useQuery } from '@apollo/client';
import Cookies from 'js-cookie';
import { usePathname } from 'next/navigation';
import { GET_MSG_UNREAD_COUNT, GET_USER_DATA } from '../../graphql/queries';
import { GET_ORDER_LIST } from '../../graphql/queries/new-rfq';
import { GET_COMBINED_RFQS } from '../../graphql/queries/rfq';
import { useMessageSocketHook } from '../../utils/useMessageSocketHook';
import { UnReadCountListener } from 'apps/ppd/utils/messageSocket';
import SellerProfileSection from './SellerProfileSection';
import MenuCategory from './MenuCategory';
import MenuItem from './MenuItem';
import LogoutBtn from './Logout';
import items from '../../data/admin_menu';
import applePlayImage from '../../assets/appleplay.png';
import googlePlayImage from '../../assets/googleplay.png';
import './admin.css';
import {
  ACTIVE_ORDER_ICON,
  AWARDED_ICON,
  COMPLETED_ORDER_ICON,
  DASHBOARD_ICON,
  DISPUTE_ICON,
  MESSAGE_ICON,
  NEW_RFQ_ICON,
  ONGOING_ICON,
  PRODUCT_ICON,
  PROFILE_ICON,
  REVIEW_ICON,
  TRACKER_ICON,
  TRAINING_ICON,
  TRANSACTION_ICON,
} from 'libs/shared/new-rfq/assets';

export function AdminMenu() {
  const pathname = usePathname();
  const isActiveOrderPage = pathname === '/app/active-order' || pathname?.startsWith('/app/active-order/');
  const [unreadCount, setUnreadCount] = useState(0);
  const [ppdId, setPpdId] = useState<string | null>(null);
  const [activeOrderUnreadCount, setActiveOrderUnreadCount] = useState(0);
  const [ongoingChangeRequestCount, setOngoingChangeRequestCount] = useState(0);
  const [newRfqCount, setNewRfqCount] = useState(0);
  const Messagesocket = useMessageSocketHook();

  // Get PPD ID from cookies
  useEffect(() => {
    const id = Cookies.get('userId') || null;
    setPpdId(id);

    // Prevent user to access site if onboarding isn't done
    const onBoardingStatus = Cookies.get('onboardedStatus');
    if (onBoardingStatus === 'false') {
      window.location.href = '/onboarding';
    }
  }, []);

  // Get PPD details
  const { data: ppdData, loading: ppdLoading } = useQuery(GET_USER_DATA, {
    variables: { getUserId: ppdId },
    skip: !ppdId,
    fetchPolicy: 'cache-and-network',
  });

  // Get unread message count
  const { data: messageData } = useQuery(GET_MSG_UNREAD_COUNT, {
    fetchPolicy: 'network-only',
  });

  // Get active order unread notification count
  const { data: activeOrderData } = useQuery(GET_ORDER_LIST, {
    variables: {
      skip: 0,
      limit: 10,
    },
    skip: !ppdId || isActiveOrderPage,
    fetchPolicy: 'no-cache',
  });

  // Get new RFQ count
  const { data: rfqData } = useQuery(GET_COMBINED_RFQS, {
    variables: {
      input: {
        status: 'Raised',
        ppdId: ppdId,
        sort: 'NEW_TO_OLD',
        size: 1,
        from: 0,
      },
    },
    skip: !ppdId,
    fetchPolicy: 'network-only',
  });

  // Get ongoing RFQ unread change request count
  const { data: ongoingRfqData } = useQuery(GET_COMBINED_RFQS, {
    variables: {
      input: {
        status: 'Ongoing_Discussion',
        ppdId: ppdId,
        sort: 'NEW_TO_OLD',
        size: 10,
        from: 0,
      },
    },
    skip: !ppdId,
    fetchPolicy: 'network-only',
  });

  // Update new RFQ count
  useEffect(() => {
    if (rfqData?.getCombinedRFQs) {
      const total = rfqData.getCombinedRFQs.totalRfqCount || rfqData.getCombinedRFQs.total || 0;
      setNewRfqCount(total);
    }
  }, [rfqData]);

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

  // Update active order unread notification count
  useEffect(() => {
    if (activeOrderData?.getOrderHistory) {
      const count = activeOrderData.getOrderHistory.hasUnreadOrderNotifications;
      if (typeof count === 'number') {
        setActiveOrderUnreadCount(count);
      } else if (count === true) {
        setActiveOrderUnreadCount(1);
      }
    }
  }, [activeOrderData]);

  // On the active-order page the query above is skipped to avoid a duplicate API call.
  // The active-order page dispatches this event after its own getOrderHistory completes.
  useEffect(() => {
    if (!isActiveOrderPage) return;
    const handler = (e: Event) => {
      const count = (e as CustomEvent<number>).detail;
      if (typeof count === 'number') {
        setActiveOrderUnreadCount(count);
      }
    };
    window.addEventListener('activeOrderUnreadCount', handler);
    return () => window.removeEventListener('activeOrderUnreadCount', handler);
  }, [isActiveOrderPage]);

  // Listen for real-time message updates
  useEffect(() => {
    if (!Messagesocket) return;
    const cleanup = UnReadCountListener(Messagesocket, setUnreadCount);
    return cleanup;
  }, [Messagesocket]);

  // Menu items configuration
  const mainMenuItems = useMemo(() => {
    const dashboardItem = items.find((item: any) => item.name === 'Dashboard');

    return [
      { name: 'Dashboard', href: dashboardItem?.href || '/app/dashboard', icon: DASHBOARD_ICON },
      // { name: 'My Catalog', href: '/app/dashboard', icon: MYSTORE_ICON },
      { name: 'Services', href: '/app/services', icon: PRODUCT_ICON },
      { name: 'Messages', href: '/app/message', icon: MESSAGE_ICON, badge: unreadCount > 0 ? unreadCount : null },
    ];
  }, [unreadCount]);

  const rfqItems = useMemo(() => {
    const newRfqItem = items.find((item: any) => item.name === 'New RFQs');
    const rfqItem = items.find((item: any) => item.name === 'RFQ & PO');
    
    return [
      { name: 'New RFQs', href: newRfqItem?.href || '/app/new-rfq', icon: NEW_RFQ_ICON, badge: newRfqCount > 0 ? newRfqCount : null },
      // { name: 'RFQ & PO', href: rfqItem?.href || '/app/rfq', icon: NEW_RFQ_ICON },
      { name: 'Ongoing', href: '/app/ongoing-rfq', icon: ONGOING_ICON, badge: ongoingChangeRequestCount > 0 ? ongoingChangeRequestCount : null },
      // { name: 'Awarded', href: '/app/awarded-rfq', icon: AWARDED_ICON },
    ];
  }, [newRfqCount, ongoingChangeRequestCount]);

  const orderItems = useMemo(() => {
    const activeOrderItem = items.find((item: any) => item.name === 'Active Orders');
    const orderItem = items.find((item: any) => item.name === 'Orders');

    return [
      { name: 'Active Orders', href: activeOrderItem?.href || '/app/active-order', icon: ACTIVE_ORDER_ICON, badge: activeOrderUnreadCount > 0 ? activeOrderUnreadCount : null },
      // { name: 'Orders', href: orderItem?.href || '/app/order', icon: ACTIVE_ORDER_ICON },
      { name: 'Completed Order', href: '/app/completed-order', icon: COMPLETED_ORDER_ICON },
      { name: 'Cancelled & Disputed Orders', href: '/app/cancel-dispute-order', icon: COMPLETED_ORDER_ICON },
      { name: 'Tracker Manager', href: '/app/tracker-manager', icon: TRACKER_ICON },
    ];
  }, [activeOrderUnreadCount]);

  const otherItems = useMemo(() => {
    const trainingItem = items.find((item: any) => item.name === 'Training Resources');
    const reviewItem = items.find((item: any) => item.name === 'Reviews');
    const disputesItem = items.find((item: any) => item.name === 'Disputes');
    const profileItem = items.find((item: any) => item.name === 'Profile');
    const transactionItem = items.find((item: any) => item.name === 'Payments');
    
    return [
      { name: 'Transaction History', href: transactionItem?.href || '/app/transactions', icon: TRANSACTION_ICON },
      { name: 'Training Resources', href: trainingItem?.href || '/app/training', icon: TRAINING_ICON },
      { name: 'My Reviews', href: reviewItem?.href || '/app/review', icon: REVIEW_ICON },
      { name: 'Disputes', href: disputesItem?.href || '/app/disputes', icon: DISPUTE_ICON },
      { name: 'Profile', href: profileItem?.href || '/app/profile', icon: PROFILE_ICON },
    ];
  }, []);

  // Extract PPD data
  const ppd = ppdData?.getUser?.data || null;

  // Get rating from PPD data
  const rating = useMemo(() => {
    const avgRating = ppd?.averageRating;
    // Return rating only if it exists and is greater than 0
    if (avgRating != null && avgRating > 0) {
      return avgRating;
    }
    return undefined;
  }, [ppd?.averageRating]);

  const handleMenuClick = () => {
    // Close mobile menu if needed
    if (window.innerWidth < 1200) {
      // You can add logic here to close mobile menu
    }
  };

  return (
    <div className="simplebar-ppd-content sidebar-menu-content">
      {/* Profile Section */}
      <SellerProfileSection
        sellerData={ppd}
        rating={rating}
        isLoading={ppdLoading}
      />

      <ul className="navbar-nav flex-column" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {/* Main Menu Items */}
        <div className="menu-section">
          {mainMenuItems.map((item, index) => (
            <MenuItem
              key={index}
              name={item.name}
              href={item.href}
              icon={item.icon}
              badge={item.badge}
              onClick={handleMenuClick}
            />
          ))}
        </div>

        {/* RFQs Category */}
        <MenuCategory title="RFQs" items={rfqItems} onItemClick={handleMenuClick} />

        {/* Order Category */}
        <MenuCategory title="Order" items={orderItems} onItemClick={handleMenuClick} />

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
