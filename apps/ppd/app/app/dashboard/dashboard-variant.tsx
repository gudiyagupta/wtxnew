'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery } from '@apollo/client';
import { motion, useInView } from 'framer-motion';
import {
  GET_DASHBOARD_STATS,
  GET_ORDER_HISTORY,
  GET_USER_DATA,
} from '../../../../ppd/graphql/queries';
import { ACKNOWLEDGE_PAYX_POPUP } from 'apps/ppd/graphql/mutation/shufti-pro';
import { useSocketHook } from 'apps/ppd/utils/useSocketHook';
import { trackMixpanelEvent } from 'apps/ppd/utils/mixPanel';
import {
  DashboardDateFilter,
  DashboardDateFilterCustomRange,
  DashboardDateFilterIsoRange,
  DashboardDateFilterPreset,
  getDashboardDatePresetRange,
  getDashboardDateInterval,
  PayxAccountCreatedModal,
} from '@wtx/shared/ui';
import {
  PPD_DASHBOARD_VIEW,
  PPD_ORDER_HISTORY_VIEW_ORDER_DETAIL,
} from 'apps/ppd/constants/mix_panel_constant';
import AddressModal from 'apps/ppd/components/modal/addressModal';
import { getKycStatus } from 'apps/ppd/utils';
import DoughnutChart from 'libs/shared/ui/src/lib/chart/chart';
import BarChart from 'libs/shared/ui/src/lib/bar-chart/chart';
import moment from 'moment';
import Cookies from 'js-cookie';
import AlertWarningModal from 'apps/ppd/components/modal/AlertWarningModal';
import KycCompleteModal from 'apps/ppd/components/modal/KycCompleteModal';
import { Sparkles, FileText, Factory, ClipboardList, ArrowRight } from 'lucide-react';
import './dashboard-variant.css';
import { APP_STORE_URL, PLAY_STORE_URL } from '@wtx/helper/app-store';

// Order Received date filter — ALL_TIME, WEEK, MONTH, LAST_6_MONTHS, CUSTOM.
const DASHBOARD_DATE_PRESETS: DashboardDateFilterPreset[] = [
  'all',
  'week',
  'month',
  'last6months',
  'custom',
];

// ─── Animation variants (mirrors buyer dashboard) ─────────────────────────────

// Premium easing — fast start, controlled middle, gentle landing on the final 20%
const EASE_SETTLE = [0.22, 1, 0.36, 1] as const;      // custom ease-out with slow tail
const EASE_SOFT   = [0.25, 0.46, 0.45, 0.94] as const; // subtle ease-out for secondary items

// Stage 1: shell entry
const shellVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.38, ease: EASE_SETTLE } },
};

// Stage 2: chart card cascade — arrives after shell settles, larger inter-group gap
const chartContainerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.09, delayChildren: 0.32 } },
};

const chartCardVariants = {
  hidden: { opacity: 0, y: 14, scale: 0.97 },
  visible: {
    opacity: 1, y: 0, scale: 1,
    transition: { duration: 0.52, ease: EASE_SETTLE },
  },
};

// Stage 3: KPI stat card cascade — follows the chart cascade for staged depth
const kpiContainerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.09, delayChildren: 0.52 } },
};

const kpiCardVariants = {
  hidden: { opacity: 0, y: 14, scale: 0.97 },
  visible: {
    opacity: 1, y: 0, scale: 1,
    transition: { duration: 0.52, ease: EASE_SETTLE }, // longer duration, gentle tail
  },
};

// Recent orders stagger — independent timing from section header for depth
const ordersContainerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07, delayChildren: 0.08 } },
};

const orderCardVariants = {
  hidden: { opacity: 0, y: 10, scale: 0.98 },
  visible: {
    opacity: 1, y: 0, scale: 1,
    transition: { duration: 0.44, ease: EASE_SOFT }, // smooth deceleration, no abrupt stop
  },
};

// Section fade-up (recent orders header + stock) — slow settle on final 20%
const sectionVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE_SETTLE } },
};

// ─── Stage 3: KPI count-up hook ───────────────────────────────────────────────
function useCountUp(target: number, duration = 1100, active = true) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!active || target === 0) { setValue(target); return; }
    let start: number | null = null;
    let rafId: number;
    const step = (timestamp: number) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      setValue(Math.round(eased * target));
      if (progress < 1) rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration, active]);
  return value;
}

