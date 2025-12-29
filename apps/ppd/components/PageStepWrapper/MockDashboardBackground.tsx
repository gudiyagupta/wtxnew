'use client';

import Image from 'next/image';
import {
  LayoutDashboard,
  Package,
  CreditCard,
  ShoppingCart,
  FileText,
  BookOpen,
  Star,
  MessageCircle,
  User,
  Shield,
  Globe,
  Bell,
} from 'lucide-react';
import appleBadge from '../../assets/appleplay.png';
import googleBadge from '../../assets/googleplay.png';
import styles from './PageStepWrapper.module.css';

const BAR_COLOR = 'rgb(19, 48, 73)';
const DOUGHNUT_COLORS = ['#0b2a45', '#143d5f', '#1e5887', '#2a75aa', '#57a3d9', '#9fcbf4'];

const navSections = [
  {
    items: [
      { label: 'Dashboard', icon: LayoutDashboard },
      { label: 'Products', icon: Package },
      { label: 'Payments', icon: CreditCard },
      { label: 'Orders', icon: ShoppingCart },
      { label: 'RFQ & PO', icon: FileText },
      { label: 'Training Resources', icon: BookOpen },
      { label: 'Reviews', icon: Star },
    ],
    showDivider: true,
  },
  {
    items: [
      { label: 'Messages', icon: MessageCircle },
      { label: 'Profile', icon: User },
      { label: 'Disputes', icon: Shield },
    ],
    showDivider: false,
  },
];

const statCards = [
  { title: 'Total Earnings', value: '$0' },
  { title: 'Total Orders', value: '00' },
  { title: 'Customer', value: '00' },
];

const monthlyOrders = [
  { month: 'Jan', value: 10 },
  { month: 'Feb', value: 12 },
  { month: 'Mar', value: 8 },
  { month: 'Apr', value: 20 },
  { month: 'May', value: 15 },
  { month: 'Jun', value: 25 },
  { month: 'Jul', value: 11 },
  { month: 'Aug', value: 16 },
  { month: 'Sep', value: 9 },
  { month: 'Oct', value: 19 },
  { month: 'Nov', value: 26 },
  { month: 'Dec', value: 22 },
];

const maxMonthlyOrderValue = Math.max(...monthlyOrders.map((order) => order.value));

const statusData = [
  { label: 'On Hold', color: DOUGHNUT_COLORS[0], value: 30 },
  { label: 'Payment Initiated', color: DOUGHNUT_COLORS[1], value: 20 },
  { label: 'Open', color: DOUGHNUT_COLORS[2], value: 15 },
  { label: 'Ready for Pickup Seller', color: DOUGHNUT_COLORS[3], value: 12 },
  { label: 'Delivered', color: DOUGHNUT_COLORS[4], value: 11 },
  { label: 'In Transit', color: DOUGHNUT_COLORS[5], value: 12 },
];

const statusGradient = (() => {
  const total = statusData.reduce((sum, item) => sum + item.value, 0);
  const gapDeg = 2.2;
  let start = 0;
  const segments: string[] = [];

  statusData.forEach((item) => {
    const slice = (item.value / total) * 360;
    const end = start + slice;
    const usableEnd = Math.max(start, end - gapDeg);
    segments.push(`${item.color} ${start.toFixed(3)}deg ${usableEnd.toFixed(3)}deg`);
    if (usableEnd < end) {
      segments.push(`#ffffff ${usableEnd.toFixed(3)}deg ${end.toFixed(3)}deg`);
    }
    start = end;
  });

  return segments.join(', ');
})();

const recentOrders = [
  {
    id: 'RFQ ID: 4638394',
    description: 'Required dragon fruit, for this Sundayƒ?Ts party.',
    details: ['Payment In Process', 'Open RFQ', 'Mical Jordan', 'USA California'],
  },
  {
    id: 'RFQ ID: 4638394',
    description: 'Required dragon fruit, for this Sundayƒ?Ts party.',
    details: ['Payment In Process', 'Open RFQ', 'Mical Jordan', 'USA California'],
  },
];

const stockItems = [
  { product: 'Dragon fruit', category: 'Fruit', stock: '500 ton', moq: '100 ton', price: '$0.20' },
  { product: 'Dragon fruit', category: 'Fruit', stock: '500 ton', moq: '100 ton', price: '$0.20' },
];

interface MockDashboardBackgroundProps {
  sellerName?: string;
}

