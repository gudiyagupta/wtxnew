'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery } from '@apollo/client';
import { motion } from 'framer-motion';

import { GET_PROFILE_INFO, GET_DASHBOARD_DATA,BROWSING_HISTORY } from '../../../graphql/queries';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { BUYER_DASHBOARD_VIEW } from 'apps/buyer/constants/mix_panel_constant';
import { APP_STORE_URL, PLAY_STORE_URL } from '@wtx/helper/app-store';
import { formatDecimalPrice, getKycStatus, handleRequestKyc } from 'apps/buyer/utils/functions';
import { REQUEST_KYC } from '../../../graphql/mutation/shufti-pro';
import { ACKNOWLEDGE_PAYX_POPUP } from '../../../graphql/mutation/payx';
import { PayxAccountCreatedModal } from '@wtx/shared/ui';
import KycStartModal from 'apps/buyer/components/modal/kyc/KycStartModal';
import Cookies from 'js-cookie';
import WarningModal from 'apps/buyer/components/modal/WarningModal';
import IntercomDemo from 'apps/buyer/components/intercom';
import { FiBell, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { TrendingUp, Search, FilePlus, Factory, ArrowRight } from 'lucide-react';
import 'apps/buyer/app/(auth)/components/auth-layout.css';
import { show } from '@intercom/messenger-js-sdk';
import KycCompleteModal from 'apps/buyer/components/modal/kyc/KycCompleteModal';
import { useGetAllRFQs } from 'apps/buyer/services/rfqService';
import AitPaymentRequiredCards from 'apps/buyer/components/dashboard/ait-payment-required-cards';

// Premium easing — fast start, controlled middle, gentle landing on the final 20%
const EASE_SETTLE = [0.22, 1, 0.36, 1] as const;      // custom ease-out with slow tail
const EASE_SOFT   = [0.25, 0.46, 0.45, 0.94] as const; // subtle ease-out for secondary items

// Stage 1: shell entry — slower background fade creates depth vs foreground
// (background layer: slower opacity, smaller y — feels "behind" the content)
// Stage 2: KPI cascade — arrives after shell settles, larger inter-group gap
const kpiContainerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.09, delayChildren: 0.32 }, // stronger delay after shell
  },
};

const kpiCardVariants = {
  hidden: { opacity: 0, y: 14, scale: 0.97 },  // reduced from y:24 → 14, scale:0.96 → 0.97
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.52, ease: EASE_SETTLE }, // longer duration, gentle tail
  },
};

// Stage 3: sections — arrive later than KPIs, feel like a separate foreground layer
const sectionVariants = {
  hidden: { opacity: 0, y: 10 },  // reduced from y:18 → 10 (enterprise subtlety)
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: EASE_SETTLE }, // slow settle on final 20%
  },
};

// Stage 4: RFQ cards — independent timing from section header for depth
const rfqContainerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07, delayChildren: 0.08 } }, // tighter stagger
};

const rfqCardVariants = {
  hidden: { opacity: 0, y: 10, scale: 0.98 },  // reduced from y:16 → 10, scale:0.97 → 0.98
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.44, ease: EASE_SOFT }, // smooth deceleration, no abrupt stop
  },
};

const ACTIVE_RFQ_CREATED_FOR = ['Seller', 'PPD', 'Transx'];
const ACTIVE_RFQ_STATUS = [
  'Raised',
  'Ongoing_Discussion',
  'Cancelled',
  'Accepted',
];
const ACTIVE_RFQ_PAGE_SIZE = 5;

const getMetricValue = (rfq: any, fields: string[]): number => {
  for (const field of fields) {
    const value = rfq?.[field];
    if (typeof value === 'number') return value;
    if (typeof value === 'string') {
      const parsed = Number(value);
      if (!Number.isNaN(parsed)) return parsed;
    }
  }
  return 0;
};

const formatMetricValue = (value: number): string =>
  Math.max(0, value).toString().padStart(2, '0');

const getActiveRfqTitle = (rfq: any): string =>
  rfq?.title || rfq?.productName || rfq?.buyerName || 'RFQ';

