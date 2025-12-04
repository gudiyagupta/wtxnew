'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';

import { GET_PROFILE_INFO, GET_DASHBOARD_DATA } from '../../../graphql/queries';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { BUYER_DASHBOARD_VIEW } from 'apps/buyer/constants/mix_panel_constant';
import { getKycStatus, handleRequestKyc } from 'apps/buyer/utils/functions';
import { REQUEST_KYC } from '../../../graphql/mutation/shufti-pro';
import KycStartModal from 'apps/buyer/components/modal/kyc/KycStartModal';
import Cookies from 'js-cookie';
import WarningModal from 'apps/buyer/components/modal/WarningModal';
import IntercomDemo from 'apps/buyer/components/intercom';
import { FiBell, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import 'apps/buyer/app/(auth)/components/auth-layout.css';
import { show } from '@intercom/messenger-js-sdk';
import KycCompleteModal from 'apps/buyer/components/modal/kyc/KycCompleteModal';

const Dashboard = () => {
  const router = useRouter();
  const [buyerId, setBuyerId] = useState('');
  const [showKycModal, setShowKycModal] = useState(false);
  const [kycLoading, setKycLoading] = useState(false);
  const [ShowOnboardingModal, setShowOnboardingModal] = useState<boolean>(false)
  const [showKycCompleteModal, setShowKycCompleteModal] = useState(false);
  const { data: profileData, loading: profileLoader } = useQuery(
    GET_PROFILE_INFO,
    {
      variables: {
        getBuyerId: buyerId,
      },
      skip: !buyerId,
    }
  );

  const { data: dashboardData, loading: dashboardLoader } =
    useQuery(GET_DASHBOARD_DATA);

  const [RequestKYC] = useMutation(REQUEST_KYC);
  const [activeRfqList] = useState([
    {
      id: '4683394',
      title: 'Required dragon fruit, for this Sunday’s party.',
      status: 'Active',
      viewed: 32,
      applied: 2,
      newProposal: 1,
      expiresIn: '5 days',
    },
    {
      id: '4683394',
      title: 'Required dragon fruit, for this Sunday’s party.',
      status: 'Active',
      viewed: 32,
      applied: 2,
      newProposal: 1,
      expiresIn: '5 days',
    },
  ]);

  const [recentlyViewed] = useState([
    {
      id: 'rv-1',
      title: 'Fresh Organic Apple for wholesale',
      subtitle: 'Vegetables, Tomatoes',
      price: 300,
      previousPrice: 400,
      unit: 'Per Ton',
      minOrder: 'Min order - 5 Ton',
      country: 'USA',
      flag: 'https://flagcdn.com/us.svg',
      image:
        'https://images.unsplash.com/photo-1471193945509-9ad0617afabf?auto=format&fit=crop&w=800&q=80',
      rating: 4.7,
    },
    {
      id: 'rv-2',
      title: 'Fresh Grape direct for farms',
      subtitle: 'Vegetables, Tomatoes',
      price: 300,
      previousPrice: 400,
      unit: 'Per Ton',
      minOrder: 'Min order - 5 Ton',
      country: 'USA',
      flag: 'https://flagcdn.com/us.svg',
      image:
        'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=800&q=80',
      rating: 4.7,
    },
    {
      id: 'rv-3',
      title: 'Good Quality Mustard in California',
      subtitle: 'Vegetables, Tomatoes',
      price: 300,
      previousPrice: 400,
      unit: 'Per Ton',
      minOrder: 'Min order - 5 Ton',
      country: 'USA',
      flag: 'https://flagcdn.com/us.svg',
      image:
        'https://images.unsplash.com/photo-1506617420156-8e4536971650?auto=format&fit=crop&w=800&q=80',
      rating: 4.7,
    },
    {
      id: 'rv-4',
      title: 'Fresh Apples direct from farms',
      subtitle: 'Vegetables, Tomatoes',
      price: 300,
      previousPrice: 400,
      unit: 'Per Ton',
      minOrder: 'Min order - 5 Ton',
      country: 'USA',
      flag: 'https://flagcdn.com/us.svg',
      image:
        'https://images.unsplash.com/photo-1448906654166-444d494666b3?auto=format&fit=crop&w=800&q=80',
      rating: 4.7,
    },
  ]);

  const recentRef = React.useRef<HTMLDivElement>(null);

  const scrollRecent = (direction: 'left' | 'right') => {
    if (!recentRef.current) return;
    const offset = direction === 'left' ? -320 : 320;
    recentRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  // const getBuyerID = () => {
  //   const userID = window.localStorage.getItem('userId') || '';
  //   setBuyerId(userID);
  // };

  // useEffect(() => {
  //   getBuyerID();
  // }, []);
  useEffect(() => {
    // Fetch userid
    const userid = Cookies.get('userId') || '';
    setBuyerId(userid);
    trackMixpanelEvent(BUYER_DASHBOARD_VIEW);
  }, []);

  const getData = dashboardData?.getDashboard?.data;

  const buyerData = profileData?.getBuyer?.data;

  useEffect(() => {
    if (!buyerData) return;

    if (!buyerData?.onboardedStatus) {
      setShowOnboardingModal(true);
      return;
    }

    if (getKycStatus(buyerData.kyc)) {
      setShowKycModal(true);
      return;
    }

    if (buyerData.kyc.status === "verification.accepted") {

      const alreadyShown = localStorage.getItem("kycCompleteShown");

      if (!alreadyShown) {
        setShowKycModal(false);
        setShowKycCompleteModal(true);

        localStorage.setItem("kycCompleteShown", "true");

        setTimeout(() => {
          setShowKycCompleteModal(false);
        }, 5000);
      }
    }
  }, [buyerData]);


  const validateAuth = () => {
    const loggedIn = Cookies.get('accessToken');
    return loggedIn;
  };

  useEffect(() => {
    if (!validateAuth()) {
      router.push('/login');
    }
  }, []);
  const stats = [
    { label: 'Invited RFQs', value: getData?.invitedRFQs || 0 },
    { label: 'Ongoing RFQs', value: getData?.ongoingRFQs || 0 },
    { label: 'Accepted RFQs', value: getData?.acceptedRFQs || 0 },
    { label: 'PO Received', value: getData?.poRecived || 0 },
  ];

  const firstName =
    buyerData?.fullName?.split(' ')?.[0] || buyerData?.fullName || 'Buyer';

  return (
    <Spinner show={profileLoader || dashboardLoader}>
      <>
        <IntercomDemo />
        <div className="buyer-dashboard">
          <div className="dashboard-top">
            <div>
              <h1 className="welcome-title">Welcome , {firstName}</h1>
            </div>
          </div>

          {getKycStatus(buyerData?.kyc) && (
            <div className="verify-banner">
              <div>
                <p className="verify-title">Stay connected and competitive!</p>
                <p className="verify-subtitle">
                  A complete profile opens up new business opportunities.
                </p>
              </div>
              <button
                type="button"
                className="verify-btn"
                onClick={() => router.push('/app/profile')}
              >
                Verify Business
              </button>
            </div>
          )}

          <div className="stats-grid">
            {stats.map((stat) => (
              <div key={stat.label} className="stat-box">
                <div className="stat-value">
                  {stat.value.toString().padStart(2, '0')}
                </div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>

          <section className="rfq-section">
            <div className="section-header">
              <div className="section-title-row">
                <p className="section-pill">Active request for quotation</p>
              </div>
            </div>
            <div className="rfq-list">
              {activeRfqList.map((rfq, idx) => (
                <div key={`${rfq.id}-${idx}`} className="rfq-card">
                  <div className="rfq-top">
                    <div className="rfq-text">
                      <p className="rfq-id">RFQ ID: {rfq.id}</p>
                      <p className="rfq-title">{rfq.title}</p>
                    </div>
                    <div className="rfq-stats">
                      <div className="rfq-stat">
                        <p className="stat-num">
                          {rfq.viewed.toString().padStart(2, '0')}
                        </p>
                        <p className="stat-caption">Viewed</p>
                      </div>
                      <div className="rfq-stat rfq-stat-divider">
                        <p className="stat-num">
                          {rfq.applied.toString().padStart(2, '0')}
                        </p>
                        <p className="stat-caption">Applied</p>
                      </div>
                      <div className="rfq-stat rfq-stat-divider">
                        <p className="stat-num">
                          {rfq.newProposal.toString().padStart(2, '0')}
                        </p>
                        <p className="stat-caption">New Proposal</p>
                      </div>
                    </div>
                  </div>
                  <div className="rfq-divider-horizontal" />
                  <div className="rfq-bottom">
                    <div className="rfq-tags">
                      <span className="chip chip-success">{rfq.status}</span>
                      <span className="chip">Open RFQ</span>
                      <span className="chip">For Seller</span>
                    </div>
                    <span className="chip chip-muted">
                      Expiring in&nbsp;{rfq.expiresIn}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="recently-section">
            <div className="section-header">
              <div>
                <p className="section-pill">Recently Viewed</p>
              </div>
              <div className="nav-buttons">
                <button
                  className="icon-btn"
                  onClick={() => scrollRecent('left')}
                >
                  <FiChevronLeft size={18} />
                </button>
                <button
                  className="icon-btn"
                  onClick={() => scrollRecent('right')}
                >
                  <FiChevronRight size={18} />
                </button>
              </div>
            </div>
            <div className="recent-list" ref={recentRef}>
              {recentlyViewed.map((item) => (
                <div key={item.id} className="recent-card">
                  <div className="recent-image-wrap">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="recent-image"
                    />
                    <span className="rating-pill">
                      <i className="fa fa-star me-1" /> {item.rating}
                    </span>
                  </div>
                  <div className="recent-body">
                    <div className="recent-info">
                      <p className="recent-title">{item.title}</p>
                      <p className="recent-subtitle">{item.subtitle}</p>
                    </div>
                    <div className="recent-divider" />
                    <div className="recent-lower">
                      <div className="recent-price-block">
                        <div className="recent-price-row">
                          <span className="price-main">${item.price}</span>
                          <span className="price-strike">
                            ${item.previousPrice}
                          </span>
                          <span className="price-unit">{item.unit}</span>
                        </div>
                        <p className="recent-meta">{item.minOrder}</p>
                      </div>
                      <div className="recent-flag">
                        <img src={item.flag} alt={item.country} />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        
        {ShowOnboardingModal && (
          <WarningModal
            handleAlert={() => {
              setShowOnboardingModal(false);
              window.location.href = '/app/profile';
            }}
            handleClose={() => {
              setShowOnboardingModal(false);
            }}
            textLine1="Please complete your onboarding."
            textLine2="To complete onboarding, please click yes."
          />
      )}

      {showKycCompleteModal && (
        <KycCompleteModal close={() => setShowKycCompleteModal(false)}/>
      )}
    {/* KYC modal - shown when KYC not completed */}
    <KycStartModal
      open={showKycModal}
      loading={kycLoading}
      businessType={buyerData?.businessType}
      onClose={() => {
        setShowKycModal(false);
      }}
      onStart={async () => {
        try {
          setKycLoading(true);
          await handleRequestKyc(RequestKYC);
          setShowKycModal(false);
          router.push('/app/dashboard');
        } finally {
          setKycLoading(false);
        }
      }}
    />
  </>
</Spinner>

     
     
  );
};

export default Dashboard;
