/* eslint-disable*/
'use client';
import { useQuery, useMutation } from '@apollo/client';
import { MouseEvent, useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { formatUnit } from '@wtx/helper';
import { PackagePlus, Store, FileBarChart, ArrowRight, Sparkles } from 'lucide-react';
import {
  DashboardDateFilter,
  DashboardDateFilterCustomRange,
  DashboardDateFilterIsoRange,
  DashboardDateFilterPreset,
  getDashboardDatePresetRange,
  getDashboardDateInterval,
  PayxAccountCreatedModal,
} from '@wtx/shared/ui';
import DoughnutChart from 'libs/shared/ui/src/lib/chart/chart';
import BarChart from 'libs/shared/ui/src/lib/bar-chart/chart';

import { GET_SELLER_DASHBOARD } from '../../../graphql/queries/review';
import { getKycStatus } from 'apps/seller/utils/functions';
import { GET_USER_DETAILS } from 'apps/seller/graphql/queries/profile';
import Cookies from 'js-cookie';
import { UPDATE_STOCK } from 'apps/seller/graphql/mutation';
import { ACKNOWLEDGE_PAYX_POPUP } from 'apps/seller/graphql/mutation/payx';
import AlertWarningModal from 'apps/seller/components/modal/AlertWarningModal';
import KycCompleteModal from 'apps/seller/components/modal/KycCompleteModal';
import AddressModal from 'apps/seller/components/integrityTracker/addressModal';
import UpdateStockModal from 'apps/seller/components/modal/UpdateStockModal';
import CustomPaginatedItems from 'apps/seller/components/pagination/customPagination';
import toast from 'react-hot-toast';
import './dashboard-control.css';
import messageIcon from "../../../assets/messageIcon_lee.png"
import orderIcon from "../../../assets/orderIcon_lee.png"
import FormattedStatusText from 'apps/seller/components/common/FormattedStatusText';
import { APP_STORE_URL, PLAY_STORE_URL } from '@wtx/helper/app-store';

// Total Orders date filter — values accepted by DashboardIntervalEnum on
// GetDashboardDataBySellerId (ALL_TIME, WEEK, MONTH, LAST_6_MONTHS, CUSTOM).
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

// Stage 1 shell entry (sidebar/bg/header handled via CSS @keyframes in index.css)
const shellVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.38, ease: EASE_SETTLE },
  },
};

// Stage 3 KPI cascade — follows the chart cascade for staged depth
const kpiContainerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.09, delayChildren: 0.52 },
  },
};

const kpiCardVariants = {
  hidden: { opacity: 0, y: 14, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.52, ease: EASE_SETTLE }, // longer duration, gentle tail
  },
};

// Sections fade-up — slow settle on final 20%
const sectionVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: EASE_SETTLE },
  },
};

// Stage 2 for chart cards — arrives after shell settles, larger inter-group gap
const chartContainerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.09, delayChildren: 0.32 },
  },
};

const chartCardVariants = {
  hidden: { opacity: 0, y: 14, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.52, ease: EASE_SETTLE },
  },
};

// Recent orders stagger — independent timing from section header for depth
const ordersContainerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.07, delayChildren: 0.08 },
  },
};

const orderCardVariants = {
  hidden: { opacity: 0, y: 10, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.44, ease: EASE_SOFT }, // smooth deceleration, no abrupt stop
  },
};

// ─── Stage 3: KPI number count-up ─────────────────────────────────────────────
function useCountUp(target: number, duration = 1100, active = true) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!active || target === 0) {
      setValue(target);
      return;
    }
    let start: number | null = null;
    let rafId: number;
    const step = (timestamp: number) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      // decelerate: easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration, active]);
  return value;
}

// ─── Animated stat card ────────────────────────────────────────────────────────
interface StatCardProps {
  label: string;
  rawValue: number;
  prefix?: string;
  suffix?: string;
  formatFn?: (n: number) => string;
}

const AnimatedStatCard = ({ label, rawValue, prefix = '', suffix = '', formatFn }: StatCardProps) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const count = useCountUp(rawValue, 1100, inView);
  const displayed = formatFn ? formatFn(count) : count.toString();
  return (
    <motion.article className="stat-card" variants={kpiCardVariants} ref={ref}>
      <div className="stat-card__head">
        <p className="stat-card__label">{label}</p>
      </div>
      <p className="stat-card__value">
        {prefix}{displayed}{suffix}
      </p>
    </motion.article>
  );
};

