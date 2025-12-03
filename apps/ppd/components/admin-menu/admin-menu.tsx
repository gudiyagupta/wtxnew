'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useQuery } from '@apollo/client';
import LogoutBtn from './Logout';
import items from '../../data/admin_menu';
import "./admin.css"
import Cookies from 'js-cookie';
import { GET_MSG_UNREAD_COUNT } from '../../graphql/queries';
import { useMessageSocketHook } from '../../utils/useMessageSocketHook';

import { UnReadCountListener } from 'apps/ppd/utils/messageSocket';

export function AdminMenu() {
  const pathname = usePathname();
  const [unreadCount, setUnreadCount] = useState(0);
  const Messagesocket = useMessageSocketHook();

  // prevent user to access site if onboarding isn't done
  useEffect(() => {
    const onBoardingStatus = Cookies.get('onboardedStatus');

    if (onBoardingStatus === 'false') {
      window.location.href = '/onboarding';
    }
  }, []);

  // Get unread message count
  const { data } = useQuery(GET_MSG_UNREAD_COUNT, {
    fetchPolicy: 'network-only',
  });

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

  // Get existing menu items and map them
  const dashboardItem = items.find((item: any) => item.name === 'Dashboard');
  const productItem = items.find((item: any) => item.name === 'Products');
  const rfqItem = items.find((item: any) => item.name === 'RFQ & PO');
  const newRfqItem = items.find((item: any) => item.name === 'New RFQs');
  const orderItem = items.find((item: any) => item.name === 'Orders');
  const activeOrderItem = items.find((item: any) => item.name === 'Active Orders');
  const trainingItem = items.find((item: any) => item.name === 'Training Resources');
  const transactionItem = items.find((item: any) => item.name === 'Payments');
  const disputesItem = items.find((item: any) => item.name === 'Disputes');
  const reviewItem = items.find((item: any) => item.name === 'Reviews');
  const profileItem = items.find((item: any) => item.name === 'Profile');

  // Menu structure based on image - exact match for seller
  const mainMenuItems = [
    { name: 'Dashboard', href: dashboardItem?.href || '/app/dashboard', icon: 'grid-3x3-gap' },
    { name: 'My Catalog', href: '/app/dashboard', icon: 'shop' },
    { name: 'Services', href: productItem?.href || '/app/dashboard', icon: 'box' },
    { name: 'Messages', href: '/app/message', icon: 'chat-dots', badge: unreadCount > 0 ? unreadCount : null },
  ];

  const rfqItems = [
    { name: 'New RFQs', href: newRfqItem?.href || '/app/new-rfq', icon: 'file-earmark-text' },
    { name: 'RFQ & PO', href: rfqItem?.href || '/app/rfq', icon: 'file-earmark-text' },
    { name: 'Ongoing', href: '/app/ongoing-rfq', icon: 'clock' },
    { name: 'Awarded', href:  '/app/awarded-rfq' , icon: 'file-earmark-check' },
  ];

  const orderItems = [
    { name: 'Active Orders', href: activeOrderItem?.href || '/app/active-order', icon: 'cart' }, 
    { name: 'Orders', href: orderItem?.href || '/app/order', icon: 'cart', }, // Badge shown in image// Badge shown in image
    { name: 'Completed Order', href:  '/app/completed-order', icon: 'cart-check' },
  ];

  const otherItems = [
    { name: 'Transaction History', href: transactionItem?.href || '/app/payment', icon: 'currency-dollar' },
    { name: 'Training Resources', href: trainingItem?.href || '/app/training', icon: 'book' },
    { name: 'My Reviews', href: reviewItem?.href || '/app/review', icon: 'star' },
    { name: 'Disputes', href: disputesItem?.href || '/app/disputes', icon: 'question-circle' },
    { name: 'Profile', href: profileItem?.href || '/app/profile', icon: 'person' },
  ];

  const renderMenuItem = (item: any, index: number) => {
    // Check if pathname matches exactly or starts with the href (for nested routes)
    const isActive = pathname === item.href || pathname.startsWith(item.href + '/') || 
                     (item.href.includes('?') && pathname.includes(item.href.split('?')[0]));
    return (
      <li
        key={index}
        className={`nav-item ${isActive ? 'menu-background rounded' : ''}`}
        data-bs-dismiss="offcanvas"
      >
        <Link className="nav-link" href={item.href}>
          <div className="d-flex align-items-center justify-content-between w-100">
            <div className="d-flex align-items-center">
              <span className="nav-link-icon">
                <i className={`bi bi-${item.icon} ${isActive ? 'menu-active' : ''}`}></i>
              </span>
              <span className={`nav-link-text ${isActive ? 'menu-active' : ''}`}>
                {item.name}
              </span>
            </div>
            {item.badge !== null && item.badge !== undefined && item.badge > 0 && (
              <span className="message-badge">{item.badge > 99 ? '99+' : item.badge}</span>
            )}
          </div>
        </Link>
      </li>
    );
  };

  const renderCategory = (title: string, categoryItems: any[]) => (
    <div className="menu-category">
      <div className="menu-category-title">{title}</div>
      <ul className="navbar-nav flex-column">
        {categoryItems.map((item, index) => renderMenuItem(item, index))}
      </ul>
    </div>
  );

  return (
    <div className="simplebar-ppd-content sidebar-menu-content">
      <ul className="navbar-nav flex-column" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {/* Main Menu Items - No category */}
        <div className="menu-section">
          {mainMenuItems.map((item, index) => renderMenuItem(item, index))}
        </div>

        {/* RFQs Category */}
        {renderCategory('RFQs', rfqItems)}

        {/* Order Category */}
        {renderCategory('Order', orderItems)}

        {/* Others Category */}
        {renderCategory('Others', otherItems)}

        {/* Logout */}
        <div className="menu-section">
          <LogoutBtn />
        </div>

        {/* App Store Links */}
        <div className="menu-section app-store-section">
          <div className="app-store-label">Available on</div>
          <div className="app-store-badges app-store-badges-horizontal">
            {/* <a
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
            </a> */}
               <a
              className="nav-link"
              target="_blank"
              rel="noreferrer"
              href="https://testflight.apple.com/join/Lqom7mZE"
            >
              <div className="d-flex align-items-center">
                <span className="nav-link-icon">
                  <i className="bi bi-apple" />
                </span>
                <span className="nav-link-text">Apple Store</span>
              </div>
            </a>
            <a
              className="nav-link"
              target="_blank"
              rel="noreferrer"
              href="https://appdistribution.firebase.google.com/pub/i/4f8391a88051acde"
            >
              <div className="d-flex align-items-center">
                <span className="nav-link-icon">
                  <i className="bi bi-google-play" />
                </span>
                <span className="nav-link-text">Google Play Store</span>
              </div>
            </a>
          </div>
        </div>
      </ul>
    </div>
  );
}

export default AdminMenu;