const MockDashboardBackground: React.FC<MockDashboardBackgroundProps> = ({ sellerName }) => {
  const displayName = sellerName || 'Mical Jordan';
  const greetingName = displayName.split(' ')[0] || 'Mical';

  return (
    <div className={styles.mockBackground} aria-hidden="true">
      <aside className={styles.mockSidebar}>
        <div className={styles.profile}>
          <div className={styles.avatar} />
          <div>
            <p className={styles.profileName}>{displayName}</p>
            <p className={styles.profileRole}>Seller</p>
          </div>
        </div>
        <div className={styles.navList}>
          {navSections.map((section, sectionIndex) => (
            <div key={sectionIndex} className={styles.navSection}>
              {section.items.map((item) => {
                const IconComp = item.icon;
                return (
                  <div key={item.label} className={styles.navItem}>
                    <IconComp size={18} className={styles.navIcon} aria-hidden="true" />
                    <span>{item.label}</span>
                  </div>
                );
              })}
              {section.showDivider && <div className={styles.navSectionDivider} />}
            </div>
          ))}
        </div>
        <div className={styles.appBadges}>
          <p className={styles.appBadgesLabel}>Available on</p>
          <div className={styles.appBadgeRow}>
            <Image
              src={appleBadge}
              alt="Download on the App Store"
              className={styles.appBadgeGraphic}
              priority
            />
            <Image
              src={googleBadge}
              alt="Get it on Google Play"
              className={styles.appBadgeGraphic}
              priority
            />
          </div>
        </div>
      </aside>

      <div className={styles.mockMain}>
        <header className={styles.mockHeaderRow}>
          <h2>Welcome, {greetingName}</h2>
          <div className={styles.mockHeaderActions}>
            <Globe size={20} className={styles.headerIcon} />
            <span className={styles.language}>ENG</span>
            <Bell size={20} className={styles.headerIcon} />
          </div>
        </header>

        <div className={styles.chartGrid}>
          <div className={styles.chartCard}>
            <p className={styles.chartTitle}>Total Orders by Months</p>
            <div className={styles.barChart}>
              {monthlyOrders.map((entry) => {
                const chartHeight = 140;
                const height = Math.max(16, (entry.value / maxMonthlyOrderValue) * chartHeight);
                return (
                  <div key={entry.month} className={styles.barColumn}>
                    <span
                      className={styles.bar}
                      style={{ height: `${height}px`, backgroundColor: BAR_COLOR }}
                      aria-hidden="true"
                    />
                    <span className={styles.barLabel}>{entry.month}</span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className={styles.chartCard}>
            <p className={styles.chartTitle}>Total Orders By Status</p>
            <div className={styles.donutChart}>
              <div
                className={styles.donutRing}
                style={{ background: `conic-gradient(${statusGradient})` }}
              />
              <div className={styles.donutLabels}>
                {statusData.map((status) => (
                  <span key={status.label} className={styles.donutLabel}>
                    <span
                      className={styles.donutBullet}
                      style={{ background: status.color }}
                      aria-hidden="true"
                    />
                    {status.label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className={styles.statRow}>
          {statCards.map((card) => (
            <article key={card.title} className={styles.statCard}>
              <p className={styles.statTitle}>{card.title}</p>
              <p className={styles.statValue}>{card.value}</p>
            </article>
          ))}
        </div>

        <section className={styles.section}>
          <header className={styles.sectionHeader}>
            <p className={styles.sectionTitle}>Recent Orders</p>
          </header>
          {recentOrders.slice(0, 1).map((order) => (
            <article key={order.id} className={styles.orderCard}>
              <div className={styles.orderRow}>
                <p className={styles.orderId}>{order.id}</p>
              </div>
              <p className={styles.orderDescription}>{order.description}</p>
              <div className={styles.orderSeparator} />
              <div className={styles.orderTags}>
                {order.details.map((detail) => (
                  <span key={detail} className={styles.tag}>
                    {detail}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </section>

        <section className={styles.section}>
          <header className={styles.sectionHeader}>
            <p className={styles.sectionTitle}>Stock Overview</p>
          </header>
          <div className={styles.stockTable}>
            <div className={styles.tableRowHeader}>
              <span>Product</span>
              <span>Category</span>
              <span>Current Stock</span>
              <span>MOQ</span>
              <span>Price per Unit</span>
              <span>Status</span>
            </div>
            {stockItems.map((item) => (
              <div key={`${item.product}-${item.stock}`} className={styles.tableRow}>
                <span>{item.product}</span>
                <span>{item.category}</span>
                <span>{item.stock}</span>
                <span>{item.moq}</span>
                <span>{item.price}</span>
                <span className={styles.tableStatus}>Active</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default MockDashboardBackground;
