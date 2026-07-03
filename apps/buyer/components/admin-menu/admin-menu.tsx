'use client';
import Image from 'next/image';
import { useEffect, useState, useMemo } from 'react';
import { useQuery } from '@apollo/client';
import Cookies from 'js-cookie';
import { usePathname } from 'next/navigation';
import { GET_MSG_UNREAD_COUNT } from '../../graphql/queries';
import { GET_PROFILE_INFO } from '../../graphql/queries';
import { GET_ALL_RFQS_LIST, GET_ORDER_LIST } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import { useMessageSocketHook } from '../../utils/useMessageSocketHook';
import { UnReadCountListener } from 'apps/buyer/utils/SocketData';
import SellerProfileSection from './SellerProfileSection';
import MenuCategory from './MenuCategory';
import MenuItem from './MenuItem';
import LogoutBtn from './Logout';

import items from '../../data/admin_menu';
import applePlayImage from '../../assets/rfq/appleplay.png';
import googlePlayImage from '../../assets/rfq/googleplay.png';
import './admin.css';
import { ACTIVE_ORDER_ICON, AWARDED_ICON, COMPLETED_ORDER_ICON, DASHBOARD_ICON, DISPUTE_ICON, LISTED_ORDER_ICON, MANAGE_RFQ_ICON, MESSAGE_ICON, MYSTORE_ICON, NEW_RFQ_ICON, ONGOING_ICON, PRODUCT_ICON, PROFILE_ICON, REVIEW_ICON, TRACKER_ICON, TRAINING_ICON, TRANSACTION_ICON } from 'libs/shared/new-rfq/assets';

