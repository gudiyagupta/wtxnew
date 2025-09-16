'use client';
// third party modules
import { useEffect, useState } from 'react';
import { Button, Modal } from 'react-bootstrap';
import toast, { Toaster } from 'react-hot-toast';
import { useParams, useRouter } from 'next/navigation';
import { Spinner } from '@wtx/shared/ui';
import Link from 'next/link';
// custom
import OrderDataListing from '../../../../data/order_status.json';
import PickupQr from '../../../../components/modal/pickup-qr';
import {
  GET_ORDER_DETAIL,
  GENERATE_RQ_CODE_SELLER,
  UPDATE_ORDER_STATUS,
  CheckOrderStatus,
  UPDATE_PRODUCT_HARVEST_STATUS,
} from '../../../../graphql/queries/order';
import { useMutation, useQuery } from '@apollo/client';
import { formatDate } from 'apps/seller/utils/functions';
import NftSentCard from 'apps/seller/app/(todo)/nft-sent/page';
import NftCardPreview from 'apps/seller/app/(todo)/nft-preview/page';
import OrderDetailModal from '../OrderDetailModal';
import DetailsModal from 'apps/seller/components/modal/DetailsModal';
import AlertModal from 'apps/seller/components/modal/AlertModal';
import { PriceBreakDownCard } from 'apps/seller/components/cards/price-breakdown';
import { trackMixpanelEvent } from 'apps/seller/utils';
import {
  TRACK_ORDER_DETAILS_ASSIGN_TRACKER_CLICKED,
  TRACK_ORDER_DETAILS_MESSAGE_CLICKED,
  TRACK_ORDER_DETAILS_SHOW_QR_CLICKED,
  TRACK_ORDER_DETAILS_TRACKER_DETAILS_CLICKED,
  TRACK_ORDER_DETAILS_VIEW_NFT_CARD_CLICKED,
  TRACK_ORDER_READY_FOR_PICKUP_CLICKED,
} from 'apps/seller/constants';
import AssignedTrackerModal from '../AssignedTrackerModal';
import Cookies from 'js-cookie';
import moment from 'moment';
import ConfirmationModal from 'apps/seller/components/modal/confirmation-modal';
// import { GENERATE_LABEL } from 'apps/seller/graphql/queries';

interface buyerProps {
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  fullName: string;
  phone: string;
}

