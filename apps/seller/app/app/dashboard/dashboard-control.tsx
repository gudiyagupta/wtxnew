/* eslint-disable*/
'use client';
import { useQuery, useMutation } from '@apollo/client';
import { MouseEvent, useEffect, useState } from 'react';
import { Spinner } from '@wtx/shared/ui';
import DoughnutChart from 'libs/shared/ui/src/lib/chart/chart';
import BarChart from 'libs/shared/ui/src/lib/bar-chart/chart';

import { GET_SELLER_DASHBOARD } from '../../../graphql/queries/review';
import { formatDate, getKycStatus } from 'apps/seller/utils/functions';
import { GET_USER_DETAILS } from 'apps/seller/graphql/queries/profile';
import AddressModal from 'apps/seller/components/integrityTracker/addressModal';
import Cookies from 'js-cookie';
import { UPDATE_STOCK } from 'apps/seller/graphql/mutation';
import AlertWarningModal from 'apps/seller/components/modal/AlertWarningModal';
import UpdateStockModal from 'apps/seller/components/modal/UpdateStockModal';
import CustomPaginatedItems from 'apps/seller/components/pagination/customPagination';
import toast from 'react-hot-toast';
import './dashboard-control.css';

const DashboardControl = () => {
  // storing sellerId
  const [currentSeller, setCurrentSeller] = useState<any>();
  const [ssoProfileOpen, setSSoProfileOpen] = useState(false);
  const currentYear = new Date().getFullYear();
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

  // Pagination state for stock alerts
  const [currentStockPage, setCurrentStockPage] = useState(1);
  const [stockItemsPerPage] = useState(5);

  // Handle stock page change
  const handleStockPageChange = (page: number) => {
    setCurrentStockPage(page);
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
  const LineData = DashboardDetail?.ordersPerYearAndMonth?.[currentYear];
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

  const getFriendlyStatusLabel = (status?: string) => {
    switch (status) {
      case 'OPEN':
        return 'Open';
      case 'PROCESSING':
        return 'Processing';
      case 'READY_FOR_PICKUP_SELLER':
        return 'Ready for pickup';
      case 'DELIVERED':
        return 'Delivered';
      case 'CANCELLED':
        return 'Cancelled';
      case 'RETURN_REQUESTED':
        return 'Return requested';
      case 'RETURN_ACCEPTED':
        return 'Return accepted';
      case 'RETURNED':
        return 'Returned';
      case 'CLOSED':
        return 'Closed';
      default:
        return 'Recent';
    }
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

  return (
    <Spinner show={loading}>
      <section className="seller-dashboard">
        <h1 className="seller-dashboard__title">Welcome, {heroName}</h1>

        <div className="seller-dashboard__chart-grid">
          <div className="chart-card">
            <div className="chart-card__header">
              <p className="chart-card__title">Total Orders by Months</p>
              <span className="chart-card__count">{totalOrdersCount}</span>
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

        <div className="recent-orders">
          <header className="recent-orders__header">
            <h3>Recent Orders</h3>
            <span>{recentOrders.length} Orders</span>
          </header>
          <div className="recent-orders__list">
            {recentOrders.length > 0 ? (
              recentOrders.map((order: any, index: number) => {
                const orderTotal = order?.total ? `$${Number(order.total).toFixed(2)}` : 'Total N/A';
                const formattedDate = order?.createdAt ? formatDate(order.createdAt) : 'Date pending';
                const friendlyStatus = getFriendlyStatusLabel(order?.orderStatus);
                const isActiveStatus = ['OPEN', 'PROCESSING', 'READY_FOR_PICKUP_SELLER'].includes(order?.orderStatus);
                const paymentChip = order?.orderStatus === 'PROCESSING' ? 'Payment In Process' : 'Payment Pending';
                const sellerLocation = SellerDetail?.address?.state || SellerDetail?.address?.country
                  ? `${SellerDetail?.address?.state ? `${SellerDetail.address.state}, ` : ''}${SellerDetail?.address?.country ?? ''}`.trim().replace(/, $/, '')
                  : SellerDetail?.country || 'Location pending';
                const acceptedLabel = getAcceptedLabel(order?.createdAt);
                const chips = [
                  { label: isActiveStatus ? 'Active' : friendlyStatus || 'Status pending', primary: isActiveStatus },
                  { label: paymentChip },
                  { label: 'Open RFQ' },
                  { label: sellerLocation },
                ];
                const heroTitle = order?.buyerName ? `Request for ${order.buyerName}` : 'Required items request';
                return (
                  <article className="recent-order-card" key={order?.orderNumber ?? index}>
                    <div className="recent-order-card__header">
                      <div>
                        <p className="recent-order-card__id">RFQ ID: {order?.orderNumber || '—'}</p>
                        <p className="recent-order-card__title">{heroTitle}</p>
                      </div>
                      <div className="recent-order-card__actions">
                        <button
                          className="recent-order-card__icon-btn"
                          onClick={() => {
                            window.location.href = `/app/order/${order?.orderNumber}`;
                          }}
                          type="button"
                        >
                          <i className="bi bi-file-earmark-text" />
                        </button>
                        <button
                          className="recent-order-card__icon-btn"
                          onClick={() => {
                            toast('Chat coming soon!');
                          }}
                          type="button"
                        >
                          <i className="bi bi-chat-left-text" />
                        </button>
                      </div>
                    </div>
                    <div className="recent-order-card__separator" />
                    <div className="recent-order-card__footer">
                      <div className="recent-order-card__tags">
                        {chips.map((chip) => (
                          <span
                            className={`recent-order-card__chip ${chip.primary ? 'recent-order-card__chip--active' : ''}`}
                            key={`${chip.label}-${index}`}
                          >
                            {chip.label}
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

        <div className="stock-overview">
          <div className="stock-overview__header">
            <h3>Stock Overview</h3>
            <span className="stock-overview__count">{stockAlerts.length} Products</span>
          </div>
          <div className="stock-overview__table card card-lg">
            <div className="table-responsive">
              <table className="table table-centered  table-borderless text-nowrap table-hover">
                <thead>
                  <tr>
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
                        <tr key={index}>
                          <td className="fw-semibold">{alert.productName}</td>
                          <td>{alert.categoryName}</td>
                          <td>
                            {alert.availableStock} {alert.unitType}
                          </td>
                          <td>
                            {alert.minOrderQuantity} {alert.unitType}
                          </td>
                          <td>
                            ${alert.price}/{alert.unitType}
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
        </div>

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
