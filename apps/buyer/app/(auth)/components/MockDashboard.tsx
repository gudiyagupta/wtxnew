import Image from 'next/image';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ACTIVE_ORDER_ICON,
  BELL_ICON,
  COMPLETED_ORDER_ICON,
  DISPUTE_ICON,
  DASHBOARD_ICON,
  GLOBE_ICON,
  LISTED_ORDER_ICON,
  LOGOUT_ICON,
  MANAGE_RFQ_ICON,
  MESSAGE_ICON,
  ONGOING_ICON,
  PROFILE_ICON,
  REVIEW_ICON,
  TRANSACTION_ICON,
  TRAINING_ICON,
} from 'libs/shared/new-rfq/assets';
import appleStoreBadge from '../../../assets/rfq/appleplay.png';
import googleStoreBadge from '../../../assets/rfq/googleplay.png';
import cardImage1 from '../../../assets/MockrecentviewedCard1.png';
import cardImage2 from '../../../assets/MockrecentViewedCard2.png';
import cardImage3 from '../../../assets/MockrecentviewedCard3.png';

const stats = [
  { label: 'Invited RFQs', value: '00' },
  { label: 'Ongoing RFQs', value: '00' },
  { label: 'Accepted RFQs', value: '00' },
  { label: 'PO Received', value: '00' },
];

const rfqs = [
  {
    id: '4638394',
    title: "Required dragon fruit, for this Sunday's party.",
    meta: 'Expiring in 5 days',
    viewed: 0,
    applied: 0,
    newProposal: 0,
  },
  {
    id: '4638394',
    title: "Required dragon fruit, for this Sunday's party.",
    meta: 'Expiring in 5 days',
    viewed: 0,
    applied: 0,
    newProposal: 0,
  },
];

const recent = [
  {
    title: 'Fresh Organic Apple for wholesale',
    category: 'Vegetables, Tomatoes',
    price: 300,
    oldPrice: 400,
    unit: 'Per Ton',
    minOrder: '5 Ton',
    rating: 4.7,
    image: cardImage1,
  },
  {
    title: 'Fresh Grape direct for farms',
    category: 'Vegetables, Tomatoes',
    price: 300,
    oldPrice: 400,
    unit: 'Per Ton',
    minOrder: '5 Ton',
    rating: 4.7,
    image: cardImage2,
  },
  {
    title: 'Good Quality Mustard in California',
    category: 'Vegetables, Tomatoes',
    price: 300,
    oldPrice: 400,
    unit: 'Per Ton',
    minOrder: '5 Ton',
    rating: 4.7,
    image: cardImage3,
  },
];