// ─── Animated stat card (Stage 2 + 3) ────────────────────────────────────────
interface StatCardProps {
  label: string;
  rawValue: number;
  prefix?: string;
  suffix?: string;
  formatFn?: (n: number) => string;
  onClick?: () => void;
}

const AnimatedStatCard = ({ label, rawValue, prefix = '', suffix = '', formatFn, onClick }: StatCardProps) => {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const count = useCountUp(rawValue, 1100, inView);
  const displayed = formatFn ? formatFn(count) : count.toString();
  return (
    <motion.article
      className={`ppd-stat-card${onClick ? ' cursor-pointer' : ''}`}
      variants={kpiCardVariants}
      ref={ref}
      onClick={onClick}
    >
      <div className="ppd-stat-card__head">
        <p className="ppd-stat-card__label">{label}</p>
      </div>
      <p className="ppd-stat-card__value">{prefix}{displayed}{suffix}</p>
    </motion.article>
  );
};

// ─── Main component ───────────────────────────────────────────────────────────
const Dashboard = () => {
  const router = useRouter();
  const [userId, setUserId] = useState('');
  const [showOnboardingAlert, setShowOnboardingAlert] = useState(false);
  const [showAddressPopUp, setShowAddressPopup] = useState(false);
  const [orderReceivedPreset, setOrderReceivedPreset] =
    useState<DashboardDateFilterPreset>('all');
  const [orderReceivedCustomRange, setOrderReceivedCustomRange] =
    useState<DashboardDateFilterCustomRange>({ startDate: null, endDate: null });
  const [orderReceivedRange, setOrderReceivedRange] =
    useState<DashboardDateFilterIsoRange>(() => getDashboardDatePresetRange('all'));
  // Once the user changes the date filter we never fall back to the onboarding
  // view — a legitimately empty filtered range must not be misread as a new
  // account (mirrors the Flutter PPD `hasFilterBeenChanged` guard).
  const [hasFilterBeenChanged, setHasFilterBeenChanged] = useState(false);
  // First-KYB-approval walkthrough: success modal -> PayX app-install modal.
  const [showKycCompleteModal, setShowKycCompleteModal] = useState(false);
  const [showPayxCreatedModal, setShowPayxCreatedModal] = useState(false);
  // The mutation is idempotent server-side; this only avoids firing it twice
  // within a single mount.
  const payxAckSent = useRef(false);

  const validateAuth = () => Cookies.get('accessToken');

  useEffect(() => {
    const userid = Cookies.get('userId') || '';
    setUserId(userid);
  }, []);

  // api to get dashboard stats
  // startDate / endDate are only meaningful for the Custom range — every other
  // preset (ALL_TIME / WEEK / MONTH / LAST_6_MONTHS) is resolved server-side
  // from `interval`, so the dates are left out of the payload for those.
  const { data: dashboardStatsData, loading: dashboardLoader } = useQuery(GET_DASHBOARD_STATS, {
    variables: {
      ...(orderReceivedPreset === 'custom'
        ? {
            startDate: orderReceivedRange.startDate,
            endDate: orderReceivedRange.endDate,
          }
        : {}),
      interval: getDashboardDateInterval(orderReceivedPreset),
    },
  });
  const { data: userData } = useQuery(GET_USER_DATA, {
    variables: { getUserId: userId },
    skip: !userId,
  });
  const [acknowledgePayxPopup] = useMutation(ACKNOWLEDGE_PAYX_POPUP);
  const { data, loading } = useQuery(GET_ORDER_HISTORY, {
    variables: { filter: {}, sort: 'NEW_TO_OLD' },
    errorPolicy: 'all',
  });

  function truncateText(text: string, wordCount: number) {
    const words = text?.split(' ');
    if (words?.length > wordCount) return words?.slice(0, wordCount)?.join(' ') + '...';
    return text;
  }

  const orderData = data?.getOrderHistory?.data;
  const PpdUserDetail = userData?.getUser?.data;

  const handleAlert = () => { setShowOnboardingAlert(false); window.location.href = '/app/profile'; };
  const handleClose = () => setShowOnboardingAlert(false);

  const handleOrderReceivedFilterChange = (
    preset: DashboardDateFilterPreset,
    range: DashboardDateFilterIsoRange,
    customRange?: DashboardDateFilterCustomRange
  ) => {
    setOrderReceivedPreset(preset);
    setOrderReceivedRange(range);
    setOrderReceivedCustomRange(customRange || { startDate: null, endDate: null });
    setHasFilterBeenChanged(true);
  };

  useEffect(() => {
    if (!PpdUserDetail) return;
    if (!PpdUserDetail?.onboardedStatus) {
      setShowOnboardingAlert(true);
      setShowAddressPopup(false);
      return;
    }
    if (PpdUserDetail && getKycStatus(PpdUserDetail?.kyc) && PpdUserDetail?.onboardedStatus) {
      setShowOnboardingAlert(false);
      setShowAddressPopup(true);
    }
  }, [PpdUserDetail]);

  useEffect(() => {
    if (!PpdUserDetail) return;
    // First-ever KYB approval that the user has not been walked through yet.
    // Both flags live server-side, so this runs once per user — not once per
    // device — and survives logout/login. kyc.status can cycle back to accepted
    // after a decline, so it can't be used to detect "first time".
    if (PpdUserDetail?.kycFirstApprovedAt && !PpdUserDetail?.payxPopupShownAt) {
      setShowKycCompleteModal(true);
    }
  }, [PpdUserDetail]);

  // KYB success modal hands over to the PayX app-install modal, and the ack is
  // sent as soon as that modal is on screen.
  const handleKycCompleteClose = () => {
    setShowKycCompleteModal(false);
    setShowPayxCreatedModal(true);

    if (payxAckSent.current) return;
    payxAckSent.current = true;
    acknowledgePayxPopup().catch((error) => {
      console.error('[acknowledgePayxPopup] ppd', error);
    });
  };

  useSocketHook();

  useEffect(() => { if (!validateAuth()) router.push('/login'); }, []);
  useEffect(() => { trackMixpanelEvent(PPD_DASHBOARD_VIEW); }, []);

  const dashboardData = useMemo(() => {
    const rawData = dashboardStatsData?.getDashboardData?.data;
    return Array.isArray(rawData) ? rawData?.[0] : rawData;
  }, [dashboardStatsData]);

  const monthlyOrders = useMemo(() => {
    const counts = Array(12).fill(0);
    if (!orderData?.length) return counts;
    orderData.forEach((order: any) => {
      if (!order?.createdAt) return;
      const date = moment(order.createdAt);
      if (!date.isValid()) return;
      counts[date.month()] += 1;
    });
    return counts;
  }, [orderData]);

  const statusChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    orderData?.forEach((order: any) => {
      const status = order?.orderStatus || 'UNKNOWN';
      counts[status] = (counts[status] || 0) + 1;
    });
    return { labels: Object.keys(counts), dataSet: Object.values(counts) };
  }, [orderData]);

  const totalOrdersCount = orderData?.length || 0;
  const rfqRequestCount = dashboardData?.rfqRequest || 0;
  const poReceivedCount = dashboardData?.poReceived || 0;
  const totalEarningsValue = dashboardData?.totalEarnings || 0;

  const displayName =
    PpdUserDetail?.fullName?.split(' ')?.[0] || PpdUserDetail?.fullName || 'User';

  const formatStatusLabel = (status?: string) => {
    const n = status?.toUpperCase?.();
    switch (n) {
      case 'READY_FOR_PICKUP': return 'Ready for Pickup (PPD)';
      case 'PROCESSING': return 'Processing';
      case 'IN_TRANSIT': return 'In Transit (PPD)';
      case 'PROCESS': return 'Process';
      case 'DELIVERED': return 'Delivered (PPD)';
      case 'OPEN': return 'Active';
      default: return status || 'Status pending';
    }
  };

  const normalizedRecentOrders = useMemo(() => {
    if (dashboardData?.recentOrders?.length) {
      return dashboardData.recentOrders.map((order: any, index: number) => ({
        key: order?.rfqId || index,
        poId: order?.orderNumber || order?.rfqId || '—',
        title: order?.description || order?.title || 'Recent order request',
        statusLabel: order?.rfqType ? formatStatusLabel(order?.rfqType) : 'Active',
        buyerLabel: order?.buyerName || 'Buyer pending',
        locationLabel: order?.buyerCountry || 'Country pending',
        amountLabel: typeof order?.total === 'number' ? `$${Number(order.total).toFixed(2)}` : 'Amount pending',
        link: order?.orderNumber ? `/app/active-order/${order?.orderNumber}?PoType=Ppd` : undefined,
      }));
    }
    if (orderData?.length) {
      return orderData.slice(0, 5).map((order: any, index: number) => {
        const createdDate = order?.createdAt
          ? moment(order?.createdAt).format('MM/DD/YYYY, HH:mm')
          : 'Date pending';
        return {
          key: order?.id || index,
          poId: order?.id || '—',
          title: truncateText(order?.item?.name, 8) || 'Order',
          statusLabel: formatStatusLabel(order?.orderStatus),
          buyerLabel: order?.buyer?.fullName || 'Buyer pending',
          locationLabel:
            order?.deliveryAddress?.country || order?.deliveryAddress?.state ||
            order?.deliveryAddress?.city || order?.buyer?.country || undefined,
          amountLabel: order?.total ? `$${order.total}` : 'Amount pending',
          metaLabel: createdDate,
          link: order?.id ? `/app/active-order/${order?.id}` : undefined,
        };
      });
    }
    return [];
  }, [dashboardData?.recentOrders, orderData]);

  const isLoading = dashboardLoader || loading;

  // Match the Flutter PPD app exactly: the Get Started onboarding shows only when
  // the account has no real activity yet, checked against FIVE signals OR'd
  // together — orders-by-month (derived from orderData, same source as
  // totalOrders), orders-by-status, recent-orders, totalOrders and totalEarnings.
  // rfqRequest/poReceived are deliberately NOT part of this decision (those are
  // GoX signals) — a new PPD account can carry a non-zero rfqRequest and must
  // still see onboarding. The switch is independent of KYC/onboarding status
  // (KYC is handled separately by the onboarding alert modal). Once the filter
  // has been changed we keep the dashboard so an empty filtered range is never
  // misread as a new account.
  const hasData =
    totalOrdersCount > 0 ||
    statusChartData.labels.length > 0 ||
    normalizedRecentOrders.length > 0 ||
    totalEarningsValue > 0;
  const showDashboard = hasData || hasFilterBeenChanged;
  // Gate on load finishing so onboarding never flashes before data arrives.
  const isPpdEmpty = !isLoading && !showDashboard;

  // ── Main render ────────────────────────────────────────────────────────────
  return (
    <>
      <div className="ppd-dashboard">
        {/* Stage 1: shell entry */}
        <motion.section
          className="ppd-dashboard__inner"
          variants={shellVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.h1
            className="ppd-dashboard__title"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, ease: EASE_SETTLE, delay: 0.06 }}
          >
            Welcome, {displayName}
          </motion.h1>

          {/* THEIRS: empty-state launchpad gating */}
          {isPpdEmpty && <PpdLaunchpad />}

          {!isPpdEmpty && (
            <>
          {/* Stage 2 + 4: chart cards cascade */}
          <motion.div
            className="ppd-dashboard__chart-grid"
            variants={chartContainerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.div className="ppd-chart-card" variants={chartCardVariants}>
              <div className="ppd-chart-card__header">
                <p className="ppd-chart-card__title">Total Orders by Months</p>
                <DashboardDateFilter
                  value={orderReceivedPreset}
                  customRange={orderReceivedCustomRange}
                  presets={DASHBOARD_DATE_PRESETS}
                  onChange={handleOrderReceivedFilterChange}
                />
              </div>
              <div className="ppd-chart-card__body ppd-chart-card__body--bar">
                {isLoading ? (
                  <div className="ppd-skeleton-block" style={{ width: '100%', height: 220 }} />
                ) : (
                  <BarChart data={monthlyOrders} />
                )}
              </div>
            </motion.div>

            <motion.div className="ppd-chart-card" variants={chartCardVariants}>
              <div className="ppd-chart-card__header">
                <p className="ppd-chart-card__title">Total Orders by Status</p>
              </div>
              <div className="ppd-chart-card__body ppd-chart-card__body--center">
                {isLoading ? (
                  <div className="ppd-skeleton-block" style={{ width: 180, height: 180, borderRadius: '50%' }} />
                ) : statusChartData.labels.length ? (
                  <DoughnutChart
                    data={statusChartData}
                    total={statusChartData?.dataSet?.length}
                  />
                ) : (
                  <div className="ppd-chart-card__empty">No orders available</div>
                )}
              </div>
            </motion.div>
          </motion.div>

          {/* Stage 2 + 3: KPI stat cards with count-up */}
          <motion.div
            className="ppd-dashboard__stat-grid"
            variants={kpiContainerVariants}
            initial="hidden"
            animate="visible"
          >
            {isLoading ? (
              <>
                {[0, 1, 2].map((i) => (
                  <motion.article className="ppd-stat-card" variants={kpiCardVariants} key={i}>
                    <div className="ppd-stat-card__head">
                      <div className="ppd-skeleton-line" style={{ width: '60%', height: 14 }} />
                    </div>
                    <div className="ppd-skeleton-line" style={{ width: '40%', height: 32, marginTop: 8 }} />
                  </motion.article>
                ))}
              </>
            ) : (
              <>
                <AnimatedStatCard
                  label="RFQ Requests"
                  rawValue={rfqRequestCount}
                  onClick={() => {
                    window.location.href = '/app/rfq';
                    window.localStorage.setItem('rfqTabIndex', '0');
                  }}
                />
                <AnimatedStatCard
                  label="PO Received"
                  rawValue={poReceivedCount}
                  onClick={() => {
                    window.location.href = '/app/rfq';
                    window.localStorage.setItem('rfqTabIndex', '2');
                  }}
                />
                <AnimatedStatCard
                  label="Earnings"
                  rawValue={Number(totalEarningsValue) || 0}
                  prefix="$"
                  formatFn={(n) => n.toFixed(2)}
                />
              </>
            )}
          </motion.div>

          {/* Recent orders with stagger */}
          <motion.div
            className="ppd-recent-orders"
            variants={sectionVariants}
            initial="hidden"
            animate="visible"
          >
            <header className="ppd-recent-orders__header">
              <h3>Recent Orders</h3>
            </header>
            <motion.div
              className="ppd-recent-orders__list"
              variants={ordersContainerVariants}
              initial="hidden"
              animate="visible"
            >
              {isLoading ? (
                <>
                  {[0, 1, 2].map((i) => (
                    <motion.article className="ppd-recent-order-card" key={i} variants={orderCardVariants}>
                      <div className="ppd-recent-order-card__header">
                        <div style={{ flex: 1 }}>
                          <div className="ppd-skeleton-line" style={{ width: '30%', height: 12, marginBottom: 8 }} />
                          <div className="ppd-skeleton-line" style={{ width: '60%', height: 18 }} />
                        </div>
                      </div>
                      <div className="ppd-recent-order-card__separator" />
                      <div className="ppd-recent-order-card__footer">
                        <div className="ppd-recent-order-card__tags">
                          <div className="ppd-skeleton-line" style={{ width: 80, height: 28, borderRadius: 5 }} />
                          <div className="ppd-skeleton-line" style={{ width: 80, height: 28, borderRadius: 5 }} />
                          <div className="ppd-skeleton-line" style={{ width: 80, height: 28, borderRadius: 5 }} />
                        </div>
                      </div>
                    </motion.article>
                  ))}
                </>
              ) : normalizedRecentOrders?.length > 0 ? (
                normalizedRecentOrders.map((order: any, index: number) => (
                  <motion.article
                    className="ppd-recent-order-card"
                    key={order?.key || index}
                    variants={orderCardVariants}
                  >
                    <div className="ppd-recent-order-card__header">
                      <div>
                        <p className="ppd-recent-order-card__id">
                          PO ID:{' '}
                          {order?.link ? (
                            <button
                              type="button"
                              className="ppd-link-button"
                              onClick={() => {
                                window.location.href = order?.link;
                                if (order?.key) {
                                  trackMixpanelEvent(
                                    PPD_ORDER_HISTORY_VIEW_ORDER_DETAIL,
                                    { orderId: order?.key }
                                  );
                                }
                              }}
                            >
                              {order?.poId}
                            </button>
                          ) : (
                            <span>{order?.poId}</span>
                          )}
                        </p>
                        <p className="ppd-recent-order-card__title">{order?.title}</p>
                      </div>
                    </div>

                    <div className="ppd-recent-order-card__separator" />

                    <div className="ppd-recent-order-card__footer">
                      <div className="ppd-recent-order-card__tags">
                        <span className="ppd-recent-order-card__chip ppd-recent-order-card__chip--active">
                          {order?.statusLabel}
                        </span>
                        <span className="ppd-recent-order-card__chip">
                          {order?.buyerLabel}
                        </span>
                        <span className="ppd-recent-order-card__chip">
                          {order?.locationLabel || 'Country pending'}
                        </span>
                        {order?.amountLabel ? (
                          <span className="ppd-recent-order-card__chip">
                            {order?.amountLabel}
                          </span>
                        ) : null}
                      </div>
                      {order?.metaLabel ? (
                        <div className="ppd-recent-order-card__footer-actions">
                          <span className="ppd-recent-order-card__accepted">
                            {order?.metaLabel}
                          </span>
                        </div>
                      ) : null}
                    </div>
                  </motion.article>
                ))
              ) : (
                <div className="ppd-recent-orders__empty">
                  <h4>No orders available yet</h4>
                  <p>New orders will display here once available.</p>
                </div>
              )}
            </motion.div>
          </motion.div>
            </>
          )}
        </motion.section>

        {showAddressPopUp && (
          <AddressModal
            title={true}
            onClose={() => setShowAddressPopup(false)}
            buyerData={PpdUserDetail}
          />
        )}
        {showOnboardingAlert && (
          <AlertWarningModal
            textLine1="Please complete your onboarding."
            textLine2="To complete onboarding, please click yes."
            handleAlert={handleAlert}
            handleClose={handleClose}
          />
        )}

        {/* The PayX modal supersedes the KYB one — the two must never be on
            screen together, or the KYB card shows through behind the PayX
            dialog and reads as a gray halo around it. */}
        {showKycCompleteModal && !showPayxCreatedModal && (
          <KycCompleteModal onClose={handleKycCompleteClose} />
        )}

        <PayxAccountCreatedModal
          open={showPayxCreatedModal}
          onClose={() => setShowPayxCreatedModal(false)}
          androidUrl={PLAY_STORE_URL}
          iosUrl={APP_STORE_URL}
        />
      </div>
    </>
  );
};