interface fromDeliveryProps {
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

interface ordeProps {
  id: string;
  orderStatus: string | null;
  orderDate: string;
  orderTotal: string;
  pickupDate: string;
  total: number;
  subTotal: number;
  taxTotal: number;
}

interface orderItemsProps {
  name: string;
  quantity: number;
  image: string;
  unit: string;
  price: number;
}

export default function OrderDetails({ params }: any) {
  const orderStatusData = OrderDataListing;
  const { id } = useParams();
  const [loading, setloading] = useState<boolean>(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const [showNftReceivedCard, setshowNftReceivedCard] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [vanished, setVanished] = useState(false);
  const [initial, setInitial] = useState(false);
  const router = useRouter();
  const [orderItems, setOrderItems] = useState<orderItemsProps>();
  const [showQr, setShowQr] = useState(false);
  const [currentSellerId, setCurrentSellerId] = useState<any>(null);
  const [orderCharges, setOrderCharges] = useState({
    subTotal: 0,
    taxTotal: 0,
    deliveryTotal: 0,
    total: 0,
  });
  const [buyerDetails, setBuyerDetails] = useState<buyerProps>();
  const [generateData, setGenerateData] = useState<any>();
  const [showNft, setShowNft] = useState<boolean>(false);
  const [isLoadingFirst, setIsLoadingFirst] = useState(true);
  const [deliveryAddress, setDeliveryAddress] = useState<fromDeliveryProps>();
  const [orderDetails, setOrderDetails] = useState<any>();
  const [isLoading, setIsLoading] = useState(true);
  const [show, setShow] = useState(false);
  const [currentSeller, setcurrentSeller] = useState<any>(null);
  const [GenerateQRData] = useMutation(GENERATE_RQ_CODE_SELLER);
  const [updateOrderStatus] = useMutation(UPDATE_ORDER_STATUS);
  const [isflyDown, setFlyDown] = useState(true);
  const [isLoadingharvest, setIsLoadingharvest] = useState<boolean>(false);
  const [openharvested, setopenharvested] = useState(false);
  const [isflyUp, setFlyUp] = useState(true);
  const [showOrderDetailsModal, setShowOrderDetailsModal] = useState(false);
  const [openViewDetailsModal, setOpenViewDetailsModal] = useState(false);
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [openAssignedTrackerModal, setOpenAssignedTrackerModal] =
    useState<boolean>(false);
  // const [GenerateLabel, { data: labelData, error }] =
  // useLazyQuery(GENERATE_LABEL);
  const [updateProductHarvestStatus] = useMutation(
    UPDATE_PRODUCT_HARVEST_STATUS
  );
  useEffect(() => {
    const getToken = Cookies.get('userId');
    if (getToken) {
      setcurrentSeller(getToken);
    }
  }, []);

  // get order details by id
  const { data: orderDetailData, refetch: refetchOrderDetails } = useQuery(
    GET_ORDER_DETAIL,
    {
      variables: {
        sellerId: currentSeller,
        orderId: id,
      },
    }
  );

  // api - call every 10s to check updated order status
  const { data: checkOrderData } = useQuery(CheckOrderStatus, {
    pollInterval:
      showQr && orderDetails?.orderStatus === 'READY_FOR_PICKUP_SELLER'
        ? 5000
        : 0,
    variables: {
      orderId: id,
      orderStatus: orderDetails?.orderStatus,
    },
    fetchPolicy: 'network-only',
    skip: !id || !showQr,
  });

  const OrderStatusCheckInfo = checkOrderData?.orderStatusCheck?.data;

  const OrderData = orderDetailData?.getOrderDetailsById?.data;
  useEffect(() => {
    if (orderDetailData) {
      fetchOrder();
    }
  }, [orderDetailData]);

  const fetchOrder = async () => {
    setIsLoading(true);
    try {
      setOrderItems(orderDetailData?.getOrderDetailsById?.data?.item);
      setBuyerDetails(orderDetailData?.getOrderDetailsById?.data?.buyer);
      setDeliveryAddress(
        orderDetailData?.getOrderDetailsById?.data?.pickupAddress
      );
      setOrderDetails(orderDetailData?.getOrderDetailsById?.data);
      setOrderCharges({
        subTotal: orderDetailData?.getOrder?.subTotal ?? 0,
        taxTotal: orderDetailData?.getOrder?.taxTotal ?? 0,
        total: orderDetailData?.getOrder?.total ?? 0,
        deliveryTotal: orderDetailData?.getOrder?.deliveryTotal ?? 0,
      });
      setIsLoading(false);
    } catch (error) {
      console.log('Error Get Order', error);
    }
  };
  const updateHarvestStatusHandler = async () => {
    setIsLoadingharvest(true);
    try {
      const { data } = await updateProductHarvestStatus({
        variables: {
          productId: orderDetails?.item?.id,
          futureHarvestStatus: 'harvested',
        },
      });
      // track mixpanel event

      if (data?.updateProductHarvestStatus?.success) {
        toast.success(data?.updateProductHarvestStatus?.message);
        setTimeout(() => {
          window.location.reload();
        }, 100);
        router.back();
      } else {
        toast.error(data?.updateProductHarvestStatus?.message);
      }
      setIsLoadingharvest(false);
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
      setIsLoadingharvest(false);
    }
  };

  const handleClose = () => {
    setShowQr(false);
  };

  // function to handel 'change status to ready for pickup' button
  const UpdateOrderStstus = async () => {
    // track mixpanel event
    trackMixpanelEvent(TRACK_ORDER_READY_FOR_PICKUP_CLICKED);

    if (orderDetails?.integrityTracker === true) {
      if (
        orderDetails?.trackerData?.isPayed === false ||
        orderDetails?.trackerData === null
      ) {
        toast.error(
          'Integrity tracker is required, please add tracker to update the status'
        );
        return;
      } else if (orderDetails?.trackerData?.trackerRequired) {
        if (orderDetails?.trackerList === null) {
          toast.error('Trackers are not assigned yet');
          return;
        }
        if (
          orderDetails?.trackerList?.length !==
          parseInt(orderDetails?.trackerData?.trackerRequired)
        ) {
          toast.error(
            `Total number of ${orderDetails?.trackerData?.trackerRequired} tracker must be assigned before update status`
          );
          return;
        }
      }
    }

    setStatusLoading(true);
    try {
      const { data } = await updateOrderStatus({
        variables: {
          poId: id,
        },
      });
      if (data?.updateOrderStatus?.success) {
        toast.success(data?.updateOrderStatus?.message);
        window.location.href = '/app/order';
      } else {
        toast.error(data?.updateOrderStatus?.message);
      }
      setStatusLoading(false);
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
      setStatusLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchOrder();
    }
  }, []);

  useEffect(() => {
    if (orderDetails && orderDetails?.orderStatus === 'OPEN') {
      setTimeout(() => {
        setShowAlertModal(true);
      }, 1000);
    }
  }, [orderDetails]);

  useEffect(() => {
    const getToken = Cookies.get('userId');
    if (getToken) {
      setCurrentSellerId(getToken);
    }
  }, []);
  let toastId: any;
  const generateQrCodeHandler = async () => {
    // track mixpanel event
    trackMixpanelEvent(TRACK_ORDER_DETAILS_SHOW_QR_CLICKED);

    setloading(true);
    toastId = toast.loading('Nft generating');
    try {
      const { data } = await GenerateQRData({
        variables: {
          poId: id,
        },
      });
      if (data?.generateQRData?.success) {
        toast.success(data?.generateQRData?.message);
        setGenerateData(data?.generateQRData?.data);
        setTimeout(() => {
          setShowQr(true);
        }, 3000);
        toast.dismiss(toastId);
      } else {
        toast.error(data?.generateQRData?.message);
        toast.dismiss(toastId);
      }
      setloading(false);
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
      setloading(false);
      toast.dismiss(toastId);
    }
  };
  const handleClick = () => {
    if (!flipped) {
      setFlipped(true);
    }
  };

  const handleUpdate = () => {
    setshowNftReceivedCard(false);
    refetchOrderDetails();
  };

  // function to handle view card preview
  const handleViewCardClick = () => {
    // track mixpanel event
    trackMixpanelEvent(TRACK_ORDER_DETAILS_VIEW_NFT_CARD_CLICKED);

    if (isLoadingFirst) {
      const toastId = toast.loading('Loading..');
      setTimeout(() => {
        setShowNft(true);
        toast.dismiss(toastId);
        setIsLoadingFirst(false);
      }, 3000);
    } else {
      setShowNft(true);
    }
  };

  // function to handle view details of tracker
  const handleViewDetailsClick = () => {
    setOpenViewDetailsModal(true);
    // track mixpanel event
    trackMixpanelEvent(TRACK_ORDER_DETAILS_TRACKER_DETAILS_CLICKED);
  };

  useEffect(() => {
    if (
      OrderStatusCheckInfo?.orderStatus === 'IN_TRANSIT_PPD' ||
      OrderStatusCheckInfo?.orderStatus === 'IN_TRANSIT'
    ) {
      // close QR modal
      if (showQr) handleClose();

      // show card animation
      setFlyDown(false);
      setshowNftReceivedCard(true);
      setFlyUp(true);
      setTimeout(() => {
        setFlyUp(false);
        setshowNftReceivedCard(false);
        refetchOrderDetails();
      }, 500);
    }
  }, [OrderStatusCheckInfo]);
  // const handleGenerateLabel = () => {
  //   GenerateLabel({
  //     variables: {
  //       poId: id,
  //     },
  //   });
  // };
  return (
    <>
      <Toaster />
      <div className="text-end py-5">
        {(orderDetails?.orderStatus === 'IN_TRANSIT' ||
          orderDetails?.orderStatus === 'IN_TRANSIT_PPD' ||
          orderDetails?.orderStatus === 'PROCESSING' ||
          orderDetails?.orderStatus === 'DELIVERED' ||
          orderDetails?.orderStatus === 'READY_FOR_PICKUP_PPD') && (
          <button
            className="btn btn-outline-dark sub_button mx-4"
            onClick={() => {
              window.location.href = `/app/order/track-order/${id}`;
              // GTI
              // routerr.push(`/app/order/track-order/${id}`);
            }}
          >
            Track your order
          </button>
        )}

        <button
          className="btn btn-dark"
          onClick={() => router.push('/app/order')}
        >
          Back
        </button>
      </div>

      <Spinner show={isLoading}>
       <div className="row">
  <div className="col-xl-12 col-12 mb-5">
    <div className="card h-100 card-lg">
      <div className="card-body p-6">
        <>
          {/* Order Header */}
          <div className="d-flex flex-column flex-md-row justify-content-between">
            {/* Order Info + Status */}
            <div className="d-flex flex-column flex-sm-row mb-3 mb-md-0">
              <div className="d-block">
                <h2 className="mb-0">
                  Order ID: {orderDetails?.id ? orderDetails?.id : ''}
                </h2>
                <h6 className="mt-2">
                  Ref. RFQ ID: {OrderData?.sellerPo?.rfqId}
                </h6>
              </div>
              <div className="ms-sm-3 mt-2 mt-sm-0">
                <span
                  className={`${
                    orderStatusData?.data?.find(
                      (data: any) =>
                        data?.orderStatus === orderDetails?.orderStatus &&
                        data?.order_css
                    )?.order_css
                  }`}
                >
                  {
                    orderStatusData?.data?.find(
                      (data: any) =>
                        data?.orderStatus === orderDetails?.orderStatus &&
                        data?.order_css
                    )?.search_value
                  }
                </span>
                {orderDetails?.isSampleOrder && (
                  <span className="badge bg-light text-dark ms-2">
                    Sample Product
                  </span>
                )}
              </div>
            </div>

                    {/* order option buttons */}
                    <div className="d-flex flex-column align-items-end">
                      {orderDetails?.isFutureHarvest &&
                        orderDetails?.futureHarvestStatus !== 'harvested' && (
                          <button
                            className="btn btn-outline-dark sub_button pb-2 mb-2"
                            onClick={() => {
                              setopenharvested(true);
                            }}
                          >
                            <>Mark As Harvested</>
                          </button>
                        )}
                      {/* Change Status Button */}
                      {orderDetails?.orderStatus === 'OPEN' && (
                        <>
                          <button
                            className="btn btn-danger rounded me-1 mb-2"
                            onClick={UpdateOrderStstus}
                          >
                            {!statusLoading ? (
                              <>{'Change Status to Ready for Pick Up'}</>
                            ) : (
                              <>
                                <span
                                  className="spinner-border spinner-border-sm loader-btn"
                                  role="status"
                                  aria-hidden="true"
                                ></span>
                                <span className="sr-only"> Loading...</span>
                              </>
                            )}
                          </button>
                        </>
                      )}

                      {/* Message Button */}
                      {orderDetails?.orderStatus ===
                        'READY_FOR_PICKUP_SELLER' && (
                        <button
                          className="btn btn-outline-dark sub_button pb-2 mb-2"
                          onClick={() => {
                            if (orderDetails?.buyerId) {
                              localStorage.setItem(
                                'mDetails',
                                JSON.stringify({
                                  buyerId: orderDetails?.buyerId,
                                  name: orderDetails?.buyer?.fullName,
                                  image: orderDetails?.item?.buyerImage,
                                })
                              );
                              router.push('/app/message');
                              // track mixpanel event
                              trackMixpanelEvent(
                                TRACK_ORDER_DETAILS_MESSAGE_CLICKED
                              );
                            } else {
                              toast.error('Buyer ID not found');
                            }
                          }}
                        >
                          Message for Pickup Seller
                        </button>
                      )}

                      {OrderData?.trackerData &&
                        OrderData?.trackerData?.isPayed === true && (
                          <>
                            {/* Tracker Order Button */}
                            <button
                              className="btn btn-outline-dark sub_button pb-2 mb-2 cursor-default opacity-100"
                              disabled
                            >
                              Tracker Order Placed
                            </button>

                            {/* View Details  */}
                            <div
                              className="link_button view-link cursor-pointer"
                              onClick={handleViewDetailsClick}
                            >
                              View Details
                            </div>
                          </>
                        )}
                    </div>
                  </div>
                  <div className="mt-8">
                    <div className="row">
                      {/* Customer Details */}
                      <div className="col-lg-4 col-md-4 col-12">
                        <div className="mb-6">
                          <h6>Customer Details</h6>
                          <p className="mb-1 lh-lg">
                            {buyerDetails?.fullName && buyerDetails?.fullName}
                            <br />
                            {buyerDetails?.email && buyerDetails?.email}
                            <br />
                            {buyerDetails?.phone && buyerDetails?.phone}
                          </p>
                        </div>
                      </div>

                      {/* Pickup By & From */}
                      <div className="col-lg-4 col-md-4 col-12">
                        <div className="mb-6">
                          <h6>Pickup By & From</h6>
                          <p className="mb-1 lh-lg">
                            {/* need the ba update for these fields */}
                            {orderDetails?.transportedBy === 'PPD' && (
                              <>
                                PPD -{' '}
                                <span className="text-dark">
                                  {orderDetails?.ppd?.registeredBusinessName ||
                                    'N/A'}
                                </span>
                                <br />
                              </>
                            )}
                            {/* Driver */}
                            {orderDetails?.ppd && orderDetails?.driverData && (
                              <>
                                Driver -{' '}
                                <span className="text-dark">
                                  {orderDetails?.driverData?.phone}
                                </span>
                                <br />
                              </>
                            )}
                            {/* logistics */}
                            {orderDetails?.transportedBy && (
                              <>
                                Logistics -{' '}
                                <span className="text-dark">
                                  {orderDetails?.transportedBy || 'N/A'}
                                </span>
                                <br />
                              </>
                            )}
                            Pick up Address -{' '}
                            <span className="text-dark">
                              {orderDetails?.pickupAddress?.addressLine1 &&
                                orderDetails?.pickupAddress?.addressLine1}
                              {orderDetails?.pickupAddress?.addressLine2 &&
                                `, ${orderDetails?.pickupAddress?.addressLine2}`}
                              {orderDetails?.pickupAddress?.city &&
                                `, ${orderDetails?.pickupAddress?.city}`}
                              {orderDetails?.pickupAddress?.state &&
                                `, ${orderDetails?.pickupAddress?.state}`}
                              {orderDetails?.pickupAddress?.country &&
                                `, ${orderDetails?.pickupAddress?.country}`}
                              {orderDetails?.pickupAddress?.pincode &&
                                ` - ${orderDetails?.pickupAddress?.pincode}`}
                            </span>
                            <br />
                            Pickup date & time -{' '}
                            <span className="text-dark">
                              {orderDetails?.pickupDate
                                ? formatDate(OrderData?.pickupDate)
                                : 'N/A'}
                            </span>
                            <br />
                          </p>
                        </div>
                      </div>

                      {/* Order Details */}
                      <div className="col-lg-4 col-md-4 col-12">
                        <div className="mb-6">
                          <h6>Order Details</h6>
                          <p className="mb-1 lh-lg">
                            Order ID:{' '}
                            <span className="text-dark">
                              {orderDetails?.id ? `${orderDetails?.id}` : ''}
                            </span>
                            <br />
                            Order Date:{' '}
                            <span className="text-dark">
                              {orderDetails?.createdAt
                                ? formatDate(orderDetails?.createdAt)
                                : 'N/A'}
                            </span>
                            <br />
                            Order Total:{' '}
                            <span className="text-dark">
                              {orderDetails?.total
                                ? `$${orderDetails.total.toFixed(2)}`
                                : 'N/A'}
                            </span>
                            <br />
                            Integrity Tracker Required:{' '}
                            <span className="text-dark">
                              {orderDetails?.integrityTracker ? 'Yes' : 'No'}
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Logistics Label */}

                  {orderDetails?.shipmentDetails !== null && (
                    <>
                      <span
                        className="spinner-border spinner-border-sm loader-btn"
                        role="status"
                        aria-hidden="true"
                      ></span>
                      <span className="sr-only"> Loading...</span>
                    </>
                  )}
                </button>
              )}

              {/* Message Button */}
              {orderDetails?.orderStatus === 'READY_FOR_PICKUP_SELLER' && (
                <button
                  className="btn btn-outline-dark sub_button"
                  onClick={() => {
                    if (orderDetails?.buyerId) {
                      localStorage.setItem(
                        'mDetails',
                        JSON.stringify({
                          buyerId: orderDetails?.buyerId,
                          name: orderDetails?.buyer?.fullName,
                          image: orderDetails?.item?.buyerImage,
                        })
                      );
                      router.push('/app/message');
                      trackMixpanelEvent(
                        TRACK_ORDER_DETAILS_MESSAGE_CLICKED
                      );
                    } else {
                      toast.error('Buyer ID not found');
                    }
                  }}
                >
                  Message for Pickup Seller
                </button>
              )}

              {/* Tracker Buttons */}
              {OrderData?.trackerData &&
                OrderData?.trackerData?.isPayed === true && (
                  <>
                    <button
                      className="btn btn-outline-dark sub_button cursor-default opacity-100"
                      disabled
                    >
                      Tracker Order Placed
                    </button>

                    <div
                      className="link_button view-link cursor-pointer"
                      onClick={handleViewDetailsClick}
                    >
                      View Details
                    </div>

                    {/* Current Owner */}
                    <div className="col-4">
                      <h6 className="m-auto">
                        Current Owner -{' '}
                        {orderDetails?.nftDetails?.nftHolder === 'PPD_Driver'
                          ? 'PPD Driver'
                          : orderDetails?.nftDetails?.nftHolder ===
                              'TRANSX_DRIVER' ||
                            orderDetails?.nftDetails?.nftHolder ===
                              'TRANSX_Driver'
                          ? 'GOX Driver'
                          : orderDetails?.nftDetails?.nftHolder || 'N/A'}
                      </h6>
                    </div>

                    {/* Tracker Order Button */}
                    {OrderData?.trackerData &&
                      OrderData?.trackerData?.isPayed === true && (
                        <div className="col-4">
                          <button
                            className={`btn ${
                              OrderData?.trackerList?.length
                                ? 'btn-primary'
                                : 'btn-danger'
                            } pb-2 mb-2`}
                            onClick={() => {
                              // open assigned tracker details popup
                              if (OrderData?.trackerList?.length) {
                                setOpenAssignedTrackerModal(true);
                              } else {
                                // track mixpanel event
                                trackMixpanelEvent(
                                  TRACK_ORDER_DETAILS_ASSIGN_TRACKER_CLICKED
                                );
                                toast.error(
                                  'Please switch to mobile app to assign trackers'
                                );
                              }
                            }}
                          >
                            {OrderData?.trackerList?.length
                              ? 'Assigned Tracker Details'
                              : 'Assign Trackers'}
                          </button>
                        </div>
                      )}
                  </div>
                </>
              </div>

              <div className="row">
                <div className="col-12">
                  <div className="table-responsive">
                    {/* Table */}
                    <table className="table mb-0 text-nowrap table-centered">
                      {/* Table Head */}
                      <thead className="bg-light">
                        <tr>
                          <th>Products</th>
                          <th>Listing Type</th>
                          {orderDetails?.isFutureHarvest && <th>Status</th>}
                          {orderDetails?.isFutureHarvest && (
                            <th>Ready Date Range</th>
                          )}
                          <th>Price</th>
                          <th>Quantity</th>
                          <th>Total</th>
                        </tr>
                      </thead>

                      {/* tbody */}
                      <tbody>
                        <tr key={orderItems?.name}>
                          {/* Product */}
                          <td>
                            <a href="#" className="text-inherit">
                              <div className="d-flex align-items-center">
                                <div>
                                  <img
                                    alt="order-image"
                                    src={orderItems?.image}
                                    className="icon-shape icon-lg"
                                  />
                                </div>
                                <div className="ms-lg-4 mt-2 mt-lg-0">
                                  <h5 className="mb-0 h6">
                                    {orderItems?.name}
                                  </h5>
                                </div>
                              </div>
                            </a>
                          </td>

                          {/* Listing type */}
                          <td>
                            <span className="text-body">
                              {orderDetails?.isFutureHarvest
                                ? 'Future Listing'
                                : 'Current Listing'}
                            </span>
                          </td>

                          {/* Show only if future harvest */}
                          {orderDetails?.isFutureHarvest && (
                            <td>
                              <span className="text-body">
                                {orderDetails?.futureHarvestStatus}
                              </span>
                            </td>
                          )}
                          {orderDetails?.isFutureHarvest && (
                            <td>
                              <span className="text-body">
                                {`${moment(
                                  orderDetails?.futureHarvestDateRange
                                    ?.startDate
                                ).format('DD/MM/YYYY')} - ${moment(
                                  orderDetails?.futureHarvestDateRange?.endDate
                                ).format('DD/MM/YYYY')}`}
                              </span>
                            </td>
                          )}

                          {/* Price */}
                          <td>
                            <span className="text-body">
                              ${orderItems?.price?.toFixed(2)}
                            </span>
                          </td>

                          {/* Quantity */}
                          <td>
                            {orderItems?.quantity}
                            <span> {orderItems?.unit}</span>
                          </td>

                          {/* Total */}
                          <td>
                            $
                            {(
                              (orderItems?.quantity ?? 0) *
                              (orderItems?.price ?? 0)
                            )?.toFixed(2)}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
              <PriceBreakDownCard
                orderType="primary"
                IntegrityTracker={orderDetails?.integrityTracker}
                TrackerFee={orderDetails?.trackerFee}
                platformFee={orderDetails?.paymentFees}
                trackerCost={orderDetails?.trackerData?.trackerCost}
                total={orderDetails?.total}
                orderAmoount={orderDetails?.subTotal}
              />
            </div>
          </div>

          {/* Order Info Section */}
          <div className="mt-8">
            <div className="row">
              {/* Customer Details */}
              <div className="col-lg-4 col-md-6 col-12 mb-4">
                <h6>Customer Details</h6>
                <p className="mb-1 lh-lg">
                  {buyerDetails?.fullName && buyerDetails?.fullName}
                  <br />
                  {buyerDetails?.email && buyerDetails?.email}
                  <br />
                  {buyerDetails?.phone && buyerDetails?.phone}
                </p>
              </div>

              {/* Pickup By & From */}
              <div className="col-lg-4 col-md-6 col-12 mb-4">
                <h6>Pickup By & From</h6>
                <p className="mb-1 lh-lg">
                  {orderDetails?.transportedBy === 'PPD' && (
                    <>
                      PPD -{' '}
                      <span className="text-dark">
                        {orderDetails?.ppd?.registeredBusinessName || 'N/A'}
                      </span>
                      <br />
                    </>
                  )}
                  {orderDetails?.ppd && orderDetails?.driverData && (
                    <>
                      Driver -{' '}
                      <span className="text-dark">
                        {orderDetails?.driverData?.phone}
                      </span>
                      <br />
                    </>
                  )}
                  {orderDetails?.transportedBy && (
                    <>
                      Logistics -{' '}
                      <span className="text-dark">
                        {orderDetails?.transportedBy || 'N/A'}
                      </span>
                      <br />
                    </>
                  )}
                  Pick up Address -{' '}
                  <span className="text-dark text-wrap">
                    {orderDetails?.pickupAddress?.addressLine1 &&
                      orderDetails?.pickupAddress?.addressLine1}
                    {orderDetails?.pickupAddress?.addressLine2 &&
                      `, ${orderDetails?.pickupAddress?.addressLine2}`}
                    {orderDetails?.pickupAddress?.city &&
                      `, ${orderDetails?.pickupAddress?.city}`}
                    {orderDetails?.pickupAddress?.state &&
                      `, ${orderDetails?.pickupAddress?.state}`}
                    {orderDetails?.pickupAddress?.country &&
                      `, ${orderDetails?.pickupAddress?.country}`}
                    {orderDetails?.pickupAddress?.pincode &&
                      ` - ${orderDetails?.pickupAddress?.pincode}`}
                  </span>
                  <br />
                  Pickup date & time -{' '}
                  <span className="text-dark">
                    {orderDetails?.pickupDate
                      ? formatDate(OrderData?.pickupDate)
                      : 'N/A'}
                  </span>
                </p>
              </div>

              {/* Order Details */}
              <div className="col-lg-4 col-md-6 col-12 mb-4">
                <h6>Order Details</h6>
                <p className="mb-1 lh-lg">
                  Order ID:{' '}
                  <span className="text-dark">
                    {orderDetails?.id ? `${orderDetails?.id}` : ''}
                  </span>
                  <br />
                  Order Date:{' '}
                  <span className="text-dark">
                    {orderDetails?.createdAt
                      ? formatDate(orderDetails?.createdAt)
                      : 'N/A'}
                  </span>
                  <br />
                  Order Total:{' '}
                  <span className="text-dark">
                    {orderDetails?.total
                      ? `$${orderDetails.total.toFixed(2)}`
                      : 'N/A'}
                  </span>
                  <br />
                  Integrity Tracker Required:{' '}
                  <span className="text-dark">
                    {orderDetails?.integrityTracker ? 'Yes' : 'No'}
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Logistics Label */}
          {orderDetails?.shipmentDetails?.labelDownload?.pdf && (
            <div className="mb-3">
              <div className="row">
                <div className="d-flex align-items-center">
                  <h5 className="mb-0">
                    Logistics Label:{' '}
                    <span>
                      <Link
                        href={
                          orderDetails?.shipmentDetails?.labelDownload?.pdf || ''
                        }
                        className="fs-6 order-history-link"
                        target="_blank"
                      >
                        Click here to view
                      </Link>
                    </span>
                  </h5>
                </div>
              </div>
            </div>
          )}

          {/* NFT / Owner / Tracker Row */}
          <div className="row align-items-center text-center text-md-start">
            <div className="col-md-4 col-12 mb-3 mb-md-0">
              <h6>
                NFT Card -{' '}
                <span
                  className="link_button view-link mt-1 cursor-pointer"
                  onClick={handleViewCardClick}
                >
                  View Card
                </span>
              </h6>
            </div>
            <div className="col-md-4 col-12 mb-3 mb-md-0">
              <h6>
                Current Owner -{' '}
                {orderDetails?.nftDetails?.nftHolder === 'PPD_Driver'
                  ? 'PPD Driver'
                  : orderDetails?.nftDetails?.nftHolder === 'TRANSX_DRIVER' ||
                    orderDetails?.nftDetails?.nftHolder === 'TRANSX_Driver'
                  ? 'GOX Driver'
                  : orderDetails?.nftDetails?.nftHolder || 'N/A'}
              </h6>
            </div>
            {OrderData?.trackerData &&
              OrderData?.trackerData?.isPayed === true && (
                <div className="col-md-4 col-12">
                  <button
                    className={`btn ${
                      OrderData?.trackerList?.length
                        ? 'btn-primary'
                        : 'btn-danger'
                    }`}
                    onClick={() => {
                      if (OrderData?.trackerList?.length) {
                        setOpenAssignedTrackerModal(true);
                      } else {
                        trackMixpanelEvent(
                          TRACK_ORDER_DETAILS_ASSIGN_TRACKER_CLICKED
                        );
                        toast.error(
                          'Please switch to mobile app to assign trackers'
                        );
                      }
                    }}
                  >
                    {OrderData?.trackerList?.length
                      ? 'Assigned Tracker Details'
                      : 'Assign Trackers'}
                  </button>
                </div>
              )}
          </div>
        </>
      </div>

      {/* Products Table */}
      <div className="row">
        <div className="col-12">
          <div className="table-responsive">
            <table className="table mb-0 text-nowrap text-wrap table-centered">
              <thead className="bg-light">
                <tr>
                  <th>Products</th>
                  <th>Price</th>
                  <th>Quantity</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                <tr key={orderItems?.name}>
                  <td>
                    <a href="#" className="text-inherit">
                      <div className="d-flex align-items-center gap-3">
                        <div>
                          <img
                            alt="order-image"
                            src={orderItems?.image}
                            className="icon-shape icon-lg"
                          />
                        </div>
                        <div className="ms-lg-4 mt-2 mt-lg-0">
                          <h5 className="mb-0 h6">{orderItems?.name}</h5>
                        </div>
                      </div>
                    </a>
                  </td>
                  <td>
                    <span className="text-body">
                      ${orderItems?.price?.toFixed(2)}
                    </span>
                  </td>
                  <td>
                    {orderItems?.quantity}
                    <span> {orderItems?.unit}</span>
                  </td>
                  <td>
                    $
                    {(
                      (orderItems?.quantity ?? 0) *
                      (orderItems?.price ?? 0)
                    )?.toFixed(2)}
                  </td>
                </tr>
                <tr>
                  <td className="border-bottom-0 pb-2">
                    {orderDetails?.orderStatus ===
                      'READY_FOR_PICKUP_SELLER' && (
                      <button
                        className="btn btn-secondary"
                        disabled={loading}
                        onClick={() => generateQrCodeHandler()}
                      >
                        {!loading ? (
                          'Show QR for Pickup'
                        ) : (
                          <>
                            <span
                              className="spinner-border spinner-border-sm loader-btn"
                              role="status"
                              aria-hidden="true"
                            ></span>
                            <span className="sr-only"> Loading...</span>
                          </>
                        )}
                      </button>
                    )}
                  </td>
                  <td className="border-bottom-0 pb-2" />
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Price Breakdown */}
      <PriceBreakDownCard
        orderType="primary"
        IntegrityTracker={orderDetails?.integrityTracker}
        TrackerFee={orderDetails?.trackerFee}
        platformFee={orderDetails?.paymentFees}
        trackerCost={orderDetails?.trackerData?.trackerCost}
        total={orderDetails?.total}
        orderAmoount={orderDetails?.subTotal}
      />
    </div>
  </div>