// ─── Main component ────────────────────────────────────────────────────────────
const DashboardControl = () => {
  const [currentSeller, setCurrentSeller] = useState<any>();
  const [ssoProfileOpen, setSSoProfileOpen] = useState(false);
  const [showOnboardingAlert, SetShowOnboardingAlert] = useState<boolean>(false);
  // KYB gate uses AddressModal (same modal as /app/tracker-manager and the other
  // gated pages); AlertWarningModal is only for the onboarding-incomplete case.
  const [showKybModal, setShowKybModal] = useState<boolean>(false);
  // First-KYB-approval walkthrough: success modal -> PayX app-install modal.
  const [showKycCompleteModal, setShowKycCompleteModal] = useState(false);
  const [showPayxCreatedModal, setShowPayxCreatedModal] = useState(false);
  const [alertText, setAlertText] = useState<{ title: string; line1: string; line2?: string; ctaLabel?: string }>({
    title: 'Complete Onboarding',
    line1: 'Please complete your onboarding to continue.',
    line2: '',
    ctaLabel: 'Start',
  });

  const [showUpdateStockModal, setShowUpdateStockModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [newStockQuantity, setNewStockQuantity] = useState(0);
  const [isUpdatingStock, setIsUpdatingStock] = useState(false);
  const [dashboardDatePreset, setDashboardDatePreset] =
    useState<DashboardDateFilterPreset>('all');
  const [dashboardCustomRange, setDashboardCustomRange] =
    useState<DashboardDateFilterCustomRange>({
      startDate: null,
      endDate: null,
    });
  const [dashboardDateRange, setDashboardDateRange] =
    useState<DashboardDateFilterIsoRange>(() =>
      getDashboardDatePresetRange('all')
    );

  const [currentStockPage, setCurrentStockPage] = useState(1);
  const [stockItemsPerPage] = useState(5);

  const handleStockPageChange = (page: number) => {
    setCurrentStockPage(page);
  };

  const handleDashboardDateChange = (
    preset: DashboardDateFilterPreset,
    range: DashboardDateFilterIsoRange,
    customRange?: DashboardDateFilterCustomRange
  ) => {
    setDashboardDatePreset(preset);
    setDashboardDateRange(range);
    setDashboardCustomRange(
      customRange || { startDate: null, endDate: null }
    );
    setCurrentStockPage(1);
  };

  useEffect(() => {
    const getToken = Cookies.get('userId');
    if (getToken) setCurrentSeller(getToken);
  }, []);

  // startDate / endDate are only meaningful for the Custom range — every other
  // preset (ALL_TIME / WEEK / MONTH / LAST_6_MONTHS) is resolved server-side
  // from `interval`, so the dates are left out of the payload for those.
  const { loading, data: DashboardData, refetch: refetchDashboard } = useQuery(GET_SELLER_DASHBOARD, {
    variables: {
      sellerId: currentSeller,
      ...(dashboardDatePreset === 'custom'
        ? {
            startDate: dashboardDateRange.startDate,
            endDate: dashboardDateRange.endDate,
          }
        : {}),
      interval: getDashboardDateInterval(dashboardDatePreset),
    },
    skip: !currentSeller,
  });
  const { data: sellerData } = useQuery(GET_USER_DETAILS, {
    variables: { sellerId: currentSeller },
    skip: !currentSeller,
  });

  const [updateStockMutation] = useMutation(UPDATE_STOCK);
  const [acknowledgePayxPopup] = useMutation(ACKNOWLEDGE_PAYX_POPUP);
  // The mutation is idempotent server-side; this only avoids firing it twice
  // within a single mount.
  const payxAckSent = useRef(false);
  // Per-section skeletons: also treat the pre-cookie tick (query skipped) as loading
  const isDashboardLoading = loading || !currentSeller;
  const SellerDetail = sellerData?.getSellerDetailsById?.data;
  const DashboardDetail: any = DashboardData?.getDashboardDataBySellerId?.data?.[0];
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  const ordersPerYearAndMonth = DashboardDetail?.ordersPerYearAndMonth || {};
  const LineData = months.reduce((accumulator: Record<string, number>, month) => {
    accumulator[month] = Object.values(ordersPerYearAndMonth).reduce(
      (total: number, yearData: any) => total + Number(yearData?.[month] || 0),
      0
    );
    return accumulator;
  }, {});
  const PieChartData = DashboardDetail?.orderByStatus;
  const dataArray = LineData && Object?.entries(LineData);

  const stockAlerts = DashboardDetail?.stockAlerts || [];
  const totalStockPages = Math.ceil(stockAlerts.length / stockItemsPerPage);
  const startIndex = (currentStockPage - 1) * stockItemsPerPage;
  const endIndex = startIndex + stockItemsPerPage;
  const currentStockAlerts = stockAlerts.slice(startIndex, endIndex);

  dataArray?.sort((a: any, b: any) => months?.indexOf(a[0]) - months?.indexOf(b[0]));

  const handleCheckOnboarding = (type?: any) => {
    const isOnboardingComplete = SellerDetail && SellerDetail?.onboardedStatus;
    if (!isOnboardingComplete) {
      SetShowOnboardingAlert(true);
      setAlertText({
        title: 'Complete Onboarding',
        line1: type === 'product'
          ? 'Please complete your onboarding before creating a product.'
          : 'Please complete your onboarding to continue.',
        line2: 'Click Start to continue.',
        ctaLabel: 'Start',
      });
      return false;
    }
    const rawKycFlag = getKycStatus(SellerDetail?.kyc ?? null);
    const isKycDone = !rawKycFlag;
    if (!isKycDone) {
      setShowKybModal(true);
      return false;
    }
    return true;
  };

  useEffect(() => {
    if (!SellerDetail) return;
    handleCheckOnboarding();
  }, [SellerDetail]);

  useEffect(() => {
    if (!SellerDetail) return;
    // First-ever KYB approval that the user has not been walked through yet.
    // Both flags live server-side, so this runs once per user — not once per
    // device — and survives logout/login. kyc.status can cycle back to accepted
    // after a decline, so it can't be used to detect "first time".
    if (SellerDetail?.kycFirstApprovedAt && !SellerDetail?.payxPopupShownAt) {
      setShowKycCompleteModal(true);
    }
  }, [SellerDetail]);

  // KYB success modal hands over to the PayX app-install modal, and the ack is
  // sent as soon as that modal is on screen.
  const handleKycCompleteClose = () => {
    setShowKycCompleteModal(false);
    setShowPayxCreatedModal(true);

    if (payxAckSent.current) return;
    payxAckSent.current = true;
    acknowledgePayxPopup().catch((error) => {
      console.error('[acknowledgePayxPopup] seller', error);
    });
  };

  const valuesArray = dataArray?.map((entry: any) => entry[1]);

  // ordersPerYearAndMonth changes shape with the selected interval: All time /
  // Last 6 months arrive nested as { year: { January: n } }, while Month and
  // Week arrive flat as { '1-5': n }. The month reduce above only
  // understands the nested form, so read the flat buckets straight from the
  // response and let the chart label itself with those keys.
  const flatOrderBuckets = Object.entries(ordersPerYearAndMonth).filter(
    ([, bucketValue]) => bucketValue !== null && typeof bucketValue !== 'object'
  );
  const hasFlatOrderBuckets = flatOrderBuckets.length > 0;

  // A bounded window (Last 6 months / Custom) still comes back nested, but only
  // carries the months inside that window — plot exactly those buckets, oldest
  // first, instead of the fixed Jan–Dec axis All time keeps using. Sorting by
  // year then month keeps a window that straddles a year boundary in order.
  const nestedMonthBuckets = Object.entries(ordersPerYearAndMonth)
    .filter(([, yearData]) => yearData !== null && typeof yearData === 'object')
    .flatMap(([year, yearData]: [string, any]) =>
      Object.keys(yearData)
        .filter((month) => months.includes(month))
        .map((month) => ({
          year: Number(year),
          monthIndex: months.indexOf(month),
          label: month,
          value: Number(yearData[month]) || 0,
        }))
    )
    .sort((a, b) => a.year - b.year || a.monthIndex - b.monthIndex);
  const useNestedWindowBuckets =
    !hasFlatOrderBuckets &&
    dashboardDatePreset !== 'all' &&
    nestedMonthBuckets.length > 0;

  const barChartLabels = hasFlatOrderBuckets
    ? flatOrderBuckets.map(([bucketKey]) => bucketKey)
    : useNestedWindowBuckets
      ? nestedMonthBuckets.map((bucket) => bucket.label)
      : undefined;
  const barChartValues = hasFlatOrderBuckets
    ? flatOrderBuckets.map(([, bucketValue]) => Number(bucketValue) || 0)
    : useNestedWindowBuckets
      ? nestedMonthBuckets.map((bucket) => bucket.value)
      : valuesArray;

  const labels = PieChartData ? Object.keys(PieChartData) : [];
  const dataSet = PieChartData ? Object.values(PieChartData) : [];
  const PieDataResult: any = { dataSet, labels };

  const getAcceptedLabel = (createdAt?: string) => {
    if (!createdAt) return 'Accepted soon';
    const createdDate = new Date(createdAt);
    if (Number.isNaN(createdDate.getTime())) return 'Accepted soon';
    const diffMs = Date.now() - createdDate.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays <= 0) return 'Accepted today';
    if (diffDays === 1) return 'Accepted 1 day ago';
    return `Accepted ${diffDays} days ago`;
  };

  // Alert types arrive as raw enums (OUT_OF_STOCK); render them as words so the
  // cell reads like the other status chips ("Ready For Pickup").
  const getStockStatusLabel = (alertType: string) => {
    if (!alertType) return '';
    return alertType
      .toLowerCase()
      .split('_')
      .filter(Boolean)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const getStockStatusColor = (alertType: string) => {
    switch (alertType) {
      case 'IN_STOCK': return 'bg-light-success';
      case 'LOW_STOCK': return 'bg-light-warning';
      case 'OUT_OF_STOCK': return 'bg-light-danger';
      default: return 'bg-light-primary';
    }
  };

  const handleUpdateStock = (product: any) => {
    setSelectedProduct(product);
    setNewStockQuantity(0);
    setShowUpdateStockModal(true);
  };

  const handleStockUpdate = async () => {
    if (!selectedProduct || newStockQuantity <= 0) {
      toast.error('Please enter a valid stock quantity greater than 0');
      return;
    }
    setIsUpdatingStock(true);
    try {
      const result = await updateStockMutation({
        variables: { productId: selectedProduct.productId, stock: newStockQuantity },
      });
      if (result.data?.updateProductStock?.success) {
        toast.success(result.data.updateProductStock.message);
        try { await refetchDashboard(); } catch (e) { console.error(e); }
        setShowUpdateStockModal(false);
        setSelectedProduct(null);
        setNewStockQuantity(0);
      } else {
        toast.error(result.data?.updateProductStock?.message);
      }
    } catch (error: any) {
      toast.error('Error updating stock:', error.message);
    } finally {
      setIsUpdatingStock(false);
      setShowUpdateStockModal(false);
      setSelectedProduct(null);
      setNewStockQuantity(0);
    }
  };

  const handleCloseUpdateModal = () => {
    setShowUpdateStockModal(false);
    setSelectedProduct(null);
    setNewStockQuantity(0);
  };

  const sellerName = SellerDetail?.fullName || 'Seller';
  const heroName = sellerName.split(' ')[0] || 'Seller';
  const totalOrdersCount = DashboardDetail?.totalOrders ?? 0;
  const totalCustomersCount = DashboardDetail?.totalCustomers ?? 0;
  const totalEarningsValue = DashboardDetail?.totalEarnings ?? 0;
  const recentOrders = DashboardDetail?.recentOrders || [];

  const handleCreateProductClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    const isAllowed: boolean = handleCheckOnboarding('product');
    if (isAllowed) window.location.href = '/app/product';
  };

  // Match the Flutter seller app: the Get Started onboarding shows purely when the
  // account has no orders yet (totalOrders === 0), independent of KYC/onboarding
  // status (KYB is surfaced separately via handleCheckOnboarding + its modal).
  // Gated on the dashboard query having finished so onboarding never flashes during
  // load; a null/failed response defaults totalOrders to 0 (treated as a new user).
  const isNewUser = !isDashboardLoading && totalOrdersCount === 0;

  // ── Main render ────────────────────────────────────────────────────────────
  return (
    <motion.section
      className="seller-dashboard"
      variants={shellVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.h1
        className="seller-dashboard__title"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, ease: EASE_SETTLE, delay: 0.06 }}
      >
        Welcome, {heroName}
      </motion.h1>

      {isNewUser && <GrowSection />}

      {!isNewUser && (
        <>
      {/* Stage 2 + 4: Charts cascade */}
      <motion.div
        className="seller-dashboard__chart-grid"
        variants={chartContainerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div className="chart-card" variants={chartCardVariants}>
          <div className="chart-card__header">
            <p className="chart-card__title">Total Orders by Months</p>
            <DashboardDateFilter
              value={dashboardDatePreset}
              customRange={dashboardCustomRange}
              presets={DASHBOARD_DATE_PRESETS}
              onChange={handleDashboardDateChange}
            />
          </div>
          <div className="chart-card__body">
            {isDashboardLoading ? (
              <div className="seller-skeleton-block" style={{ width: '100%', height: 220 }} />
            ) : (
              <BarChart
                data={(barChartValues && barChartValues) || []}
                labels={barChartLabels}
                total={barChartValues?.length}
              />
            )}
          </div>
        </motion.div>
        <motion.div className="chart-card" variants={chartCardVariants}>
          <div className="chart-card__header">
            <p className="chart-card__title">Total Orders by Status</p>
          </div>
          <div className="chart-card__body chart-card__body--center">
            {isDashboardLoading ? (
              <div className="seller-skeleton-block" style={{ width: 180, height: 180, borderRadius: '50%' }} />
            ) : PieChartData ? (
              <DoughnutChart data={PieDataResult || []} total={PieDataResult?.dataSet?.length} />
            ) : (
              <div className="chart-card__empty">No Orders Available</div>
            )}
          </div>
        </motion.div>
      </motion.div>

      {/* Stage 2 + 3: KPI stat cards with number count-up */}
      <motion.div
        className="seller-dashboard__stat-grid"
        variants={kpiContainerVariants}
        initial="hidden"
        animate="visible"
      >
        {isDashboardLoading ? (
          <>
            {[0, 1, 2].map((i) => (
              <motion.article className="stat-card" variants={kpiCardVariants} key={i}>
                <div className="stat-card__head">
                  <div className="seller-skeleton-line" style={{ width: '60%', height: 14 }} />
                </div>
                <div className="seller-skeleton-line" style={{ width: '40%', height: 32, marginTop: 8 }} />
              </motion.article>
            ))}
          </>
        ) : (
          <>
            <AnimatedStatCard
              label="Total Earnings"
              rawValue={Number(totalEarningsValue) || 0}
              prefix="$"
              formatFn={(n) =>
                n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
              }
            />
            <AnimatedStatCard
              label="Total Orders"
              rawValue={totalOrdersCount}
            />
            <AnimatedStatCard
              label="Customer"
              rawValue={totalCustomersCount}
            />
          </>
        )}
      </motion.div>

      {/* Recent orders with stagger */}
      <motion.div
        variants={sectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.1 }}
      >
        <header className="recent-orders__header">
          <h3>Recent Orders</h3>
        </header>
        <motion.div
          className="recent-orders__list"
          variants={ordersContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.05 }}
        >
          {isDashboardLoading ? (
            <>
              {[0, 1, 2].map((i) => (
                <motion.article className="recent-order-card" key={i} variants={orderCardVariants}>
                  <div className="recent-order-card__header">
                    <div style={{ flex: 1 }}>
                      <div className="seller-skeleton-line" style={{ width: '30%', height: 12, marginBottom: 8 }} />
                      <div className="seller-skeleton-line" style={{ width: '60%', height: 18 }} />
                    </div>
                  </div>
                  <div className="recent-order-card__separator" />
                  <div className="recent-order-card__footer">
                    <div className="recent-order-card__tags">
                      <div className="seller-skeleton-line" style={{ width: 80, height: 28, borderRadius: 5 }} />
                      <div className="seller-skeleton-line" style={{ width: 80, height: 28, borderRadius: 5 }} />
                      <div className="seller-skeleton-line" style={{ width: 80, height: 28, borderRadius: 5 }} />
                    </div>
                  </div>
                </motion.article>
              ))}
            </>
          ) : recentOrders.length > 0 ? (
            recentOrders.map((order: any, index: number) => {
              const sellerLocation = SellerDetail?.address?.state || SellerDetail?.address?.country
                ? `${SellerDetail?.address?.state ? `${SellerDetail.address.state}, ` : ''}${SellerDetail?.address?.country ?? ''}`.trim().replace(/, $/, '')
                : SellerDetail?.country || 'Location pending';
              const orderDescription = String(order?.description || '').trim();
              const rawOrderId =
                order?.orderNumber || order?.poId || order?.sellerPo?.poId ||
                order?.ppdPo?.poId || order?.rfqId || '';
              const cleanOrderId = String(rawOrderId).replace(/^RFQ\s*ID\s*:\s*/i, '').trim();
              const acceptedLabel = getAcceptedLabel(order?.createdAt);
              const chips = [
                { label: `${order?.rfqType} RFQ` },
                { label: sellerLocation },
                { label: order?.orderStatus, isStatus: true },
                { label: order?.buyerCountry },
              ].filter((chip) => chip.label);
              const heroTitle = orderDescription || order?.buyerName || 'Required items request';
              return (
                <motion.article
                  className="recent-order-card"
                  key={order?.orderNumber ?? index}
                  variants={orderCardVariants}
                >
                  <div className="recent-order-card__header">
                    <div>
                      <p className="recent-order-card__id">PO ID: {cleanOrderId || '—'}</p>
                      <p className="recent-order-card__title">{heroTitle}</p>
                    </div>
                    <div className="recent-order-card__actions">
                      <button
                        onClick={() => { window.location.href = `/app/order/${order?.orderNumber}`; }}
                        type="button"
                      >
                        <img src={orderIcon.src} alt="Order Icon" width={16.54} height={20.94} />
                      </button>
                      <button
                        onClick={() => { window.location.href = `/app/message`; }}
                        type="button"
                      >
                        <img src={messageIcon.src} alt="Message Icon" width={21.33} height={21.33} />
                      </button>
                    </div>
                  </div>
                  <div className="recent-order-card__separator" />
                  <div className="recent-order-card__footer">
                    <div className="recent-order-card__tags">
                      {chips.map((chip) => (
                        <span
                          className="recent-order-card__chip"
                          key={`${chip.label}-${index}`}
                        >
                          {chip.isStatus ? <FormattedStatusText value={chip.label} /> : chip.label}
                        </span>
                      ))}
                    </div>
                    <div className="recent-order-card__footer-actions">
                      <span className="recent-order-card__accepted">{acceptedLabel}</span>
                      <button className="recent-order-card__more" type="button">
                        <i className="bi bi-three-dots-vertical" />
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })
          ) : (
            <div className="recent-orders__empty">
              <h4>No orders available yet</h4>
              <p>New orders will display here once available.</p>
            </div>
          )}
        </motion.div>
      </motion.div>

      {/* Stock overview */}
      {stockAlerts.length > 0 && (
      <motion.div
        className="stock-overview"
        variants={sectionVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.05 }}
      >
        <div className="stock-overview__header">
          <h3>Stock Overview</h3>
          <span className="stock-overview__count">{stockAlerts.length} Products</span>
        </div>
        <div className="stock-overview__table card card-lg">
          <div className="table-responsive">
            <table className="table table-centered table-borderless text-nowrap table-hover">
              <thead>
                <tr style={{ color: 'black', fontWeight: '600' }}>
                  <th scope="col">Product</th>
                  <th scope="col">Category</th>
                  <th scope="col">Current Stock</th>
                  <th scope="col">MOQ</th>
                  <th scope="col">Price per Unit</th>
                  <th scope="col">Status</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentStockAlerts?.length > 0 ? (
                  currentStockAlerts?.map((alert: any, index: any) => {
                    const stockStatusColor = getStockStatusColor(alert.alertType);
                    return (
                      <tr key={index} style={{ backgroundColor: 'white' }}>
                        <td className="fw-semibold">{alert.productName}</td>
                        <td>{alert.categoryName}</td>
                        <td>{alert.availableStock} {formatUnit(alert.unitType)}</td>
                        <td>{alert.minOrderQuantity} {formatUnit(alert.unitType)}</td>
                        <td>${alert.price}/{formatUnit(alert.unitType)}</td>
                        <td>
                          <span className={`badge ${stockStatusColor} text-dark-primary`}>{getStockStatusLabel(alert.alertType)}</span>
                        </td>
                        <td>
                          <button className="btn btn-sm stock-overview__update-btn" onClick={() => handleUpdateStock(alert)} type="button">
                            Update Stock
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr className="text-center py-3">
                    <td colSpan={7}>
                      <h3 className="m-0 text-muted py-4">
                        <i className="fa fa-warning me-2" />
                        No Stock Alerts Available
                      </h3>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {stockAlerts.length > stockItemsPerPage && (
            <div className="d-flex justify-content-center p-4">
              <CustomPaginatedItems
                currentPage={currentStockPage}
                totalPages={totalStockPages}
                handlePageChange={handleStockPageChange}
              />
            </div>
          )}
        </div>
      </motion.div>
      )}
        </>
      )}

      {showOnboardingAlert && (
        <AlertWarningModal
          variant="kyc"
          title={alertText.title}
          primaryCtaLabel={alertText.ctaLabel || 'Start'}
          handleAlert={() => {
            SetShowOnboardingAlert(false);
            window.location.href = '/app/profile';
          }}
          handleClose={() => SetShowOnboardingAlert(false)}
          textLine1={alertText.line1}
          textLine2={alertText.line2}
        />
      )}

      {/* KYB verification modal (verification gate) */}
      {showKybModal && <AddressModal onClose={() => setShowKybModal(false)} />}

      {/* The PayX modal supersedes the KYB one — the two must never be on screen
          together, or the KYB card shows through behind the PayX dialog and
          reads as a gray halo around it. */}
      {showKycCompleteModal && !showPayxCreatedModal && (
        <KycCompleteModal onClose={handleKycCompleteClose} />
      )}

      <PayxAccountCreatedModal
        open={showPayxCreatedModal}
        onClose={() => setShowPayxCreatedModal(false)}
        androidUrl={PLAY_STORE_URL}
        iosUrl={APP_STORE_URL}
      />

      <UpdateStockModal
        show={showUpdateStockModal}
        product={selectedProduct}
        newStockQuantity={newStockQuantity}
        onStockQuantityChange={setNewStockQuantity}
        onUpdate={handleStockUpdate}
        onClose={handleCloseUpdateModal}
        isLoading={isUpdatingStock}
      />
    </motion.section>
  );
};

function GrowSection() {
  const quickActions = [
    {
      icon: <PackagePlus size={22} />,
      title: 'List Your Products',
      description: 'Add products to the marketplace and make them discoverable by buyers searching globally.',
      cta: 'Add Products',
      href: '/app/product',
      iconClass: 'grow-card__icon--purple',
    },
    {
      icon: <Store size={22} />,
      title: 'Create Your Storefront',
      description: 'Build your digital business presence with company information, certifications, and product catalogs.',
      cta: 'Create Storefront',
      href: '/seller-storefront/Fast-Suppliers',
      iconClass: 'grow-card__icon--blue',
    },
    {
      icon: <FileBarChart size={22} />,
      title: 'Reply to RFQs',
      description: 'Review sourcing requests from buyers and submit competitive quotations to win business.',
      cta: 'View RFQs',
      href: '/app/new-rfq',
      iconClass: 'grow-card__icon--green',
    },
  ];

  return (
    <div className="grow-section">
      <div className="grow-hero">
        <div className="grow-hero__overlay" aria-hidden />
        <div className="grow-hero__content">
          <span className="grow-hero__badge">
            <Sparkles size={13} /> Get Started
          </span>
          <h2 className="grow-hero__title">
            Grow your global business on{' '}
            <span className="grow-hero__gradient">World TradeX</span>
          </h2>
          <p className="grow-hero__desc">
            Showcase your products, respond to buyer RFQs, and build a trusted storefront that
            reaches buyers worldwide. Your performance insights and business opportunities will
            appear here as you start selling.
          </p>
        </div>
      </div>

      <div className="grow-cards">
        {quickActions.map((action) => (
          <a key={action.href} href={action.href} className="grow-card">
            <div className={`grow-card__icon ${action.iconClass}`}>{action.icon}</div>
            <h3 className="grow-card__title">{action.title}</h3>
            <p className="grow-card__desc">{action.description}</p>
            <span className="grow-card__cta">
              {action.cta} <ArrowRight size={14} className="grow-card__arrow" />
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}

export default DashboardControl;

const searchOrders = /* GraphQL */ `
  query SearchOrders(
    $filter: SearchableOrderFilterInput
    $sort: [SearchableOrderSortInput]
    $limit: Int
    $nextToken: String
    $from: Int
    $aggregates: [SearchableOrderAggregationInput]
  ) {
    searchOrders(
      filter: $filter
      sort: $sort
      limit: $limit
      nextToken: $nextToken
      from: $from
      aggregates: $aggregates
    ) {
      items {
        id
        buyerId
        buyer {
          name
        }
        orderDate
        createdAt
        orderStatus
        total
        code
      }
      total
      nextToken
    }
  }
`;