export function AdminMenu() {
  const pathname = usePathname();
  const isActiveOrderPage = pathname === '/app/active-order' || pathname?.startsWith('/app/active-order/');
  const isCancelDisputeOrderPage = pathname === '/app/cancel-dispute-order' || pathname?.startsWith('/app/cancel-dispute-order/');
  const [unreadCount, setUnreadCount] = useState(0);
  const [sellerId, setSellerId] = useState<string | null>(null);
  const [newRfqCount, setNewRfqCount] = useState(0);
  const [activeOrderUnreadCount, setActiveOrderUnreadCount] = useState(0);
  const Messagesocket = useMessageSocketHook();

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
  const { data: sellerData, loading: sellerLoading } = useQuery(GET_PROFILE_INFO, {
    variables: { getBuyerId: sellerId },
    skip: !sellerId,
    fetchPolicy: 'cache-and-network',
  });

  // Get unread message count
  const { data: messageData } = useQuery(GET_MSG_UNREAD_COUNT, {
    fetchPolicy: 'network-only',
  });

  // Get new RFQ count
  const { data: rfqData } = useQuery(GET_ALL_RFQS_LIST, {
    variables: {
      input: {
        buyerId:sellerId,
        createdFor: ['Seller', 'PPD', 'Transx'],
        sort: 'NEW_TO_OLD',
        status: ["Raised"], // Always pass status array (all statuses or single status)
        size: 10,
        from: 0,

      },
    },
    skip: !sellerId,
    fetchPolicy: 'network-only',
  });

  // Get active order unread notification count for sidebar badge
  const { data: activeOrderData } = useQuery(GET_ORDER_LIST, {
    variables: {
      input: {
        buyerId: sellerId,
        isCompleted: false,
        limit: 1,
        skip: 0,
        asc: false,
      },
    },
    skip: !sellerId || isActiveOrderPage || isCancelDisputeOrderPage,
    fetchPolicy: 'no-cache',
  });

  // Update unread message count
  useEffect(() => {
    if (messageData?.unreadCount) {
      setUnreadCount(messageData.unreadCount.total || 0);
    }
  }, [messageData]);

  // Listen for real-time message updates
  useEffect(() => {
    if (!Messagesocket) return;
    const cleanup = UnReadCountListener(Messagesocket, setUnreadCount);
    return cleanup;
  }, [Messagesocket]);

  // Update new RFQ count
  useEffect(() => {
    if (rfqData?.getAllRFQs) {
      const total = rfqData.getAllRFQs.total || rfqData.getAllRFQs.items?.length || 0;
      setNewRfqCount(total);
    }
  }, [rfqData]);

  // Update active order unread notification badge
  useEffect(() => {
    if (activeOrderData?.searchOrders) {
      const count = activeOrderData.searchOrders.hasUnreadOrderNotifications;
      if (typeof count === 'number') {
        setActiveOrderUnreadCount(count);
      } else if (count === true) {
        setActiveOrderUnreadCount(1);
      }
    }
  }, [activeOrderData]);

  // On the active-order page the query above is skipped to avoid a duplicate API call.
  // The active-order page dispatches this event after its own searchOrders completes.
  useEffect(() => {
    if (!isActiveOrderPage) return;
    const handler = (e: Event) => {
      const count = (e as CustomEvent<number>).detail;
      if (typeof count === 'number') {
        setActiveOrderUnreadCount(count);
      }
    };
    window.addEventListener('buyerActiveOrderUnreadCount', handler);
    return () => window.removeEventListener('buyerActiveOrderUnreadCount', handler);
  }, [isActiveOrderPage]);

  // Extract seller data
  const seller = sellerData?.getBuyer?.data || null;

  // Get rating from buyer data (if available in future)
  const rating = useMemo(() => {
    const avgRating = seller?.averageRating;
    // Return rating only if it exists and is greater than 0
    if (avgRating != null && avgRating > 0) {
      return avgRating;
    }
    return undefined;
  }, [seller?.averageRating]);

  // Menu items configuration
  const mainMenuItems = useMemo(() => {
    const dashboardItem = items.find((item: any) => item.name === 'Dashboard');
    const newRfqItem = items.find((item: any) => item.name === 'New RFQs');
    
    return [
      { name: 'Dashboard', href: dashboardItem?.href || '/app/dashboard', icon: DASHBOARD_ICON },
      { name: 'Manage RFQs', href: newRfqItem?.href || '/app/new-rfq', icon: MANAGE_RFQ_ICON, badge: newRfqCount > 0 ? newRfqCount : null },
      { name: 'Messages', href: '/app/message', icon: MESSAGE_ICON, badge: unreadCount > 0 ? unreadCount : null },
    ];
  }, [unreadCount, newRfqCount]);

  const rfqItems = useMemo(() => {
    return [
      { name: 'Order Resale', href: '/app/orders?marketplace=resale', icon: LISTED_ORDER_ICON },
      {
        name: 'Livestock In-Transit Marketplace',
        href: '/app/orders/livestock-intransit',
        icon: LISTED_ORDER_ICON,
      },
      {
        name: 'Manage Livestock AIT RFQs',
        href: '/app/ait-reroute-rfq',
        icon: LISTED_ORDER_ICON,
      },
      // { name: 'Ongoing', href: '/app/ongoing-rfq', icon: ONGOING_ICON},
    ];
  }, [newRfqCount]);

  const orderItems = useMemo(() => {
    const activeOrderItem = items.find((item: any) => item.name === 'Active Orders');
    return [
      { name: 'Active Orders', href: activeOrderItem?.href || '/app/active-order', icon: ACTIVE_ORDER_ICON, badge: activeOrderUnreadCount > 0 ? activeOrderUnreadCount : null },
      { name: 'Completed Order', href: '/app/completed-order', icon: COMPLETED_ORDER_ICON},
      { name: 'Cancel / Dispute Orders', href: '/app/cancel-dispute-order', icon: DISPUTE_ICON },
      { name: 'Transaction History', href: '/app/transactions', icon: TRANSACTION_ICON }
    ];
  }, [activeOrderUnreadCount]);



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
    // Close mobile menu if needed
    if (window.innerWidth < 1200) {
      // You can add logic here to close mobile menu
    }
  };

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
        <MenuCategory title="Secondary Market" items={rfqItems} onItemClick={handleMenuClick} />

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