const formatRfqStatusLabel = (status?: string): string => {
  if (!status) {
    return 'N/A';
  }

  return status
    .replace(/[_-]+/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const getExpiresInText = (expiryDate?: string): string => {
  if (!expiryDate) {
    return 'N/A';
  }

  const expiry = new Date(expiryDate);
  if (Number.isNaN(expiry.getTime())) {
    return 'N/A';
  }

  // Normalize both dates to start of the day (prevents time issues)
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const expiryDateObj = new Date(expiry);
  expiryDateObj.setHours(0, 0, 0, 0);

  const diffInMs = expiryDateObj.getTime() - today.getTime();
  const diffInDays = Math.round(diffInMs / (1000 * 60 * 60 * 24));

  if (diffInDays > 1) {
    return `${diffInDays} days`;
  }

  if (diffInDays === 1) {
    return '1 day';
  }

  if (diffInDays === 0) {
    return 'Today';
  }

  return 'Expired';
};

const PRODUCT_PLACEHOLDER_IMAGE =
  'https://wtx-cdn.s3.amazonaws.com/img/placeholders/product-placeholder.png';

const formatCurrency = (value?: number | string | null): string | null => {
  if (value === undefined || value === null || value === '') {
    return null;
  }
  const numericValue = typeof value === 'string' ? Number(value) : value;
  if (Number.isNaN(numericValue)) {
    return null;
  }
  return `$${numericValue.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
};

type RecentlyViewedItem = {
  id?: string;
  name?: string;
  title?: string;
  unitPrice?: number | string | null;
  discountedPrice?: number | string | null;
  minQuantity?: number | string | null;
  minOrder?: string | null;
  unitType?: string | null;
  unit?: string | null;
  rating?: number | string | null;
  image?: string | null;
  flag?: string | null;
  country?: string | null;
  productCategoryName?: string | null;
  productSubCategoryName?: string | null;
  subtitle?: string | null;
};

const buildCategoryLabel = (item: RecentlyViewedItem): string | null => {
  const categories = [
    item?.productCategoryName,
    item?.productSubCategoryName,
  ].filter(Boolean);

  if (categories.length) {
    return categories.join(', ');
  }

  return item?.subtitle ?? null;
};

const getUnitLabel = (item: RecentlyViewedItem): string | null =>
  item?.unitType || item?.unit || null;

const Dashboard = () => {
  const router = useRouter();
  const [buyerId, setBuyerId] = useState('');
  const [showKycModal, setShowKycModal] = useState(false);
  const [kycLoading, setKycLoading] = useState(false);
  const [ShowOnboardingModal, setShowOnboardingModal] = useState<boolean>(false)
  const [showKycCompleteModal, setShowKycCompleteModal] = useState(false);
  const [showPayxCreatedModal, setShowPayxCreatedModal] = useState(false);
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
  const [acknowledgePayxPopup] = useMutation(ACKNOWLEDGE_PAYX_POPUP);
  // The mutation is idempotent server-side; this only avoids firing it twice
  // within a single mount.
  const payxAckSent = useRef(false);
  const { fetchRFQs } = useGetAllRFQs();
  const [activeRfqList, setActiveRfqList] = useState<any[]>([]);
  const [activeRfqLoading, setActiveRfqLoading] = useState(false);

  const { data: recentlyViewedData, loading: recentlyViewedLoading } = useQuery(BROWSING_HISTORY);
  const recentlyViewed: RecentlyViewedItem[] =
    recentlyViewedData?.getRecentlyViewedProducts?.items ?? [];
  const hasRecentlyViewed = recentlyViewed.length > 0;
  const recentRef = React.useRef<HTMLDivElement>(null);

  console.log(recentlyViewed)

  const scrollRecent = (direction: 'left' | 'right') => {
    if (!recentRef.current) return;
    const firstCard = recentRef.current.querySelector<HTMLElement>('.recent-card');
    const recentListStyles = window.getComputedStyle(recentRef.current);
    const gapValue = recentListStyles.columnGap || recentListStyles.gap || '0';
    const gap = Number.parseFloat(gapValue) || 0;
    const cardWidth = firstCard?.getBoundingClientRect().width ?? 320;
    const offset = direction === 'left' ? -(cardWidth + gap) : cardWidth + gap;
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

  useEffect(() => {
    if (!buyerId) {
      setActiveRfqList([]);
      return;
    }

    let mounted = true;
    const loadActiveRFQs = async () => {
      setActiveRfqLoading(true);
      try {
        const response = await fetchRFQs({
          buyerId,
          createdFor: ACTIVE_RFQ_CREATED_FOR,
          sort: 'NEW_TO_OLD',
          size: ACTIVE_RFQ_PAGE_SIZE,
          from: 0,
          status: ACTIVE_RFQ_STATUS,
          search: null,
        });

        if (mounted) {
          setActiveRfqList(response?.items ?? []);
        }
      } catch (error) {
        console.error('Failed to load active RFQs', error);
        if (mounted) {
          setActiveRfqList([]);
        }
      } finally {
        if (mounted) {
          setActiveRfqLoading(false);
        }
      }
    };

    loadActiveRFQs();

    return () => {
      mounted = false;
    };
  }, [buyerId, fetchRFQs]);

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

    // First-ever KYC approval that the user has not been walked through yet.
    // Both flags live server-side, so this runs once per user — not once per
    // device — and survives logout/login. kyc.status can cycle back to accepted
    // after a decline, so it can't be used to detect "first time".
    if (buyerData.kycFirstApprovedAt && !buyerData.payxPopupShownAt) {
      setShowKycModal(false);
      setShowKycCompleteModal(true);
    }
  }, [buyerData]);

  // KYC success modal hands over to the PayX app-install modal, and the ack is
  // sent as soon as that modal is on screen.
  const handleKycCompleteClose = () => {
    setShowKycCompleteModal(false);
    setShowPayxCreatedModal(true);

    if (payxAckSent.current) return;
    payxAckSent.current = true;
    acknowledgePayxPopup().catch((error) => {
      console.error('[acknowledgePayxPopup] buyer', error);
    });
  };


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

  //A newly onboarded buyer with no activity yet — no RFQ metrics, no active
  // RFQs and nothing recently viewed. Resolved only once every source has
  // finished loading so we never misfire the launchpad on a user with data.
  const hasDashboardData =
    Number(getData?.invitedRFQs || 0) > 0 ||
    Number(getData?.ongoingRFQs || 0) > 0 ||
    Number(getData?.acceptedRFQs || 0) > 0 ||
    Number(getData?.poRecived || 0) > 0 ||
    activeRfqList.length > 0 ||
    recentlyViewed.length > 0;

  const isNewUserWithNoData =
    !dashboardLoader &&
    !activeRfqLoading &&
    !recentlyViewedLoading &&
    !hasDashboardData;

  // Consistent with the seller/ppd apps and the Flutter behavior: the launchpad
  // shows purely when the account has no dashboard activity yet, independent of
  // KYC status (KYC is surfaced separately by the verify banner + KYC modals).
  const isDashboardEmpty = isNewUserWithNoData;

  return (
      <>
        <IntercomDemo />
        {/*Stage 1: dashboard shell — background layer, slower fade creates depth */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="dashboard-top">
            <div>
              <h1 className="welcome-title">Welcome , {firstName}</h1>
            </div>
          </div>

          {isDashboardEmpty && <BuyerLaunchpad />}

          {!profileLoader && getKycStatus(buyerData?.kyc) && (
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

          {/* Stage 2: KPI card cascade — staggered 75ms, easeOut spring */}
          {/* Hide KPI stats for unverified / new buyers (same gate as the launchpad empty state) */}
          {!isDashboardEmpty && (
            <motion.div
              className="stats-grid"
              variants={kpiContainerVariants}
              initial="hidden"
              animate="visible"
            >
              {dashboardLoader
                ? [0, 1, 2, 3].map((i) => (
                    <motion.div key={i} className="stat-box" variants={kpiCardVariants}>
                      <div className="skeleton-line skeleton-line--xs" style={{ marginBottom: 10, width: '50%' }} />
                      <div className="skeleton-line skeleton-line--sm" style={{ width: '70%' }} />
                    </motion.div>
                  ))
                : stats.map((stat) => (
                    <motion.div key={stat.label} className="stat-box" variants={kpiCardVariants}>
                      <div className="stat-value">
                        {stat.value.toString().padStart(2, '0')}
                      </div>
                      <div className="stat-label">{stat.label}</div>
                    </motion.div>
                  ))}
            </motion.div>
          )}
          {!isDashboardEmpty && (
            <>
          <motion.section
            className="rfq-section"
            variants={sectionVariants}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.52 }}
          >
            <div className="section-header">
              <div className="section-title-row">
                <p className="section-pill">Active request for quotation</p>
              </div>
            </div>
            <motion.div
              className="rfq-list"
              variants={rfqContainerVariants}
              initial="hidden"
              animate="visible"
            >
              {activeRfqLoading ? (
                <>
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="rfq-card rfq-skeleton">
                      <div className="rfq-top">
                        <div className="rfq-text">
                          <div className="skeleton-line skeleton-line--sm" />
                          <div className="skeleton-line skeleton-line--md" />
                        </div>
                        <div className="rfq-stats">
                          <div className="rfq-stat"><div className="skeleton-line skeleton-line--xs" /><div className="skeleton-line skeleton-line--xxs" /></div>
                          <div className="rfq-stat rfq-stat-divider"><div className="skeleton-line skeleton-line--xs" /><div className="skeleton-line skeleton-line--xxs" /></div>
                          <div className="rfq-stat rfq-stat-divider"><div className="skeleton-line skeleton-line--xs" /><div className="skeleton-line skeleton-line--xxs" /></div>
                        </div>
                      </div>
                      <div className="rfq-divider-horizontal" />
                      <div className="rfq-bottom">
                        <div className="rfq-tags">
                          <div className="skeleton-chip" />
                          <div className="skeleton-chip" />
                          <div className="skeleton-chip" />
                        </div>
                        <div className="skeleton-chip skeleton-chip--wide" />
                      </div>
                    </div>
                  ))}
                </>
              ) : activeRfqList.length === 0 ? (
                <p className="rfq-loading">No active RFQs to show right now.</p>
              ) : (
                activeRfqList.map((rfq, idx) => {
                  const title = getActiveRfqTitle(rfq);
                  const expiresInLabel = getExpiresInText(rfq?.expiryDate);
                  const viewed = formatMetricValue(
                    getMetricValue(rfq, ['totalView', 'viewed'])
                  );
                  const applied = formatMetricValue(
                    getMetricValue(rfq, ['currentBids', 'applied'])
                  );
                  const newProposal = formatMetricValue(
                    getMetricValue(rfq, ['totalNewQuote', 'newProposal'])
                  );
                  const key = rfq?.id ? `${rfq.id}-${idx}` : `active-rfq-${idx}`;
                  return (
                    <motion.div key={key} className="rfq-card" variants={rfqCardVariants}>
                      <div className="rfq-top">
                        <div className="rfq-text">
                          <p className="rfq-id">RFQ ID: {rfq?.id ?? 'N/A'}</p>
                          <p className="rfq-title">{title}</p>
                        </div>
                        <div className="rfq-stats">
                          <div className="rfq-stat">
                            <p className="stat-num">{viewed}</p>
                            <p className="stat-caption">Viewed</p>
                          </div>
                          <div className="rfq-stat rfq-stat-divider">
                            <p className="stat-num">{applied}</p>
                            <p className="stat-caption">Applied</p>
                          </div>
                          <div className="rfq-stat rfq-stat-divider">
                            <p className="stat-num">{newProposal}</p>
                            <p className="stat-caption">New Proposal</p>
                          </div>
                        </div>
                      </div>
                      <div className="rfq-divider-horizontal" />
                      <div className="rfq-bottom">
                        <div className="rfq-tags">
                          <span className="chip chip-success">
                            {formatRfqStatusLabel(rfq?.status)}
                          </span>
                          <span className="chip">Open RFQ</span>
                          <span className="chip">For Seller</span>
                        </div>
                        <span className="chip chip-muted">
                          Expiring in&nbsp;{expiresInLabel}
                        </span>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </motion.div>
          </motion.section>

          <motion.section
            className="recently-section"
            variants={sectionVariants}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.72 }}
          >
            <div className="section-header">
              <div>
                <p className="section-pill">Recently Viewed</p>
              </div>
              {hasRecentlyViewed && (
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
              )}
            </div>
            {recentlyViewedLoading ? (
              <div className="recent-list">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="recent-card">
                    <div className="recent-image-wrap skeleton-line" style={{ borderRadius: '16px 16px 0 0', height: 198 }} />
                    <div className="recent-body">
                      <div className="skeleton-line skeleton-line--lg" style={{ marginBottom: 8 }} />
                      <div className="skeleton-line skeleton-line--md" />
                      <div className="recent-divider" />
                      <div className="skeleton-line skeleton-line--sm" style={{ marginTop: 'auto' }} />
                    </div>
                  </div>
                ))}
              </div>
            ) : hasRecentlyViewed ? (
              <div className="recent-list" ref={recentRef}>
                {recentlyViewed.map((item) => {
                  const title = item?.name ?? item?.title ?? 'Product';
                  const categoryLabel = buildCategoryLabel(item);
                  const unitLabel = getUnitLabel(item);
                  const priceUnitLabel = unitLabel ? `Per ${unitLabel}` : null;
                  const discountedPriceValue:any =
                    item?.discountedPrice ?? item?.unitPrice;
                  const primaryPrice = formatDecimalPrice(discountedPriceValue);
                  const previousPrice =
                    item?.discountedPrice && item?.unitPrice
                      ? formatDecimalPrice(item.unitPrice)
                      : null;
                  const minOrderText = item?.minQuantity
                    ? `Min order - ${item.minQuantity}${
                        unitLabel ? ` ${unitLabel}` : ''
                      }`
                    : item?.minOrder;
                  const imageSrc = item?.image || PRODUCT_PLACEHOLDER_IMAGE;
                  const ratingLabel =
                    item?.rating !== undefined && item?.rating !== null
                      ? Number(item.rating).toFixed(1)
                      : null;

                  return (
                    <div key={item.id} className="recent-card">
                      <div className="recent-image-wrap">
                        <img
                          src={imageSrc}
                          alt={title}
                          className="recent-image"
                        />
                        {ratingLabel && (
                          <span className="rating-pill">
                            <i className="fa fa-star me-1" aria-hidden="true" />{' '}
                            {ratingLabel}
                          </span>
                        )}
                      </div>
                      <div className="recent-body">
                        <div className="recent-info">
                          <p className="recent-title">{title}</p>
                          {categoryLabel && (
                            <p className="recent-subtitle">{categoryLabel}</p>
                          )}
                        </div>
                        <div className="recent-divider" />
                        <div className="recent-bottom-row">
                          <div className="recent-price-block">
                            <div className="recent-price-row">
                              {primaryPrice && (
                                <span className="price-main">
                                  {primaryPrice}
                                </span>
                              )}
                              {previousPrice && (
                                <span className="price-strike">
                                  {previousPrice}
                                </span>
                              )}
                              {priceUnitLabel && (
                                <span className="price-unit">
                                  {priceUnitLabel}
                                </span>
                              )}
                            </div>
                            {minOrderText && (
                              <p className="recent-meta">{minOrderText}</p>
                            )}
                          </div>
                          {item.flag && (
                            <div className="recent-flag">
                              <img
                                src={item.flag}
                                alt={item.country ?? 'country flag'}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="rfq-loading">No recently viewed products yet.</p>
            )}
          </motion.section>
            </>
          )}

          <AitPaymentRequiredCards />
        </motion.div>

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

      {/* The PayX modal supersedes the KYB one — the two must never be on screen
          together, or the KYB card shows through behind the PayX dialog and
          reads as a gray halo around it. */}
      {showKycCompleteModal && !showPayxCreatedModal && (
        <KycCompleteModal close={handleKycCompleteClose} />
      )}

      <PayxAccountCreatedModal
        open={showPayxCreatedModal}
        onClose={() => setShowPayxCreatedModal(false)}
        androidUrl={PLAY_STORE_URL}
        iosUrl={APP_STORE_URL}
      />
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

     
  );
};

function BuyerLaunchpad() {
  const actions = [
    {
      icon: <Search size={20} />,
      emoji: '🔍',
      title: 'Search Products',
      description: 'Browse products from suppliers worldwide and discover new sourcing opportunities.',
      cta: 'Browse Products',
      href: '/search-page',
    },
    {
      icon: <FilePlus size={20} />,
      emoji: '📝',
      title: 'Create RFQ',
      description: 'Receive quotations from multiple suppliers by submitting your sourcing requirements.',
      cta: 'Create RFQ',
      href: '/app/new-rfq',
    },
    {
      icon: <Factory size={20} />,
      emoji: '🏭',
      title: 'Explore Verified Suppliers',
      description: 'Connect with trusted and verified suppliers across the World TradeX network.',
      cta: 'Explore Suppliers',
      href: '/verified-supplier',
    },
  ];

  return (
    <div className="buyer-launchpad">
      <div className="buyer-launchpad__hero">
        <div className="buyer-launchpad__grid" aria-hidden />
        <div className="buyer-launchpad__content">
          <span className="buyer-launchpad__badge">
            <TrendingUp size={13} /> Get Started
          </span>
          <h2 className="buyer-launchpad__title">
            Kick off your sourcing journey on World TradeX
          </h2>
          <p className="buyer-launchpad__desc">
            Discover verified suppliers, request quotations, and manage every order from one
            workspace. Your trade analytics will populate here as you take your first actions below.
          </p>
        </div>
      </div>

      <div className="buyer-launchpad__cards">
        {actions.map((action) => (
          <a key={action.href} href={action.href} className="buyer-action-card">
            <div className="buyer-action-card__icon">{action.icon}</div>
            <h3 className="buyer-action-card__title">
              <span aria-hidden>{action.emoji}</span> {action.title}
            </h3>
            <p className="buyer-action-card__desc">{action.description}</p>
            <span className="buyer-action-card__cta">
              {action.cta} <ArrowRight size={14} className="buyer-action-card__arrow" />
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}

export default Dashboard;
