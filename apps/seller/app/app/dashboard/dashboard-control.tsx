/* eslint-disable*/
'use client';
import { useQuery, useMutation } from '@apollo/client';
import { useEffect, useState } from 'react';
import { Spinner } from '@wtx/shared/ui';
import DoughnutChart from 'libs/shared/ui/src/lib/chart/chart';
import Linechart from 'libs/shared/ui/src/lib/line-chart/chart';


import { GET_SELLER_DASHBOARD } from '../../../graphql/queries/review';
import { formatDate, getKycStatus } from 'apps/seller/utils/functions';
import { GET_USER_DETAILS } from 'apps/seller/graphql/queries/profile';
import AddressModal from 'apps/seller/components/integrityTracker/addressModal';
import Cookies from 'js-cookie';
import { UPDATE_STOCK } from 'apps/seller/graphql/mutation';
import AlertWarningModal from 'apps/seller/components/modal/AlertWarningModal';
import ProductChooseModeModal from 'apps/seller/components/ProductModal/productChooseMode';
import UpdateStockModal from 'apps/seller/components/modal/UpdateStockModal';
import CustomPaginatedItems from 'apps/seller/components/pagination/customPagination';
import toast from 'react-hot-toast';


const DashboardControl = () => {
  // storing sellerId
  const [currentSeller, setCurrentSeller] = useState<any>();
  const [ssoProfileOpen, setSSoProfileOpen] = useState(false);
  const currentYear = new Date().getFullYear();
  const [showOnboardingAlert, SetShowOnboardingAlert] =
    useState<boolean>(false);
      const [showCreationModal, setShoeCreationModal] = useState<boolean>(false);
  const [alertText, setAlertText] = useState<{
    title: string;
    line1: string;
    line2?: string;
    ctaLabel?: string;
  }>({
    title: 'KYC Verification',
    line1: 'KYC verification is required to activate your profile.',
    line2: 'Click Start to continue.',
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
  const { loading: sellerloading, data: sellerData } = useQuery(
    GET_USER_DETAILS,
    {
      variables: {
        sellerId: currentSeller,
      },
      skip: !currentSeller,
    }
  );

  // Update stock mutation
  const [updateStockMutation] = useMutation(UPDATE_STOCK);
  const SellerDetail = sellerData?.getSellerDetailsById?.data;
  const DashboardDetail: any =
    DashboardData?.getDashboardDataBySellerId?.data?.[0];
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

  const handleCheckOnboarding = (type?:any) => {
    const isOnboardingComplete = SellerDetail && SellerDetail?.onboardedStatus;

    if (!isOnboardingComplete) {
      SetShowOnboardingAlert(true);
      setAlertText({
        title: 'Complete Onboarding',
        line1:
          type === 'product'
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
      SetShowOnboardingAlert(true);
      setAlertText({
        title: 'KYC Verification',
        line1:
          type === 'product'
            ? 'Please complete your KYB before creating a product.'
            : 'KYC verification is required to activate your profile.',
        line2: 'Click Start to continue.',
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
  // Given object

  const labels = PieChartData ? Object.keys(PieChartData) : [];
  const dataSet = PieChartData ? Object.values(PieChartData) : [];

  // The desired object
  const PieDataResult: any = {
    dataSet,
    labels,
  };

  const getOrderStatusColor = (status: any) => {
    switch (status) {
      case 'OPEN':
        return 'bg-light-primary';
      case 'READY_FOR_PICKUP_SELLER':
        return 'bg-light-success';
      case 'PROCESSING':
        return 'bg-light-warning';
      case 'DELIVERED':
        return 'bg-light-info';
      case 'CANCELLED':
        return 'bg-light-danger';
      case 'RETURN_REQUESTED':
        return 'bg-light-purple';
      case 'RETURN_ACCEPTED':
        return 'bg-light-orange';
      case 'RETURNED':
        return 'bg-light-teal';
      case 'CLOSED':
        return 'bg-light-dark';
      default:
        return 'bg-light-primary';
    }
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
        // Show success message
        toast.success(result.data.updateProductStock.message);
        
        // Refetch dashboard data to get updated stock information
        try {
          await refetchDashboard();
        } catch (refetchError) {
          console.error('Error refetching dashboard data:', refetchError);
          // Don't show error to user as the stock update was successful
        }
        
        // Close the modal
        setShowUpdateStockModal(false);
        setSelectedProduct(null);
        setNewStockQuantity(0);
      } else {
        toast.error(result.data?.updateProductStock?.message);
      }
    } catch (error:any) {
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
  return (
    <Spinner show={loading}>
      <section>
        {/* welcome banner */}
        <div
          className="card bg-light border-0 rounded-top dashboard-mobile"
          style={{
            backgroundImage:
              'url(https://freshcart.codescandy.com/assets/images/slider/slider-image-1.jpg)',
            backgroundRepeat: 'no-repeat',
            backgroundSize: 'cover',
            backgroundPosition: 'right',
          }}
        >
          <div className="card-body p-lg-12">
            <h1>Welcome back!</h1>
            <p>The Leading E-commerce Platform for Trade</p>
            <button
              className="btn btn-primary mb-2"
              onClick={(e) => {
                e.preventDefault();
                const isAllowed: boolean = handleCheckOnboarding('product');
                if (isAllowed) {
                  setShoeCreationModal(true)
                  // window.location.href = '/app/product/create';
                }
              }}
            >
              Create Product
            </button>
          </div>
        </div>

        <div className="">
          {/* <Spinner show={spinner}> */}

          {/* verification */}
          {/* {(!currentSeller?.seller?.verified ||
            !currentSeller?.seller?.active) && <VerifySeller />} */}

          {/* dashboard stats */}
          <div className="table-responsive-xl mb-6 mb-lg-0 mt-5 overflow-hidden dashboard-card">
            <div className="row pb-3 pb-lg-0 ">
              <div className="col-lg-4 col-12 mb-6">
                <div className="card h-100 card-lg bg-slate-50 border border-slate-200">
                  <div className="card-body p-6">
                    <div className="d-flex justify-content-between align-items-center mb-6">
                      <div>
                        <h4 className="mb-0 fs-5">Total Earnings</h4>
                      </div>
                      <div className="icon-shape icon-md bg-light-danger text-dark-danger rounded-circle">
                        <i className="bi bi-currency-dollar fs-5" />
                      </div>
                    </div>
                    <div className="lh-1">
                      <h1 className="mb-2 fw-bold fs-2">
                        $
                        {DashboardDetail?.totalEarnings > 0
                          ? (DashboardDetail?.totalEarnings).toFixed(2)
                          : 0}
                      </h1>
                      <span>Monthly revenue</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-lg-4 col-12 mb-6">
                <div className="card h-100 card-lg bg-slate-50 border border-slate-200">
                  <div className="card-body p-6">
                    <div className="d-flex justify-content-between align-items-center mb-6">
                      <div>
                        <h4 className="mb-0 fs-5">Total Orders</h4>
                      </div>
                      <div className="icon-shape icon-md bg-light-warning text-dark-warning rounded-circle">
                        <i className="bi bi-cart fs-5" />
                      </div>
                    </div>
                    <div className="lh-1">
                      <h1 className="mb-2 fw-bold fs-2 ms-2 d-flex align-items-center gap-1">
                        {' '}
                        <i className="bi bi-bag fs-5 " />{' '}
                        {DashboardDetail?.totalOrders > 0
                          ? DashboardDetail?.totalOrders
                          : 0}
                      </h1>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-lg-4 col-12 mb-6">
                <div className="card h-100 card-lg bg-slate-50 border border-slate-200">
                  <div className="card-body p-6">
                    <div className="d-flex justify-content-between align-items-center mb-6">
                      <div>
                        <h4 className="mb-0 fs-5">Customer</h4>
                      </div>
                      <div className="icon-shape icon-md bg-light-info text-dark-info rounded-circle">
                        <i className="bi bi-people fs-5" />
                      </div>
                    </div>
                    <div className="lh-1">
                      <h1 className="mb-2 fw-bold fs-2">
                        {' '}
                        {DashboardDetail?.totalCustomers > 0
                          ? DashboardDetail?.totalCustomers
                          : 0}
                      </h1>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* charts */}
          <div className="row card-margin">
            {/* Line chart */}
            <div className="col-xl-6 col-lg-6 col-md-12 col-12 mb-6">
              <div className="card h-100">
                {/* title */}
                <div className="card-header">
                  <h4 className="card-header-title py-2 m-0">
                    {`Total Orders (${
                      DashboardDetail?.totalOrders
                        ? DashboardDetail?.totalOrders
                        : '0'
                    })`}
                  </h4>
                </div>
                {/* chart */}
                <div className={`card-body`}>
                  <Linechart
                    data={(valuesArray && valuesArray) || []}
                    total={valuesArray?.length}
                  />
                </div>
              </div>
            </div>

            {/* Doughnut Chart */}
            <div className="col-xl-6 col-lg-6 col-md-12 col-12 mb-6">
              <div className="card h-100">
                {/* title */}
                <div className="card-header">
                  <h4 className="card-header-title py-2 m-0">
                    {`Total Orders (${
                      DashboardDetail?.totalOrders
                        ? DashboardDetail?.totalOrders
                        : '0'
                    })`}
                  </h4>
                </div>
                {/* chart */}
                <div className={`card-body`}>
                  {PieChartData ? (
                    <DoughnutChart
                      data={PieDataResult || []}
                      total={PieDataResult?.dataSet?.length}
                    />
                  ) : (
                    <div className="d-flex justify-content-center align-items-center h-100 w-100 p-2">
                      No Orders Available
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="row ">
            <div className="col-xl-12 col-lg-12 col-md-12 col-12 mb-6">
              <div className="card table-card h-100 card-lg">
                {/* heading */}
                <div className="p-6">
                  <h3 className="mb-0 fs-5">Recent Orders</h3>
                </div>
                <div className="card-body p-0 mt-1">
                  {/* table */}

                  <div className="table-responsive">
                    <table className="table table-centered table-striped table-borderless text-nowrap table-hover">
                      <thead className="bg-primary-subtle">
                        <tr>
                          <th scope="col">Order Number</th>
                          <th scope="col">Buyer Name</th>
                          <th scope="col">Order Date</th>
                          <th scope="col">Total</th>
                          <th scope="col">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {DashboardDetail?.recentOrders?.length > 0 ? (
                          DashboardDetail?.recentOrders?.map(
                            (order: any, index: any) => {
                              const formattedDate = formatDate(
                                order?.createdAt
                              );
                              const statusColorClass = getOrderStatusColor(
                                order?.orderStatus
                              );
                              return (
                                <tr key={index}>
                                  <td
                                    className="cursor-pointer"
                                    onClick={() => {
                                      window.location.href = `/app/order/${order?.orderNumber}`;
                                    }}
                                  >
                                    {order?.orderNumber}
                                  </td>
                                  <td>{order?.buyerName}</td>
                                  <td>{formattedDate}</td>
                                  <td>
                                    {order?.total
                                      ? `$${(order?.total).toFixed(2)}`
                                      : 'N/A'}
                                  </td>
                                  <td>
                                    <span
                                      className={`badge ${statusColorClass} text-dark-primary`}
                                    >
                                      {order?.orderStatus}
                                    </span>
                                  </td>
                                </tr>
                              );
                            }
                          )
                        ) : (
                          <tr className="text-center py-3">
                            <td colSpan={8}>
                              <h3 className="m-0 text-muted py-4">
                                <i className="fa fa-warning me-2" />
                                No Orders Available
                              </h3>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Stock Overview Table */}
          <div className="row">
            <div className="col-xl-12 col-lg-12 col-md-12 col-12 mb-6">
              <div className="card h-100 card-lg">
                {/* heading */}
                <div className="p-6">
                  <div className="d-flex justify-content-between align-items-center">
                    <h3 className="mb-0 fs-5">Stock Overview</h3>
                    <div className="d-flex align-items-center">
                      <span className="badge bg-light-primary text-dark-primary me-2">
                        {stockAlerts.length} Products
                      </span>
                    </div>
                  </div>
                </div>
                <div className="card-body p-0">
                  {/* table */}
                  <div className="table-responsive">
                    <table className="table table-centered table-striped table-borderless text-nowrap table-hover">
                      <thead className="bg-primary-subtle">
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
                                <td>{alert.minOrderQuantity} {alert.unitType}</td>
                                <td>${alert.price}/{alert.unitType}</td>
                                <td>
                                  <span className={`badge ${stockStatusColor} text-dark-primary`}>
                                    {alert.alertType}
                                  </span>
                                </td>
                                <td>
                                  <button
                                    className="btn btn-outline-primary btn-sm"
                                    onClick={() => handleUpdateStock(alert)}
                                  >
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
                  
                  {/* Pagination for Stock Alerts */}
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
              </div>
            </div>
          </div>

          {/* </Spinner> */}
          {/* {showAddressPopUp && (
            <AddressModal
              onClose={() => setShowAddressPopup(false)}
              buyerData={SellerDetail}
              title={true}
            />
          )} */}
         <ProductChooseModeModal
        show={showCreationModal}
        onClose={() => {
          setShoeCreationModal(false);
        }}
      />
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

          {/* Update Stock Modal */}
          <UpdateStockModal
            show={showUpdateStockModal}
            product={selectedProduct}
            newStockQuantity={newStockQuantity}
            onStockQuantityChange={setNewStockQuantity}
            onUpdate={handleStockUpdate}
            onClose={handleCloseUpdateModal}
            isLoading={isUpdatingStock}
          />
        </div>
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