</div>


        {showQr && (
          <PickupQr onClose={handleClose} generateData={generateData} />
        )}
        <Modal centered size="sm" show={show} onHide={() => setShow(false)}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              // updateOrderfn();
            }}
          >
            <Modal.Header>
              <Modal.Title className="mx-auto">Are you Sure ?</Modal.Title>
            </Modal.Header>
            <Modal.Footer className="d-flex justify-content-center ">
              <Button variant="light" onClick={() => setShow(false)}>
                No
              </Button>
              <Button type="submit"> Yes</Button>
            </Modal.Footer>
          </form>
        </Modal>
        {showNft && (
          <NftCardPreview
            order={OrderData}
            onClose={() => setShowNft(false)}
            handleQRClick={(e: any) => {
              e.preventDefault();
              e.stopPropagation();
              setShowOrderDetailsModal(true);
            }}
          />
        )}
        {showNftReceivedCard && (
          <NftSentCard
            flipped={flipped}
            setFlipped={setFlipped}
            vanished={vanished}
            setVanished={setVanished}
            initial={initial}
            setInitial={setInitial}
            handleClick={handleClick}
            order={OrderData}
            setshowNftReceivedCard={setshowNftReceivedCard}
            isfly={isflyDown}
            isflyUp={isflyUp}
            handleUpdate={handleUpdate}
          />
        )}
        {openharvested && (
          <ConfirmationModal
            title="Update Harvest Status"
            subtitle="Are you sure you want to update the harvest status"
            btnName1="Yes"
            btnName2="No"
            onClose={() => setopenharvested(false)}
            loading={loading}
            successHandler={() => {
              // addBankHandler();
              updateHarvestStatusHandler();
            }}
          />
        )}

        {/* popup shows on click QR of card preview */}
        {showOrderDetailsModal && (
          <OrderDetailModal
            orderDetails={OrderData}
            onClose={() => setShowOrderDetailsModal(false)}
          />
        )}

        {/* view details of tracker order */}
        {openViewDetailsModal && (
          <DetailsModal
            title="Tracker Order Details"
            OrderData={OrderData}
            onClose={() => setOpenViewDetailsModal(false)}
          />
        )}

        {/* alert modal for open order */}
        {showAlertModal && (
          <AlertModal
            successHandler={() => {
              setShowAlertModal(false);
            }}
            title="Attention"
            subtitle={`The Order Status for Order ID ${orderDetails?.id} is "OPEN". Please turn it to "Ready For Pick Up" to enter the supply chain flow.`}
            note="Note: You need to assign the Trackers before you update the order status if Trackers are required in this order."
            btnName="I understand"
          />
        )}

        {/* Assigned tracker details */}
        {openAssignedTrackerModal && (
          <AssignedTrackerModal
            handleClose={() => setOpenAssignedTrackerModal(false)}
            trackerList={orderDetails?.trackerList}
            orderId={id}
          />
        )}
      </Spinner>
    </>
  );
}