const MockDashboard = () => {
  const [userName, setUserName] = useState('Mical Jordan');
  const [userLocation, setUserLocation] = useState('United States');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const storedName = localStorage.getItem('userName') || 'Mical Jordan';
    const storedCountry =
      localStorage.getItem('userCountryName') ||
      localStorage.getItem('userCountry') ||
      'United States';
    setUserName(storedName);
    setUserLocation(storedCountry);
  }, []);

  const userInitial = useMemo(() => userName?.[0]?.toUpperCase() || 'M', [userName]);

  const rfqBadge = stats.find((item) => item.label === 'Invited RFQs')?.value ?? '00';
  const ongoingBadge = stats.find((item) => item.label === 'Ongoing RFQs')?.value ?? '00';

  const navSections = [
    {
      title: '',
      items: [
        { label: 'Dashboard', icon: DASHBOARD_ICON },
        { label: 'Manage RFQs', icon: MANAGE_RFQ_ICON, badge: rfqBadge },
        { label: 'Messages', icon: MESSAGE_ICON, badge: '00' },
      ],
    },
    {
      title: 'Secondary Market',
      items: [
        { label: 'My Listed Orders', icon: LISTED_ORDER_ICON },
        { label: 'Ongoing', icon: ONGOING_ICON, badge: ongoingBadge },
      ],
    },
    {
      title: 'Order',
      items: [
        { label: 'Active Orders', icon: ACTIVE_ORDER_ICON },
        { label: 'Completed Order', icon: COMPLETED_ORDER_ICON },
        { label: 'Pending Review', icon: REVIEW_ICON },
        { label: 'Transaction History', icon: TRANSACTION_ICON },
      ],
    },
    {
      title: 'Others',
      items: [
        { label: 'Training Resources', icon: TRAINING_ICON },
        { label: 'My Reviews', icon: REVIEW_ICON },
        { label: 'Disputes', icon: DISPUTE_ICON },
        { label: 'Profile', icon: PROFILE_ICON },
        { label: 'Logout', icon: LOGOUT_ICON },
      ],
    },
  ];

  const storeBadges = [
    {
      alt: 'Available on the App Store',
      href: 'https://testflight.apple.com/join/Lqom7mZE',
      src: appleStoreBadge,
    },
    {
      alt: 'Get it on Google Play',
      href: 'https://appdistribution.firebase.google.com/pub/i/4f8391a88051acde',
      src: googleStoreBadge,
    },
  ];

  return (
    <div className="dashboard-mock-shell" style={{width:"100%",filter:"blur(3px)"}}>
      <aside className="dashboard-mock-sidebar">
        <div className="dashboard-mock-user">
          <div className="dashboard-mock-avatar">{userInitial}</div>
          <div>
            <p className="dashboard-mock-name mb-0">{userName}</p>
            <p className="dashboard-mock-sub mb-0">{userLocation}</p>
            <span className="dashboard-mock-chip">Buyer</span>
          </div>
        </div>

        <div className="dashboard-mock-menu">
          {navSections.map((section) => (
            <div className="dashboard-mock-section" key={section.title || 'primary'}>
              {section.title ? <p className="muted-title">{section.title}</p> : null}
              <div className="dashboard-mock-nav">
                {section.items.map((item) => (
                  <div className="dashboard-mock-item" key={item.label}>
                    <div className="dashboard-mock-link">
                      <Image
                        src={item.icon}
                        alt={`${item.label} icon`}
                        width={18}
                        height={18}
                        className="dashboard-mock-icon"
                      />
                      <span>{item.label}</span>
                    </div>
                    {item.badge ? <span className="mock-badge">{item.badge}</span> : null}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div>
          <p className="muted-title">Available on</p>
          <div className="store-row store-row-badges">
            {storeBadges.map((badge) => (
              <a
                className="store-badge"
                key={badge.alt}
                href={badge.href}
                target="_blank"
                rel="noreferrer"
              >
                <Image
                  src={badge.src}
                  alt={badge.alt}
                  width={160}
                  height={48}
                  className="store-badge-img"
                />
              </a>
            ))}
          </div>
        </div>
      </aside>

      <main className="dashboard-mock-main">
        <header className="dashboard-mock-header">
          <div className="dashboard-mock-header-top">
            <h1>Welcome, {userName.split(' ')[0] || 'Buyer'}</h1>
            <div className="dashboard-mock-header-actions">
              <div className="dashboard-mock-lang">
                <Image src={GLOBE_ICON} alt="Language" width={18} height={18} />
                <span>ENG</span>
              </div>
              <Image src={BELL_ICON} alt="Notifications" width={18} height={18} />
            </div>
          </div>
          <div className="dashboard-mock-banner">
            <div>
              <strong>Stay connected and competitive!</strong>
              <p className="mb-0">A complete profile opens up new business opportunities.</p>
            </div>
            <span className="dashboard-mock-cta">Verify Business</span>
          </div>
        </header>

        <section className="dashboard-mock-stats">
          {stats.map((item) => (
            <div className="dashboard-mock-stat" key={item.label}>
              <div>{item.label}</div>
              <div className="stat-num">{item.value}</div>
            </div>
          ))}
        </section>

        <section className="dashboard-mock-list">
          <h3>Active request for quotation</h3>
          {rfqs.map((item, idx) => (
            <div className="dashboard-mock-card" key={idx}>
              <div className="dashboard-mock-card-top">
                <div className="dashboard-mock-card-info">
                  <p className="mb-1">RFQ ID: {item.id}</p>
                  <p className="mb-0 dashboard-mock-card-title">{item.title}</p>
                </div>
                <div className="dashboard-mock-card-stats">
                  <div className="dashboard-mock-stat-block">
                    <div className="dashboard-mock-stat-value">{item.viewed.toString().padStart(2, '0')}</div>
                    <div className="dashboard-mock-stat-label">Viewed</div>
                  </div>
                  <div className="dashboard-mock-stat-block">
                    <div className="dashboard-mock-stat-value">{item.applied.toString().padStart(2, '0')}</div>
                    <div className="dashboard-mock-stat-label">Applied</div>
                  </div>
                  <div className="dashboard-mock-stat-block">
                    <div className="dashboard-mock-stat-value">{item.newProposal.toString().padStart(2, '0')}</div>
                    <div className="dashboard-mock-stat-label">New Proposal</div>
                  </div>
                </div>
              </div>
              <div className="dashboard-mock-card-bottom">
                <div className="dashboard-mock-tags">
                  <span className="dashboard-mock-tag dashboard-mock-tag-success">Active</span>
                  <span className="dashboard-mock-tag">Open RFQ</span>
                  <span className="dashboard-mock-tag">For Seller</span>
                </div>
                <div className="dashboard-mock-meta dashboard-mock-meta-chip">{item.meta}</div>
              </div>
            </div>
          ))}
        </section>

        <section className="dashboard-mock-recent">
          <h3>Recently Viewed</h3>
          <div className="dashboard-mock-grid">
            {recent.map((item, idx) => (
              <div className="dashboard-mock-tile" key={idx}>
                <div className="tile-img">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    className="tile-img-media"
                    sizes="(max-width: 991px) 100vw, 300px"
                  />
                  <div className="tile-rating-badge">
                    <span>{item.rating.toFixed(1)}</span>
                    <span className="tile-rating-star">★</span>
                  </div>
                </div>
                <div className="tile-body">
                  <p className="tile-title">{item.title}</p>
                  <p className="tile-sub">{item.category}</p>
                  <div className="tile-price-row">
                    <span className="tile-price">${item.price}</span>
                    <span className="tile-old-price">${item.oldPrice}</span>
                    <span className="tile-unit">{item.unit}</span>
                  </div>
                  <div className="tile-footer">
                    <span className="tile-min">Min order- {item.minOrder}</span>
                    <span className="tile-flag" aria-label="United States flag"></span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default MockDashboard;
