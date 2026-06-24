/* eslint-disable*/
'use client';
import { useQuery, useMutation } from '@apollo/client';
import { MouseEvent, useEffect, useState } from 'react';
import { formatUnit } from '@wtx/helper';
import { PackagePlus, Store, FileBarChart, ArrowRight, Sparkles } from 'lucide-react';
import {
  DashboardDateFilter,
  DashboardDateFilterCustomRange,
  DashboardDateFilterIsoRange,
  DashboardDateFilterPreset,
  Spinner,
  getDashboardDatePresetRange,
} from '@wtx/shared/ui';
import DoughnutChart from 'libs/shared/ui/src/lib/chart/chart';
import BarChart from 'libs/shared/ui/src/lib/bar-chart/chart';

import { GET_SELLER_DASHBOARD } from '../../../graphql/queries/review';
import { getKycStatus } from 'apps/seller/utils/functions';
import { GET_USER_DETAILS } from 'apps/seller/graphql/queries/profile';
import Cookies from 'js-cookie';
import { UPDATE_STOCK } from 'apps/seller/graphql/mutation';
import AlertWarningModal from 'apps/seller/components/modal/AlertWarningModal';
import UpdateStockModal from 'apps/seller/components/modal/UpdateStockModal';
import CustomPaginatedItems from 'apps/seller/components/pagination/customPagination';
import toast from 'react-hot-toast';
import './dashboard-control.css';
import messageIcon from "../../../assets/messageIcon_lee.png"
import orderIcon from "../../../assets/orderIcon_lee.png"
import FormattedStatusText from 'apps/seller/components/common/FormattedStatusText';

