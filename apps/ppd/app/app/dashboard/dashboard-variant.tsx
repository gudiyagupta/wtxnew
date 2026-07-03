'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@apollo/client';
import {
  GET_DASHBOARD_STATS,
  GET_ORDER_HISTORY,
  GET_USER_DATA,
} from '../../../../ppd/graphql/queries';
import { useSocketHook } from 'apps/ppd/utils/useSocketHook';
import { trackMixpanelEvent } from 'apps/ppd/utils/mixPanel';
import {
  DashboardDateFilter,
  DashboardDateFilterCustomRange,
  DashboardDateFilterIsoRange,
  DashboardDateFilterPreset,
  Spinner,
  getDashboardDatePresetRange,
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
import { Sparkles, FileText, Factory, ClipboardList, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import {
  pageEnterVariants,
  pageChildVariants,
} from 'apps/ppd/utils/motionVariants';
import './dashboard-variant.css';

const Dashboard = () => {
  const router = useRouter();
  const [userId, setUserId] = useState('');
  const [showOnboardingAlert, setShowOnboardingAlert] = useState(false);
  const [showAddressPopUp, setShowAddressPopup] = useState(false);
  const [orderReceivedPreset, setOrderReceivedPreset] =
    useState<DashboardDateFilterPreset>('month');
  const [orderReceivedCustomRange, setOrderReceivedCustomRange] =
    useState<DashboardDateFilterCustomRange>({
      startDate: null,
      endDate: null,
    });
  const [orderReceivedRange, setOrderReceivedRange] =
    useState<DashboardDateFilterIsoRange>(() =>
      getDashboardDatePresetRange('month')
    );

  const validateAuth = () => {
    const loggedIn = Cookies.get('accessToken');
    return loggedIn;
  };
  useEffect(() => {
    // Fetch userid
    const userid = Cookies.get('userId') || '';
    setUserId(userid);
  }, []);

  // api to get dashboard stats
  const { data: dashboardStatsData, loading: dashboardLoader } =
    useQuery(GET_DASHBOARD_STATS, {
      variables: {
        startDate: orderReceivedRange.startDate,
        endDate: orderReceivedRange.endDate,
      },
    });
  const { data: userData, loading: userLoader } = useQuery(GET_USER_DATA, {
    variables: {
      getUserId: userId,
    },
    skip: !userId,
  });

  const { data, loading } = useQuery(GET_ORDER_HISTORY, {
    variables: {
      filter: {},
      sort: 'NEW_TO_OLD',
    },
    errorPolicy: 'all',
  });
  function truncateText(text: string, wordCount: number) {
    const words = text?.split(' ');
    if (words?.length > wordCount) {
      return words?.slice(0, wordCount)?.join(' ') + '...';
    }
    return text;
  }
  const orderData = data?.getOrderHistory?.data;
  const PpdUserDetail = userData?.getUser?.data;

  const handleAlert = () => {
    setShowOnboardingAlert(false);
    window.location.href = '/app/profile';
  };

  const handleClose = () => {
    setShowOnboardingAlert(false);
  };

  const handleOrderReceivedFilterChange = (
    preset: DashboardDateFilterPreset,
    range: DashboardDateFilterIsoRange,
    customRange?: DashboardDateFilterCustomRange
  ) => {
    setOrderReceivedPreset(preset);
    setOrderReceivedRange(range);
    setOrderReceivedCustomRange(
      customRange || {
        startDate: null,
        endDate: null,
      }
    );
  };

  useEffect(() => {
    if (!PpdUserDetail) return;
    if (!PpdUserDetail?.onboardedStatus) {
      setShowOnboardingAlert(true);
      setShowAddressPopup(false);
      return;
    }
    if (
      PpdUserDetail &&
      getKycStatus(PpdUserDetail?.kyc) &&
      PpdUserDetail?.onboardedStatus
    ) {
      setShowOnboardingAlert(false);
      setShowAddressPopup(true);
    }
  }, [PpdUserDetail]);

  useSocketHook();

  useEffect(() => {
    if (!validateAuth()) {
      router.push('/login');
    }
  }, []);

  useEffect(() => {
    trackMixpanelEvent(PPD_DASHBOARD_VIEW);
  }, []);

  const dashboardData = useMemo(() => {
    const rawData = dashboardStatsData?.getDashboardData?.data;
    if (Array.isArray(rawData)) {
      return rawData?.[0];
    }
    return rawData;
  }, [dashboardStatsData]);

  const monthlyOrders = useMemo(() => {
    const counts = Array(12).fill(0);
    if (!orderData?.length) {
      return counts;
    }
    orderData.forEach((order: any) => {
      if (!order?.createdAt) return;
      const date = moment(order.createdAt);
      if (!date.isValid()) return;
      const monthIndex = date.month();
      counts[monthIndex] += 1;
    });
    return counts;
  }, [orderData]);

  const statusChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    orderData?.forEach((order: any) => {
      const status = order?.orderStatus || 'UNKNOWN';
      counts[status] = (counts[status] || 0) + 1;
    });
    return {
      labels: Object.keys(counts),
      dataSet: Object.values(counts),
    };
  }, [orderData]);

  const totalOrdersCount = orderData?.length || 0;
  const rfqRequestCount = dashboardData?.rfqRequest || 0;
  const poReceivedCount = dashboardData?.poReceived || 0;
  const totalEarningsValue = dashboardData?.totalEarnings || 0;

  const displayName =
    PpdUserDetail?.fullName?.split(' ')?.[0] ||
    PpdUserDetail?.fullName ||
    'User';

  const formatStatusLabel = (status?: string) => {
    const normalizedStatus = status?.toUpperCase?.();

    switch (normalizedStatus) {
      case 'READY_FOR_PICKUP':
        return 'Ready for Pickup (PPD)';
      case 'PROCESSING':
        return 'Processing';
      case 'IN_TRANSIT':
        return 'In Transit (PPD)';
      case 'PROCESS':
        return 'Process';
      case 'DELIVERED':
        return 'Delivered (PPD)';
      case 'OPEN':
        return 'Active';
      default:
        return status || 'Status pending';
    }
  };

  const normalizedRecentOrders = useMemo(() => {
    if (dashboardData?.recentOrders?.length) {
      return dashboardData.recentOrders.map((order: any, index: number) => ({
        key: order?.rfqId || index,
        poId: order?.rfqId || '—',
        title: order?.title || 'Recent order request',
        statusLabel: order?.rfqType
          ? formatStatusLabel(order?.rfqType)
          : 'Active',
        buyerLabel: order?.buyerName || 'Buyer pending',
        locationLabel: order?.buyerCountry || 'Country pending',
        amountLabel:
          typeof order?.total === 'number'
            ? `$${Number(order.total).toFixed(2)}`
            : 'Amount pending',
        link: order?.rfqId
          ? `/app/order-history/${order?.rfqId}?ppd-poID=${order?.rfqId}`
          : undefined,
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
            order?.deliveryAddress?.country ||
            order?.deliveryAddress?.state ||
            order?.deliveryAddress?.city ||
            order?.buyer?.country ||
            undefined,
          amountLabel: order?.total ? `$${order.total}` : 'Amount pending',
          metaLabel: createdDate,
          link: order?.id
            ? `/app/order-history/${order?.id}?ppd-poID=${order?.ppdPo?.poId}`
            : undefined,
        };
      });
    }

    return [];
  }, [dashboardData?.recentOrders, orderData]);

  const isPpdEmpty = !userLoader && getKycStatus(PpdUserDetail?.kyc ?? null);

  return (
    <>
      <div className="ppd-dashboard">
        <Spinner show={dashboardLoader || loading}>
          <motion.section
            className="ppd-dashboard__inner"
            variants={pageEnterVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.h1
              className="ppd-dashboard__title"
              variants={pageChildVariants}
            >
              Welcome, {displayName}
            </motion.h1>

            {isPpdEmpty && <PpdLaunchpad />}

            {!isPpdEmpty && (
              <>
            <motion.div className="ppd-dashboard__chart-grid" variants={pageChildVariants}>
              <div className="ppd-chart-card">
                <div className="ppd-chart-card__header">
                  <p className="ppd-chart-card__title">Total Orders by Months</p>
                  <DashboardDateFilter
                    value={orderReceivedPreset}
                    customRange={orderReceivedCustomRange}
                    onChange={handleOrderReceivedFilterChange}
                  />
                </div>
                <div className="ppd-chart-card__body ppd-chart-card__body--bar">
                  <BarChart data={monthlyOrders} />
                </div>
              </div>

              <div className="ppd-chart-card">
                <div className="ppd-chart-card__header">
                  <p className="ppd-chart-card__title">Total Orders by Status</p>
                </div>
                <div className="ppd-chart-card__body ppd-chart-card__body--center">
                  {statusChartData.labels.length ? (
                    <DoughnutChart
                      data={statusChartData}
                      total={statusChartData?.dataSet?.length}
                    />
                  ) : (
                    <div className="ppd-chart-card__empty">
                      No orders available
                    </div>
                  )}
                </div>
              </div>
            </motion.div>

            <motion.div className="ppd-dashboard__stat-grid" variants={pageChildVariants}>
              <article
                className="ppd-stat-card cursor-pointer"
                onClick={() => {
                  window.location.href = '/app/rfq';
                  window.localStorage.setItem('rfqTabIndex', '0');
                }}
              >
                <div className="ppd-stat-card__head">
                  <p className="ppd-stat-card__label">RFQ Requests</p>
                </div>
                <p className="ppd-stat-card__value">{rfqRequestCount}</p>
              </article>

              <article
                className="ppd-stat-card cursor-pointer"
                onClick={() => {
                  window.location.href = '/app/rfq';
                  window.localStorage.setItem('rfqTabIndex', '2');
                }}
              >
                <div className="ppd-stat-card__head">
                  <p className="ppd-stat-card__label">PO Received</p>
                </div>
                <p className="ppd-stat-card__value">{poReceivedCount}</p>
              </article>

              <article className="ppd-stat-card">
                <div className="ppd-stat-card__head">
                  <p className="ppd-stat-card__label">Earnings</p>
                </div>
                <p className="ppd-stat-card__value">
                  $
                  {totalEarningsValue
                    ? Number(totalEarningsValue).toFixed(2)
                    : 0}
                </p>
              </article>
            </motion.div>

            <motion.div className="ppd-recent-orders" variants={pageChildVariants}>
              <header className="ppd-recent-orders__header">
                <h3>Recent Orders</h3>
              </header>
              <div className="ppd-recent-orders__list">
                {normalizedRecentOrders?.length > 0 ? (
                  normalizedRecentOrders.map((order: any, index: number) => (
                    <article
                      className="ppd-recent-order-card"
                      key={order?.key || index}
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
                          <p className="ppd-recent-order-card__title">
                            {order?.title}
                          </p>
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
                    </article>
                  ))
                ) : (
                  <div className="ppd-recent-orders__empty">
                    <h4>No orders available yet</h4>
                    <p>New orders will display here once available.</p>
                  </div>
                )}
              </div>
            </motion.div>
              </>
            )}
          </motion.section>
        </Spinner>

        {/* Activities Section */}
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
      href: '/app/rfq',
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