function PpdLaunchpad() {
  const actions = [
    {
      icon: <FileText size={22} />,
      title: 'Reply to RFQs',
      description: 'Review sourcing requests from buyers and submit competitive manufacturing quotations.',
      cta: 'View RFQs',
      href: '/app/new-rfq',
    },
    {
      icon: <Factory size={22} />,
      title: 'Create Your PPD Services',
      description: 'List your manufacturing capabilities, processing services, production capacities, and certifications.',
      cta: 'Create Service',
      href: '/app/services/create',
    },
    {
      icon: <ClipboardList size={22} />,
      title: 'Manage Orders',
      description: 'Track production progress, manage active projects, and oversee completed orders.',
      cta: 'View Orders',
      href: '/app/active-order',
    },
  ];

  return (
    <div className="ppd-launchpad">
      <div className="ppd-launchpad__hero">
        <div className="ppd-launchpad__grid" aria-hidden />
        <div className="ppd-launchpad__content">
          <span className="ppd-launchpad__badge">
            <Sparkles size={12} /> Get Started
          </span>
          <h2 className="ppd-launchpad__title">
            Grow your manufacturing business on{' '}
            <span className="ppd-launchpad__gradient">World TradeX</span>
          </h2>
          <p className="ppd-launchpad__desc">
            Showcase your manufacturing capabilities, respond to buyer RFQs, and manage
            production orders from one centralized platform. Your business insights and
            opportunities will appear here as you start receiving projects.
          </p>
        </div>
      </div>

      <div className="ppd-launchpad__cards">
        {actions.map((action) => (
          <a key={action.href} href={action.href} className="ppd-action-card">
            <div className="ppd-action-card__icon">{action.icon}</div>
            <h3 className="ppd-action-card__title">{action.title}</h3>
            <p className="ppd-action-card__desc">{action.description}</p>
            <span className="ppd-action-card__cta">
              {action.cta} <ArrowRight size={14} className="ppd-action-card__arrow" />
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}

export default Dashboard;