const DashboardControl = () => {
  // storing sellerId
  const [currentSeller, setCurrentSeller] = useState<any>();
  const [ssoProfileOpen, setSSoProfileOpen] = useState(false);
  const [showOnboardingAlert, SetShowOnboardingAlert] = useState<boolean>(false);
  const [alertText, setAlertText] = useState<{ title: string; line1: string; line2?: string; ctaLabel?: string }>({
    title: 'KYB Verification',
    line1: 'KYB verification is required to activate your profile.',
    line2: '',
    ctaLabel: 'Start',
  });

  // Stock management state
  const [showUpdateStockModal, setShowUpdateStockModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [newStockQuantity, setNewStockQuantity] = useState(0);
  const [isUpdatingStock, setIsUpdatingStock] = useState(false);
  const [dashboardDatePreset, setDashboardDatePreset] =
    useState<DashboardDateFilterPreset>('week');
  const [dashboardCustomRange, setDashboardCustomRange] =
    useState<DashboardDateFilterCustomRange>({
      startDate: null,
      endDate: null,
    });
  const [dashboardDateRange, setDashboardDateRange] =
    useState<DashboardDateFilterIsoRange>(() =>
      getDashboardDatePresetRange('week')
    );

  // Pagination state for stock alerts
  const [currentStockPage, setCurrentStockPage] = useState(1);
  const [stockItemsPerPage] = useState(5);

  // Handle stock page change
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
      customRange || {
        startDate: null,
        endDate: null,
      }
    );
    setCurrentStockPage(1);
  };

  useEffect(() => {
    const getToken = Cookies.get('userId');
    if (getToken) {
      setCurrentSeller(getToken);
    }
  }, []);

  // api call - dashboard data
  const { loading, data: DashboardData, refetch: refetchDashboard } = useQuery(GET_SELLER_DASHBOARD, {
    variables: {
      sellerId: currentSeller,
      startDate: dashboardDateRange.startDate,
      endDate: dashboardDateRange.endDate,
    },
    skip: !currentSeller,
  });
  const { loading: sellerloading, data: sellerData } = useQuery(GET_USER_DETAILS, {
    variables: {
      sellerId: currentSeller,
    },
    skip: !currentSeller,
  });



  // Update stock mutation
  const [updateStockMutation] = useMutation(UPDATE_STOCK);
  const SellerDetail = sellerData?.getSellerDetailsById?.data;
  const DashboardDetail: any = DashboardData?.getDashboardDataBySellerId?.data?.[0];
  const months = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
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

  // Get stock alerts from API data
  const stockAlerts = DashboardDetail?.stockAlerts || [];

  // Pagination logic for stock alerts
  const totalStockPages = Math.ceil(stockAlerts.length / stockItemsPerPage);
  const startIndex = (currentStockPage - 1) * stockItemsPerPage;
  const endIndex = startIndex + stockItemsPerPage;
  const currentStockAlerts = stockAlerts.slice(startIndex, endIndex);

  // Sort array by month order
  dataArray?.sort((a: any, b: any) => {
    return months?.indexOf(a[0]) - months?.indexOf(b[0]);
  });

  const handleCheckOnboarding = (type?: any) => {
    const isOnboardingComplete = SellerDetail && SellerDetail?.onboardedStatus;

    if (!isOnboardingComplete) {
      SetShowOnboardingAlert(true);
      setAlertText({
        title: 'Complete Onboarding',
        line1: type === 'product' ? 'Please complete your onboarding before creating a product.' : 'Please complete your onboarding to continue.',
        line2: 'Click Start to continue.',
        ctaLabel: 'Start',
      });
      return false;
    }
    const rawKycFlag = getKycStatus(SellerDetail?.kyc ?? null);
    const isKycDone = !rawKycFlag;

    if (!isKycDone) {
      SetShowOnboardingAlert(true);
      setAlertText({
        title: 'KYB Verification',
        line1: type === 'product' ? 'Please complete your KYB before creating a product.' : 'KYB verification is required to activate your profile.',
        line2: '',
        ctaLabel: 'Start',
      });
      return false;
    }
    return true;
  };

  useEffect(() => {
    if (!SellerDetail) return;
    handleCheckOnboarding();
  }, [SellerDetail]);

  // Extract only the values into a new array
  const valuesArray = dataArray?.map((entry: any) => entry[1]);

  const labels = PieChartData ? Object.keys(PieChartData) : [];
  const dataSet = PieChartData ? Object.values(PieChartData) : [];
  const PieDataResult: any = {
    dataSet,
    labels,
  };

  const getAcceptedLabel = (createdAt?: string) => {
    if (!createdAt) {
      return 'Accepted soon';
    }
    const createdDate = new Date(createdAt);
    if (Number.isNaN(createdDate.getTime())) {
      return 'Accepted soon';
    }
    const diffMs = Date.now() - createdDate.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays <= 0) {
      return 'Accepted today';
    }
    if (diffDays === 1) {
      return 'Accepted 1 day ago';
    }
    return `Accepted ${diffDays} days ago`;
  };

  const getStockStatusColor = (alertType: string) => {
    switch (alertType) {
      case 'IN_STOCK':
        return 'bg-light-success';
      case 'LOW_STOCK':
        return 'bg-light-warning';
      case 'OUT_OF_STOCK':
        return 'bg-light-danger';
      default:
        return 'bg-light-primary';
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
        variables: {
          productId: selectedProduct.productId,
          stock: newStockQuantity,
        },
      });

      if (result.data?.updateProductStock?.success) {
        toast.success(result.data.updateProductStock.message);
        try {
          await refetchDashboard();
        } catch (refetchError) {
          console.error('Error refetching dashboard data:', refetchError);
        }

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
  const heroInitial = sellerName?.[0]?.toUpperCase() || 'S';
  const heroImage = SellerDetail?.image;
  const totalOrdersCount = DashboardDetail?.totalOrders ?? 0;
  const totalCustomersCount = DashboardDetail?.totalCustomers ?? 0;
  const totalEarningsValue = DashboardDetail?.totalEarnings ?? 0;
  const recentOrders = DashboardDetail?.recentOrders || [];


  const formattedEarnings = totalEarningsValue
    ? Number(totalEarningsValue).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
    : '0.00';

  const handleCreateProductClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    const isAllowed: boolean = handleCheckOnboarding('product');
    if (isAllowed) {
      window.location.href = '/app/product';
    }
  };

  const isSellerEmpty =
    !loading &&
    totalOrdersCount === 0 &&
    totalCustomersCount === 0 &&
    totalEarningsValue === 0 &&
    recentOrders.length === 0 &&
    stockAlerts.length === 0;

  return (
    <Spinner show={loading}>
      <section className="seller-dashboard">
        <h1 className="seller-dashboard__title">Welcome, {heroName}</h1>

        {isSellerEmpty && <GrowSection />}

        {!isSellerEmpty && (
          <>
        <div className="seller-dashboard__chart-grid">
          <div className="chart-card">
            <div className="chart-card__header">
              <p className="chart-card__title">Total Orders by Months</p>
              <DashboardDateFilter
                value={dashboardDatePreset}
                customRange={dashboardCustomRange}
                onChange={handleDashboardDateChange}
              />
            </div>
            <div className="chart-card__body">
              <BarChart data={(valuesArray && valuesArray) || []} total={valuesArray?.length} />
            </div>
          </div>
          <div className="chart-card">
            <div className="chart-card__header">
              <p className="chart-card__title">Total Orders by Status</p>
            </div>
            <div className="chart-card__body chart-card__body--center">
              {PieChartData ? (
                <DoughnutChart data={PieDataResult || []} total={PieDataResult?.dataSet?.length} />
              ) : (
                <div className="chart-card__empty">No Orders Available</div>
              )}
            </div>
          </div>
        </div>

        <div className="seller-dashboard__stat-grid">
          <article className="stat-card">
            <div className="stat-card__head">
              <p className="stat-card__label">Total Earnings</p>

            </div>
            <p className="stat-card__value">${formattedEarnings}</p>
          </article>
          <article className="stat-card">
            <div className="stat-card__head">
              <p className="stat-card__label">Total Orders</p>

            </div>
            <p className="stat-card__value">{totalOrdersCount}</p>
          </article>
          <article className="stat-card">
            <div className="stat-card__head">
              <p className="stat-card__label">Customer</p>

            </div>
            <p className="stat-card__value">{totalCustomersCount}</p>
          </article>
        </div>

        <div >
          <header className="recent-orders__header">
            <h3>Recent Orders</h3>
          </header>
          <div className="recent-orders__list">
            {recentOrders.length > 0 ? (
              recentOrders.map((order: any, index: number) => {
                const sellerLocation = SellerDetail?.address?.state || SellerDetail?.address?.country
                  ? `${SellerDetail?.address?.state ? `${SellerDetail.address.state}, ` : ''}${SellerDetail?.address?.country ?? ''}`.trim().replace(/, $/, '')
                  : SellerDetail?.country || 'Location pending';
                const orderDescription = String(order?.description || '').trim();
                const rawOrderId =
                  order?.orderNumber ||
                  order?.poId ||
                  order?.sellerPo?.poId ||
                  order?.ppdPo?.poId ||
                  order?.rfqId ||
                  '';
                const cleanOrderId = String(rawOrderId)
                  .replace(/^RFQ\s*ID\s*:\s*/i, '')
                  .trim();
                const acceptedLabel = getAcceptedLabel(order?.createdAt);
                const chips = [
                  { label: `${order?.rfqType} RFQ` },
                  { label: sellerLocation },
                  { label: order?.orderStatus, isStatus: true },
                  { label: order?.buyerCountry }
                ].filter((chip) => chip.label);
                const heroTitle = orderDescription || order?.buyerName || 'Required items request';
                return (
                  <article className="recent-order-card" key={order?.orderNumber ?? index}>
                    <div className="recent-order-card__header">
                      <div>
                        <p className="recent-order-card__id">PO ID: {cleanOrderId || '—'}</p>
                        <p className="recent-order-card__title">{heroTitle}</p>
                      </div>
                      <div className="recent-order-card__actions">
                        <button
                          onClick={() => {
                            window.location.href = `/app/order/${order?.orderNumber}`;
                          }}
                          type="button"
                        >
                          <img src={orderIcon.src} alt="Order Icon" width={16.54} height={20.94} />
                        </button>
                        <button
                          onClick={() => {
                            window.location.href = `/app/message`;
                          }}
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
                            className={`recent-order-card__chip`}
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
                  </article>
                );
              })
            ) : (
              <div className="recent-orders__empty">
                <h4>No orders available yet</h4>
                <p>New orders will display here once available.</p>
              </div>
            )}
          </div>
        </div>
  {stockAlerts.length > 0 && (
        <div className="stock-overview">
          <div className="stock-overview__header">
            <h3>Stock Overview</h3>
            <span className="stock-overview__count">{stockAlerts.length} Products</span>
          </div>
          <div className="stock-overview__table card card-lg">
            <div className="table-responsive">
              <table className="table table-centered  table-borderless text-nowrap table-hover">
                <thead>
                  <tr style={{ color: "black", fontWeight: "600" }}>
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
                        <tr key={index} style={{ backgroundColor: "white" }}>
                          <td className="fw-semibold">{alert.productName}</td>
                          <td>{alert.categoryName}</td>
                          <td>
                            {alert.availableStock} {formatUnit(alert.unitType)}
                          </td>
                          <td>
                            {alert.minOrderQuantity} {formatUnit(alert.unitType)}
                          </td>
                          <td>
                            ${alert.price}/{formatUnit(alert.unitType)}
                          </td>
                          <td>
                            <span className={`badge ${stockStatusColor} text-dark-primary`}>{alert.alertType}</span>
                          </td>
                          <td>
                            <button className="btn btn-sm" onClick={() => handleUpdateStock(alert)} type="button">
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
                <CustomPaginatedItems currentPage={currentStockPage} totalPages={totalStockPages} handlePageChange={handleStockPageChange} />
              </div>
            )}
          </div>
        </div>)}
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
            handleClose={() => {
              SetShowOnboardingAlert(false);
            }}
            textLine1={alertText.line1}
            textLine2={alertText.line2}
          />
        )}

        <UpdateStockModal
          show={showUpdateStockModal}
          product={selectedProduct}
          newStockQuantity={newStockQuantity}
          onStockQuantityChange={setNewStockQuantity}
          onUpdate={handleStockUpdate}
          onClose={handleCloseUpdateModal}
          isLoading={isUpdatingStock}
        />
      </section>
    </Spinner>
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
      href: '/app/rfq',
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

