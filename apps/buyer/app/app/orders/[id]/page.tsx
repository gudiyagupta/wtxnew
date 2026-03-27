'use client';
import { useEffect, useState } from 'react';
import { useLazyQuery, useQuery, useMutation } from '@apollo/client';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Spinner } from '@wtx/shared/ui';
import Link from 'next/link';
import moment from 'moment';
import { toast } from 'react-hot-toast';

// Static imports
import {
  DELETE_SECONDARY_ORDER,
  GENERATE_LABEL,
  GET_ORDER_DETAILS,
  SECONDARY_ORDER_DETAIL,
} from '../../../../graphql/queries';
import newsubOrderData from '../../../../data/sub_order_history.json';
import AddReview from '../add-review';
import QRCodeModal from '../../../../components/modal/qr-code-modal';
import NftCardPreview from 'apps/buyer/app/(todo)/nft-preview/page';
import NftReceivedCard from 'apps/buyer/app/(todo)/nft-received/page';
import OrderDetailModal from '../OrderDetailModal';
import viewIcon from '../../../../assets/eyeIcon.png';
import {
  formatDate,
  formatDecimalPrice,
  formattedAddress,
  getThirdPartyList,
  ThirdPartyTrackingURL,
  TransxStatusType,
} from 'apps/buyer/utils/functions';
import {
  UPDATE_ORDER_STATUS,
  GENERATE_BUYER_QR,
  UPDATE_ONHOLD_STATUS,
} from 'apps/buyer/graphql/queries/order';
import ViewQRModal from 'apps/buyer/components/modal/ViewQRModal';
import ConfirmationModal from 'apps/buyer/components/modal/confirmation-modal';
import { initializeSocketListeners } from 'apps/buyer/utils/SocketData';
import { socket } from 'apps/buyer/utils/socket';
import { useSocketHook } from 'apps/buyer/utils/useSocketHook';
import {
  BUYER_ORDER_HISTORY_DELETE_SECONDARY_ORDER,
  BUYER_ORDER_HISTORY_GOX_PURCHASE_ORDER,
  BUYER_ORDER_HISTORY_PPD_PURCHASE_ORDER,
  BUYER_ORDER_HISTORY_PRIMARY_ORDER_ADD_REVIEW,
  BUYER_ORDER_HISTORY_PRIMARY_ORDER_CHANGE_STATUS,
  BUYER_ORDER_HISTORY_PRIMARY_ORDER_GENERATE_LABEL,
  BUYER_ORDER_HISTORY_SECONDARY_ORDER_ARRANGE_LOGISTICS,
  BUYER_ORDER_HISTORY_SECONDARY_ORDER_PLACE_BID_AGAIN,
  BUYER_ORDER_HISTORY_SECONDARY_ORDER_RAISE_GOX_RFQ,
  BUYER_ORDER_HISTORY_SECONDARY_ORDER_RELIST,
  BUYER_ORDER_HISTORY_SELLER_PURCHASE_ORDER,
  BUYER_ORDER_HISTORY_VIEW_PRIMARY_NFTCARD_DETAIL,
  BUYER_ORDER_HISTORY_VIEW_PRIMARY_TRACKORDER_DETAIL,
} from 'apps/buyer/constants/mix_panel_constant';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { PriceBreakDownCard } from 'apps/buyer/components/cards/price-breakdown';
import Cookies from 'js-cookie';
import { useConvertedPrice } from 'apps/buyer/utils/currency';

type Props = {
  params: { id: string };
  searchParams: { [key: string]: string | string[] | undefined };
};

export default function Id({ params }: Props) {
  const pathName = usePathname();
  const [openModal, SetOpenModel] = useState<any>(null);
  const [showNft, setShowNft] = useState<boolean>(false);
  const [openQRModal, setOpenQRModal] = useState<boolean>(false);
  const [showNftReceivedCard, setshowNftReceivedCard] = useState(false);
  const [flipped, setFlipped] = useState(true);
  const [order, setOrder] = useState<any>();
  const [acceptOpen, setAcceptOpen] = useState(false);
  const [vanished, setVanished] = useState(false);
  const [initial, setInitial] = useState(false);
  const [isflyDown, setFlyDown] = useState(true);
  const [isLoadingFirst, setIsLoadingFirst] = useState(true);

  const [showOrderDetailsModal, setShowOrderDetailsModal] = useState(false);

  // QR states
  const [showQrModal, setShowQrModal] = useState(false);
  const [generateData, setGenerateData] = useState<any>();
  const [userId, setUserId] = useState('');

  const searchParams = useSearchParams();
  useSocketHook(pathName);
  const router = useRouter();
  const orderId: any = params.id;
  const PoType = searchParams.get('PoType');

  // b2b apis
  const [updateOrderStatusAction] = useMutation(UPDATE_ORDER_STATUS);
  const [updateOrder] = useMutation(UPDATE_ONHOLD_STATUS);
  const [generateBuyerQRAction] = useMutation(GENERATE_BUYER_QR);
  const [deleteOrder] = useMutation(DELETE_SECONDARY_ORDER);
  useEffect(() => {
    // Fetch userid
    const userid = Cookies.get('userId') || '';
    setUserId(userid);
  }, []);
  const {
    data,
    loading,
    refetch: refetchOrderDetails,
  } = PoType === 'Secondary'
      ? useQuery(SECONDARY_ORDER_DETAIL, {
        variables: {
          secondaryOrderDetailsForBuyerId: orderId.toString(),
        },
      })
      : useQuery(GET_ORDER_DETAILS, {
        variables: {
          getOrderId: orderId.toString(),
        },
      });

  // const [GenerateLabel, { data: labelData, error }] =
  //   useLazyQuery(GENERATE_LABEL);
  const [GenerateLabel, { data: labelData, error }] = useLazyQuery(
    GENERATE_LABEL,
    {
      onCompleted: (labelData) => {
        if (labelData?.generateLabel?.success) {
          toast.success(labelData?.generateLabel?.message);
        } else {
          toast.error(labelData?.generateLabel?.message);
        }
      },
      onError: () => {
        toast.error('Failed to generate label');
      },
    }
  );
  useEffect(() => {
    if (data) {
      setOrder(
        PoType === 'Secondary'
          ? data?.SecondaryOrderDetailsForBuyer?.data
          : data?.getOrder?.data
      );
    }
  }, [data]);
  const getOrderStatus = () => {
    switch (order?.orderStatus) {
      case 'PAYMENT_INITIATED':
        return { name: 'Payment Initiated', class: 'status_open' };
      case 'PAYMENT_FAILED':
        return { name: 'Payment Failed', class: 'status_open' };
      case 'OPEN':
        return { name: 'Open', class: 'status_open' };
      case 'READY_FOR_PICKUP_PPD':
        return { name: 'Ready for pickup ppd', class: 'status_pickup' };
      case 'READY_FOR_PICKUP_SELLER':
        return { name: 'Ready for pickup seller', class: 'status_pickup' };
      case 'READY_FOR_PICKUP_BUYER':
        return { name: 'Ready for pickup buyer', class: 'status_pickup' };
      case 'PROCESSING':
        return { name: 'processing', class: 'status_open' };
      case 'PROCESS':
        return { name: 'process', class: 'status_open' };
      case 'ON_HOLD':
        return { name: 'On Hold', class: 'status_open' };
      case 'IN_TRANSIT_PPD':
        return { name: 'In transit ppd', class: 'status_transnit' };
      case 'IN_TRANSIT':
        return { name: 'In transit', class: 'status_transnit' };
      case 'DELIVERED':
        return { name: 'Delivered', class: 'status_delivered' };
      case 'RETURNED':
        return { name: 'Returned', class: 'status_returned' };
      case 'CANCELLED':
        return { name: 'Cancelled', class: 'status_returned' };
      default:
        return;
    }
  };
  const handleGenerateLabel = () => {
    GenerateLabel({
      variables: {
        poId: orderId.toString(),
      },
    });
    trackMixpanelEvent(BUYER_ORDER_HISTORY_PRIMARY_ORDER_GENERATE_LABEL, {
      poId: orderId.toString(),
    });
  };
  const handleClick = () => {
    if (!flipped) {
      setFlipped(true);
    }
  };

  // function to handle view card preview
  const handleViewCardClick = () => {
    trackMixpanelEvent(BUYER_ORDER_HISTORY_VIEW_PRIMARY_NFTCARD_DETAIL);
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
  const { convertPrice } = useConvertedPrice();
  // function to handle ready for pickup buyer
  const handleReadyForPickUpBuyer = async (id: string) => {
    if (!id) {
      toast.error('Order ID is required');
      return;
    }
    // api call - change order status open to ready to pickup buyer
    const { data } = await updateOrderStatusAction({
      variables: {
        poId: id,
      },
    });

    // handle response
    if (!data.updateOrderStatus.success)
      toast.error(data?.updateOrderStatus?.message);
    else {
      toast.success(data?.updateOrderStatus?.message);
      // refetch order details
      refetchOrderDetails();
    }
  };
  const handleOnholdStatus = async (id: string, status: string) => {
    if (!id) {
      toast.error('Order ID is required');
      return;
    }
    // api call - change order status onhold to open and open to processing
    const { data } = await updateOrder({
      variables: {
        input: {
          id: id,
          orderStatus: status,
        },
      },
    });

    // handle response
    if (!data.updateOrder.success) toast.error(data?.updateOrder?.message);
    else {
      toast.success('Status Updated Successfully');
      // refetch order details
      refetchOrderDetails();
    }
  };
  const handleDeleteOrder = async () => {
    try {
      const { data } = await deleteOrder({
        variables: {
          deleteOrderId: orderId,
        },
      });
      if (data?.deleteOrder?.success) {
        toast.success(data?.deleteOrder?.message);
        window.location.href = '/app/orders';
      } else {
        toast.error(data?.deleteOrder?.message);
      }
    } catch (err: any) {
      console.log(err.message);
    }
  };
  // function to handle generate B2B QR
  const handleGenerateQR = async (id: string) => {
    if (!id) {
      toast.error('Order ID is required');
      return;
    }
    const toastId = toast.loading('Generating QR');
    try {
      // api call - generate b2b QR
      const { data } = await generateBuyerQRAction({
        variables: {
          poId: id,
        },
      });
      // handle response
      if (data?.generateQRDataBuyer?.success) {
        toast.success(data?.generateQRDataBuyer?.message);
        setGenerateData(data?.generateQRDataBuyer?.data);
        // refetch order details
        refetchOrderDetails();
        setTimeout(() => {
          setShowQrModal(true);
        }, 2000);
        toast.dismiss(toastId);
      } else {
        toast.error(data?.generateQRDataBuyer?.message);
        toast.dismiss(toastId);
      }
    } catch (err: any) {
      console.log(err);
      toast.error(err.message);
      toast.dismiss(toastId);
    }
  };
  // Called Socket connection and update api data based on different events listener
  useEffect(() => {
    if (PoType === 'Secondary') {
      const cleanup = initializeSocketListeners(socket, 'Detail', setOrder);

      // Cleanup listeners on unmount or socket change
      return cleanup;
    }
    // Initialize socket listeners
  }, [socket]);
  return (
    <Spinner show={loading}>
      <div className="container mt-4 mb-4 bg-white">
        {PoType !== 'Secondary' && (
          <>
            <div className="h-100 pb-10">
              <div className="d-flex justify-content-between detail-top-box2 px-3">
                <div
                  className="d-flex align-items-center cursor-pointer back-arrow-container mt-3"
                  onClick={() => router.back()}
                >
                  <i
                    className="fa fa-angle-left back-arrow arrow-icon"
                    aria-hidden="true"
                  ></i>
                  <h5 className="back-button m-0">Order Details</h5>
                </div>

                <div className="d-flex align-items-center mt-3 gap-3">
                  {/* Dynamic Message Button based on PoType */}
                  {(PoType === 'Seller' ||
                    PoType === 'Ppd' ||
                    PoType === 'Transx') && (
                      <button
                        className="btn-filled width-140px ms-1"
                        onClick={() => {
                          // Extract user data based on PoType
                          let userId = null;
                          let userName = null;
                          let userType = null;
                          let userImage = null;

                          if (PoType === 'Seller' && order?.seller) {
                            userId = order.seller.id || order.sellerId;
                            userName = order.seller.businessName;
                            userType = 'seller';
                            userImage = order.seller.image || null;
                          } else if (PoType === 'Ppd' && order?.ppd) {
                            userId = order.ppd.id || order.ppdId;
                            userName = order.ppd.businessName;
                            userType = 'ppd';
                            userImage = order.ppd.image || null;
                          } else if (PoType === 'Transx' && order?.transx) {
                            userId = order.transx?.id || order.transxId;
                            userName = order.transx.businessName;
                            userType = 'transx';
                            userImage = order.transx.image || null;
                          }

                          if (userId && userName) {
                            const buyerId = Cookies.get('userId') || null;

                            // Primary key consumed by buyer message page for auto-opening exact chat
                            const mDetails: Record<string, any> = {
                              buyerId,
                              image: userImage,
                              name: userName,
                            };
                            if (userType === 'seller') mDetails.sellerId = userId;
                            if (userType === 'ppd') mDetails.ppdId = userId;
                            if (userType === 'transx') mDetails.transxId = userId;
                            localStorage.setItem('mDetails', JSON.stringify(mDetails));

                            // Store user data in localStorage for message page
                            const messageUserData = {
                              userType,
                              userId,
                              userName,
                              userImage,
                              userInfo: {
                                [`${userType}Id`]: userId,
                                name: userName,
                                image: userImage
                              }
                            };

                            localStorage.setItem('messageUserData', JSON.stringify(messageUserData));

                            // Redirect to message page
                            window.location.href = '/app/message';
                          } else {
                            toast.error('User information not available');
                          }
                        }}
                      >
                        {PoType === 'Seller'
                          ? 'Message Seller'
                          : PoType === 'Ppd'
                            ? 'Message PPD'
                            : 'Message GoX'}
                      </button>
                    )}

                  {(PoType === 'Seller' ||
                    PoType === 'Ppd' ||
                    PoType === 'Transx') && (
                      <>
                        {order?.orderStatus === 'DELIVERED' &&
                          ((PoType === 'Seller' && !order?.isReviewAdded) ||
                            (PoType === 'Ppd' && !order?.isPPDReviewAdded) ||
                            (PoType === 'Transx' &&
                              !order?.isTransxReviewAdded)) && (
                            <div
                              className="mt-4"
                              onClick={() => {
                                SetOpenModel(true);
                                trackMixpanelEvent(
                                  BUYER_ORDER_HISTORY_PRIMARY_ORDER_ADD_REVIEW,
                                  {
                                    orderType: PoType,
                                  }
                                );
                              }}
                            >
                              <p className="view-link cursor-pointer">
                                {' '}
                                {PoType === 'Seller'
                                  ? 'Review Product'
                                  : PoType === 'Transx'
                                    ? 'Review Delivery'
                                    : 'Review Order'}
                              </p>
                            </div>
                          )}
                      </>
                    )}
                  <div className="d-flex align-items-center">
                    <div>
                      {' '}
                      {(order?.orderStatus === 'IN_TRANSIT' ||
                        order?.orderStatus === 'IN_TRANSIT_PPD' ||
                        order?.orderStatus === 'PROCESSING' ||
                        order?.orderStatus === 'DELIVERED' ||
                        order?.orderStatus === 'READY_FOR_PICKUP_PPD') &&
                        order?.subDeliveryOrders === null && (
                          <button
                            className="btn-filled width-140px ms-1"
                            onClick={() => {
                              order?.logisticsBy === 'ThirdParty'
                                ? ThirdPartyTrackingURL(
                                  order?.serviceType,
                                  order?.masterTrackingNumber
                                )
                                : (window.location.href = `/app/orders/track-order/${orderId}`);
                              trackMixpanelEvent(
                                BUYER_ORDER_HISTORY_VIEW_PRIMARY_TRACKORDER_DETAIL,
                                {
                                  orderId: orderId,
                                }
                              );
                            }}
                          >
                            Track Order
                          </button>
                        )}
                    </div>
                    <div>
                      {' '}
                      {order?.orderStatus === 'CANCELLED' && (
                        <button
                          onClick={() =>
                            toast.success('Will be redirected to Zendesk')
                          }
                          className="btn-filter w-100"
                        >
                          Refund Order
                        </button>
                      )}
                      {/* Ready For Pickup Buyer */}
                      {order?.isBuyerToBuyerDelivery &&
                        order?.subDeliveryOrders?.length > 0 &&
                        order?.subDeliveryOrders?.[0]?.orderStatus ===
                        'OPEN' && (
                          <button
                            onClick={() => {
                              handleReadyForPickUpBuyer(
                                order?.subDeliveryOrders?.[0]?.id
                              );
                              trackMixpanelEvent(
                                BUYER_ORDER_HISTORY_PRIMARY_ORDER_CHANGE_STATUS,
                                {
                                  status: 'Ready for pickU buyer',
                                  orderId: order?.subDeliveryOrders?.[0]?.id,
                                }
                              );
                            }}
                            className="btn-filter w-100"
                          >
                            Ready For Pickup Buyer
                          </button>
                        )}
                      {/* Button for changing the status to open */}
                      {PoType === 'Seller' &&
                        order?.orderStatus === 'ON_HOLD' ? (
                        <button
                          onClick={() => {
                            handleOnholdStatus(order?.id, 'OPEN');
                            trackMixpanelEvent(
                              BUYER_ORDER_HISTORY_PRIMARY_ORDER_CHANGE_STATUS,
                              {
                                status: 'open',
                                orderId: order?.id,
                              }
                            );
                          }}
                          className="btn-filled width-100px ms-1"
                        >
                          Change To Open status
                        </button>
                      ) : PoType === 'Ppd' &&
                        order?.orderStatus === 'ON_HOLD' ? (
                        <button
                          onClick={() =>
                            handleOnholdStatus(order?.id, 'PROCESS')
                          }
                          className="btn-filled width-100px ms-1"
                        >
                          Change To Process
                        </button>
                      ) : (
                        ''
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div className="p-2">
                <div className="d-flex align-items-center mb-2 mb-md-0 mt-2">
                  <div className="id-title">PO ID: {order?.id}</div>

                  <span className={`badge ms-2 ${getOrderStatus()?.class}`}>
                    {getOrderStatus()?.name}
                  </span>

                  {order?.isSampleOrder && (
                    <span className="badge ms-2 status_delivered">
                      Sample Product
                    </span>
                  )}
                </div>

                <div className="container max-width-none">
                  <div className="row">
                    <div className="col-lg-4">
                      <div className="w-100">
                        {/* title */}
                        <h2 className="table-title1 mt-n-15 mt-5 p-0">
                          {PoType === 'Seller'
                            ? 'Seller Details'
                            : PoType === 'Ppd'
                              ? 'Ppd Details'
                              : PoType === 'Transx'
                                ? 'GoX Details'
                                : ''}
                        </h2>
                        {/* name */}
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">
                                {PoType === 'Seller'
                                  ? 'Seller Name'
                                  : PoType === 'Ppd'
                                    ? 'Ppd Name'
                                    : PoType === 'Transx'
                                      ? 'GoX Name'
                                      : ''}
                              </p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7">
                                {PoType === 'Seller'
                                  ? order?.seller?.businessName || 'N/A'
                                  : PoType === 'Ppd'
                                    ? order?.ppd?.businessName
                                    : PoType === 'Transx'
                                      ? order?.transx?.businessName
                                      : ''}
                              </p>
                            </div>
                          </div>
                        </div>
                        {/* Email */}
                        {
                          <div className="d-flex align-items-center info-item1">
                            <div className="row w-100">
                              <div className="col-4">
                                <p className="tit-8">Email ID</p>
                              </div>
                              <div className="col-8">
                                <p className="tit-7">
                                  {PoType === 'Seller'
                                    ? order?.seller?.email || 'N/A'
                                    : PoType === 'Ppd'
                                      ? order?.ppd?.email
                                      : PoType === 'Transx'
                                        ? order?.transx?.email
                                        : 'N/A'}
                                </p>
                              </div>
                            </div>
                          </div>
                        }
                        {/* Phone Number */}
                        {
                          <div className="d-flex align-items-center info-item1">
                            <div className="row w-100">
                              <div className="col-4">
                                <p className="tit-8">Phone Number</p>
                              </div>
                              <div className="col-8">
                                <p className="tit-7">
                                  {PoType === 'Seller'
                                    ? order?.seller?.phone || 'N/A'
                                    : PoType === 'Ppd'
                                      ? order?.ppd?.phone
                                      : PoType === 'Transx'
                                        ? order?.transx?.phone
                                        : 'N/A'}
                                </p>
                              </div>
                            </div>
                          </div>
                        }
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8"> Integrity Tracker</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7">
                                {order?.integrityTracker ? `Yes ` : 'No'}
                                {order?.trackerData?.trackerRequired &&
                                  ` ( No. Of Tracker ${order?.trackerData?.trackerRequired})`}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-lg-4">
                      <div className="w-100">
                        <h2 className="table-title1 mt-n-15 mt-5 p-0">
                          Order Details
                        </h2>
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">PO ID</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7">{order?.id}</p>
                            </div>
                          </div>
                        </div>
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">Order Date</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7 text-left">
                                {/* {moment(order?.sellerPo?.date).format('lll') ||
                                  'N/A'}{' '} */}
                                {formatDate(
                                  order?.createdAt,
                                  'MMM D, YYYY h:mm A'
                                )}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">Total Amount</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7">
                                {formatDecimalPrice(order?.total) || 'N/A'}
                              </p>
                            </div>
                          </div>
                        </div>
                        {order?.transXOrderType &&
                          order?.logisticsBy !== 'ThirdParty' && (
                            <div className="d-flex align-items-center info-item1">
                              <div className="row w-100">
                                <div className="col-4">
                                  <p className="tit-8">GoX order Type</p>
                                </div>
                                <div className="col-8">
                                  <p className="tit-7">
                                    {TransxStatusType(order?.transXOrderType)}
                                  </p>
                                </div>
                              </div>
                            </div>
                          )}
                        {order?.logisticsBy === 'ThirdParty' && (
                          <div className="d-flex align-items-center info-item1">
                            <div className="row w-100">
                              <div className="col-4">
                                <p className="tit-8">Shipment booked through</p>
                              </div>
                              <div className="col-8">
                                <p className="tit-7">
                                  {order?.serviceType || 'N/A'}
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="col-lg-4">
                      <div className="w-100">
                        <h2 className="table-title1 mt-n-15 mt-5 p-0">
                          NFT Card Details
                        </h2>
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">Current Owner</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7 mt-1">
                                <p className="tit-7 mt-1">
                                  {order?.nftDetails?.nftHolder ===
                                    'TRANSX_DRIVER' ||
                                    order?.nftDetails?.nftHolder ===
                                    'TRANSX_Driver'
                                    ? 'GOX Driver'
                                    : order?.nftDetails?.nftHolder || 'N/A'}
                                </p>
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100 ">
                            <div className="col-4">
                              <p className="tit-8">NFT card</p>
                            </div>
                            <div className="col-8">
                              <p
                                className="link_button view-link mt-1 cursor-pointer"
                                onClick={handleViewCardClick}
                              >
                                View Card
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="card-body p-0 pb-4">
                <div className="table-responsive">
                  <table className="table table-centered text-nowrap table-borderless mb-0 table-with-checkbox table-order-detail">
                    <thead>
                      <tr>
                        <th>
                          <span>Product</span>
                        </th>
                        <th>
                          <span>Product Type</span>
                        </th>
                        {order?.isFutureHarvest && <th>Status</th>}
                        {order?.isFutureHarvest && <th>Ready Date Range</th>}
                        <th>
                          <span>Price</span>
                        </th>
                        <th>
                          <span>Quantity</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="cursor-pointer">
                        <td>{order?.item?.name || 'N/A'}</td>
                        <td>
                          <span className="text-body">
                            {order?.isFutureHarvest
                              ? 'Future Listing'
                              : 'Current Listing'}
                          </span>
                        </td>

                        {/* Show only if future harvest */}
                        {order?.isFutureHarvest && (
                          <td>
                            <span className="text-body">
                              {order?.futureHarvestStatus === "harvested" ?
                                "Harvested" : "Not Harvested"}
                            </span>
                          </td>
                        )}
                        {order?.isFutureHarvest && (
                          <td>
                            <span className="text-body">
                              {`${moment(
                                order?.futureHarvestDateRange?.startDate
                              ).format('DD/MM/YYYY')} - ${moment(
                                order?.futureHarvestDateRange?.endDate
                              ).format('DD/MM/YYYY')}`}
                            </span>
                          </td>
                        )}
                        <td>{convertPrice(order?.item?.price || convertPrice(order?.total) || 'N/A')}</td>
                        <td>{order?.item?.quantity} {order?.item?.unit}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              {/* sub order */}
              {!order?.isBST && (
                <div className="mt-4 ms-3">
                  {PoType === 'Transx' &&
                    order?.transXOrderType === 'Transx_Main' && (
                      <div className="table-responsive mt-4">
                        <h5>Sub Orders</h5>
                        <table className="table table-striped table-hover table-bordered">
                          <thead>
                            <tr>
                              {newsubOrderData?.tableColumn?.map(
                                (column: any, index: number) => (
                                  <th
                                    className={`${index == 0 ? 'pe-13' : ''}`}
                                    key={column?.index}
                                  >
                                    {column?.name}
                                  </th>
                                )
                              )}
                            </tr>
                          </thead>
                          <tbody>
                            {order?.subOrders?.length > 0 ? (
                              <>
                                {order?.subOrders?.map(
                                  (item: any, index: any) => {
                                    return (
                                      <>
                                        <tr
                                          key={index}
                                          className="tables-font-size"
                                        >
                                          <td
                                            className="cursor-pointer"
                                            onClick={() =>
                                              (window.location.href = `/app/orders/${item?.id}?PoType=Seller`)
                                            }
                                          >
                                            {item?.id || 'N/A'}
                                          </td>
                                          <td>{item?.poType || 'N/A'}</td>
                                          <td>{item?.hubName || 'N/A'}</td>
                                          <td>${item?.total || 'N/A'}</td>
                                          <td>
                                            {moment(item?.createdAt).format(
                                              'MM/DD/YYYY, HH:mm'
                                            ) || 'N/A'}
                                          </td>
                                          <td>{item?.orderStatus || 'N/A'}</td>{' '}
                                          {/* Status */}
                                          <td>
                                            <div
                                              onClick={() =>
                                                (window.location.href = `/app/orders/${item?.id}?PoType=${item?.poType}`)
                                              }
                                            >
                                              <img
                                                src={viewIcon?.src}
                                                className="cursor-pointer"
                                                alt="view_order"
                                                height={24}
                                                width={24}
                                              />
                                            </div>
                                          </td>
                                        </tr>
                                      </>
                                    );
                                  }
                                )}
                              </>
                            ) : (
                              <tr>
                                <td colSpan={11}>No order found</td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    )}
                </div>
              )}

              {/* Ppd sub order */}
              {!order?.isBST && (
                <div className="mt-4 ms-3">
                  {PoType === 'Ppd' &&
                    order?.additionalRequiredProduct?.length > 0 && (
                      <div className="table-responsive mt-4">
                        <h5>Sub Orders</h5>
                        <table className="table table-striped table-hover table-bordered">
                          <thead>
                            <tr>
                              <th>Id</th>
                              <th>Product Name</th>
                              <th>Quantity</th>
                              <th>Order Status</th>
                              {order?.logisticsBy === 'ThirdParty' && (
                                <>
                                  <th>Service Type</th>
                                  <th>Service Provider</th>
                                  <th>Logistic Label</th>
                                </>
                              )}
                              <th>Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {order?.additionalRequiredProduct?.length > 0 ? (
                              <>
                                {order?.additionalRequiredProduct?.map(
                                  (item: any, index: any) => {
                                    return (
                                      <>
                                        <tr
                                          key={index}
                                          className="tables-font-size"
                                        >
                                          <td
                                            className="cursor-pointer"
                                            onClick={() =>
                                              (window.location.href = `/app/orders/${item?.sellerPoId}?PoType=Seller`)
                                            }
                                          >
                                            {item?.sellerPoId || 'N/A'}
                                          </td>
                                          <td>{item?.name || 'N/A'}</td>
                                          <td>
                                            {item?.quantity} {item?.unit}
                                          </td>
                                          {/* Status */}
                                          <td>
                                            {item?.isSellerOrderRequired ===
                                              false &&
                                              item?.orderStatus === null
                                              ? 'Skipped Po'
                                              : item?.orderStatus
                                                ? item?.orderStatus
                                                : 'N/A'}
                                          </td>
                                          {order?.logisticsBy ===
                                            'ThirdParty' && (
                                              <>
                                                {/* Service Type */}
                                                <td>Third Party</td>
                                                {/* Service Provider */}
                                                <td>
                                                  {item?.serviceType
                                                    ? `${item?.serviceType} - ${item?.thirdPartyServiceType}`
                                                    : 'N/A'}
                                                </td>
                                                {/* Logistic Label */}
                                                <td>
                                                  {item?.labelData?.[0]?.url ? (
                                                    <a
                                                      className="color-blue"
                                                      href={
                                                        item?.labelData?.[0]?.url
                                                      }
                                                      target="_blank"
                                                    >
                                                      View
                                                    </a>
                                                  ) : (
                                                    'N/A'
                                                  )}
                                                </td>
                                              </>
                                            )}
                                          {/* action */}
                                          <td>
                                            <div
                                              onClick={() => {
                                                if (item?.sellerPoIds) {
                                                  window.location.href = `/app/orders/${item.sellerPoId}?PoType=Seller`;
                                                }
                                              }}
                                              className={`cursor-pointer ${!item?.sellerPoId ||
                                                  !item?.orderStatus
                                                  ? 'pointer-events-none opacity-50'
                                                  : ''
                                                }`}
                                              title={
                                                !item?.sellerPoId ||
                                                  !item?.orderStatus
                                                  ? 'This item was skipped from the PO'
                                                  : 'View Order'
                                              }
                                            >
                                              <img
                                                src={viewIcon?.src}
                                                alt="view_order"
                                                height={24}
                                                width={24}
                                              />
                                            </div>
                                          </td>

                                          {/* <td>
                                            <div
                                             
                                              onClick={() =>
                                                (window.location.href = `/app/orders/${item?.sellerPoId}?PoType=Seller`)
                                              }
                                            >
                                              <img
                                                src={viewIcon?.src}
                                               
                                                className="cursor-pointer"
                                                alt="view_order"
                                                height={24}
                                                width={24}
                                              />
                        
                                            </div>
                                          </td> */}
                                        </tr>
                                      </>
                                    );
                                  }
                                )}
                              </>
                            ) : (
                              <tr>
                                <td colSpan={11}>No order found</td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    )}
                </div>
              )}

              {/* Sub Delivery Order */}
              {order?.subDeliveryOrders?.length > 0 && (
                <div className="table-responsive mt-4">
                  <h5>Sub Delivery Orders</h5>
                  <table className="table table-striped table-hover table-bordered">
                    <thead>
                      <tr>
                        <th scope="col">Id</th>
                        <th scope="col">Order Status</th>
                        <th scope="col">Delivery Address</th>
                        {order?.logisticsBy !== 'ThirdParty' &&
                          PoType === 'Transx' && (
                            <th scope="col">Action Needed</th>
                          )}
                        {order?.logisticsBy === 'ThirdParty' && (
                          <>
                            <th scope="col">Service Type</th>
                            <th scope="col">Service Provider</th>
                          </>
                        )}
                        <th scope="col">Track Order</th>
                        <th scope="col">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {order?.subDeliveryOrders?.length > 0 ? (
                        <>
                          {order?.subDeliveryOrders?.map(
                            (item: any, index: any) => {
                              return (
                                <>
                                  <tr key={index} className="tables-font-size">
                                    {/* id */}
                                    <td
                                      className="cursor-pointer"
                                      onClick={() =>
                                        (window.location.href = `/app/orders/${item?.id}?PoType=Transx`)
                                      }
                                    >
                                      {item?.id || 'N/A'}
                                    </td>
                                    {/* order status */}
                                    <td>{item?.orderStatus || 'N/A'}</td>{' '}
                                    {/* address */}
                                    <td>
                                      {formattedAddress(
                                        item?.deliveryAddress?.[0]
                                      )}
                                    </td>
                                    {/* action needed */}
                                    {order?.logisticsBy !== 'ThirdParty' &&
                                      PoType === 'Transx' && (
                                        <td>
                                          {item?.orderStatus ===
                                            'IN_TRANSIT' ? (
                                            <div className="d-flex align-items-center gap-5">
                                              <button
                                                className="btn-filled  ms-1"
                                                onClick={() =>
                                                  setOpenQRModal(true)
                                                }
                                              >
                                                Scan QR to confirm delivery
                                              </button>
                                            </div>
                                          ) : item?.orderStatus ===
                                            'DELIVERED' ||
                                            item?.orderStatus ===
                                            'PROCESSING' ? (
                                            'N/A'
                                          ) : order?.isBST &&
                                            order?.isBuyerToBuyerDelivery &&
                                            item?.orderStatus ===
                                            'READY_FOR_PICKUP_BUYER' ? (
                                            <div className="d-flex align-items-center gap-5">
                                              <button
                                                className="btn-filled  ms-1"
                                                onClick={() =>
                                                  handleGenerateQR(item?.id)
                                                }
                                              >
                                                Generate QR
                                              </button>
                                            </div>
                                          ) : (
                                            'N/A'
                                          )}
                                        </td>
                                      )}
                                    {order?.logisticsBy === 'ThirdParty' && (
                                      <>
                                        {/* Service Type */}
                                        <td>Third Party</td>
                                        {/* Service Provider */}
                                        <td>
                                          {item?.serviceType
                                            ? `${item?.serviceType} - ${item?.thirdPartyServiceType}`
                                            : 'N/A'}
                                        </td>
                                      </>
                                    )}
                                    {/* tracker order */}
                                    <td>
                                      {item?.orderStatus === 'IN_TRANSIT' ||
                                        item?.orderStatus === 'PROCESSING' ||
                                        item?.orderStatus ===
                                        'READY_FOR_PICKUP_PPD' ||
                                        item?.orderStatus === 'DELIVERED' ||
                                        item?.orderStatus === 'IN_TRANSIT_PPD' ||
                                        item?.logisticsBy === 'ThirdParty' ? (
                                        <button
                                          className="btn-filled width-160px ms-1 p-2"
                                          onClick={() => {
                                            item?.logisticsBy === 'ThirdParty'
                                              ? ThirdPartyTrackingURL(
                                                item?.serviceType,
                                                item?.masterTrackingNumber
                                              )
                                              : (window.location.href = `/app/orders/track-order/${item.id}`);
                                            trackMixpanelEvent(
                                              BUYER_ORDER_HISTORY_VIEW_PRIMARY_TRACKORDER_DETAIL,
                                              {
                                                orderId: orderId,
                                              }
                                            );
                                          }}
                                        >
                                          Track Order
                                        </button>
                                      ) : (
                                        'Action Needed'
                                      )}
                                    </td>
                                    {/* action */}
                                    <td>
                                      <div
                                        onClick={() =>
                                          (window.location.href = `/app/orders/${item?.id}?PoType=Transx`)
                                        }
                                      >
                                        <img
                                          src={viewIcon?.src}
                                          className="cursor-pointer"
                                          alt="view_order"
                                          height={24}
                                          width={24}
                                        />
                                      </div>
                                    </td>
                                  </tr>
                                </>
                              );
                            }
                          )}
                        </>
                      ) : (
                        <tr>
                          <td colSpan={11}>No order found</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
              {order?.logisticsBy === 'ThirdParty' &&
                order?.labelData?.[0]?.url &&
                order?.orderStatus !== 'PAYMENT_INITIATED' &&
                order?.orderStatus !== 'ON_HOLD' && (
                  <>
                    <div className="  mb-3">
                      <div className="row">
                        <div className="d-flex align-items-center ">
                          <h5 className="mb-0">
                            Logistics Label:{' '}
                            <span>
                              <Link
                                href={order?.labelData?.[0]?.url}
                                className="fs-6 order-history-link"
                                target="_black"
                              >
                                Click here to view
                              </Link>
                            </span>
                          </h5>
                        </div>
                      </div>
                    </div>
                  </>
                )}

              {order?.logisticsBy !== 'ThirdParty' &&
                order?.shipmentDetails !== null &&
                order?.orderStatus !== 'PAYMENT_INITIATED' &&
                order?.orderStatus !== 'ON_HOLD' && (
                  <>
                    {order?.shipmentDetails?.labelDownload?.pdf && (
                      <>
                        <div className="  mb-3">
                          <div className="row">
                            <div className="d-flex align-items-center ">
                              <h5 className="mb-0">
                                Logistics Label:{' '}
                                <span>
                                  <Link
                                    href={
                                      order?.shipmentDetails?.labelDownload?.pdf
                                        ? order?.shipmentDetails?.labelDownload
                                          ?.pdf
                                        : ''
                                    }
                                    className="fs-6 order-history-link"
                                    target="_black"
                                  >
                                    Click here to view
                                  </Link>
                                </span>
                              </h5>
                            </div>
                          </div>
                        </div>
                      </>
                    )}
                  </>
                )}
              {((order?.logisticsBy === 'ThirdParty' &&
                order?.labelData === null) ||
                (order?.logisticsBy !== 'ThirdParty' &&
                  order?.shipmentDetails === null)) &&
                order?.orderStatus !== 'PAYMENT_INITIATED' &&
                order?.orderStatus !== 'ON_HOLD' &&
                order?.transXOrderType !== 'Transx_Main' &&
                PoType !== 'Transx' && (
                  <div className="  mb-3">
                    <div className="row">
                      <div className="d-flex align-items-center ">
                        <h5 className="mb-0">
                          Logistics Label:{' '}
                          <span onClick={handleGenerateLabel}>
                            <a className="fs-6 order-history-link ml-5 cursor-pointer">
                              Generate Label
                            </a>
                          </span>
                        </h5>
                      </div>
                    </div>
                  </div>
                )}

              {/* {order?.shipmentDetails?.trackingNumber && (
            <div className="  mb-3">
              <div className="row">
                <div className="d-flex align-items-center">
                  <h5 className="mb-0">
                    Tracking Link:{' '}
                    <span>
                      <a
                        href={`${order?.shipmentDetails?.trackingLink}`}
                        className="fs-6 order-history-link"
                        target="_black"
                      >
                        {order?.shipmentDetails?.trackingLink}
                      </a>
                    </span>
                  </h5>
                </div>
              </div>
            </div>
          )} */}
              {PoType === 'Transx' && (
                <div className="d-flex align-items-center gap-10 mt-2">
                  <p className="purchase-title">GoX Purchase Order</p>
                  <p
                    onClick={() => {
                      trackMixpanelEvent(
                        BUYER_ORDER_HISTORY_GOX_PURCHASE_ORDER,
                        {
                          orderId: order?.id,
                        }
                      );
                    }}
                  >
                    {' '}
                    <Link
                      href={`/app/rfq/view-details/accepted/transx/${order?.id}`}
                      className="view-link"
                    >
                      Click here to View
                    </Link>
                  </p>
                </div>
              )}
              {order?.sellerPo && (
                <div className="d-flex align-items-center gap-9">
                  <p className="purchase-title">Seller Purchase Order</p>
                  <p
                    onClick={() => {
                      trackMixpanelEvent(
                        BUYER_ORDER_HISTORY_SELLER_PURCHASE_ORDER,
                        {
                          orderId: order?.sellerPo?.poId,
                        }
                      );
                    }}
                  >
                    {' '}
                    <Link
                      href={`/app/rfq/view-details/accepted/seller/${order?.sellerPo?.poId}`}
                      className="view-link"
                    >
                      Click here to View
                    </Link>
                  </p>
                </div>
              )}
              {order?.ppdPo && (
                <div className="d-flex align-items-center gap-10">
                  <p className="purchase-title">PPD Purchase Order</p>
                  <p
                    onClick={() => {
                      trackMixpanelEvent(
                        BUYER_ORDER_HISTORY_PPD_PURCHASE_ORDER,
                        {
                          orderId: order?.ppdPo?.poId,
                        }
                      );
                    }}
                  >
                    {' '}
                    <Link
                      href={`/app/rfq/view-details/accepted/ppd/received/${order?.ppdPo?.poId}`}
                      className="view-link"
                    >
                      Click here to View
                    </Link>
                  </p>
                </div>
              )}
            </div>
          </>
        )}

        {PoType === 'Secondary' && (
          <>
            <div className="h-100 pb-10 ">
              <div className="d-flex justify-content-between detail-top-box2 px-3">
                <div
                  className="d-flex align-items-center cursor-pointer back-arrow-container mt-3"
                  onClick={() => router.back()}
                >
                  <i
                    className="fa fa-angle-left back-arrow arrow-icon"
                    aria-hidden="true"
                  ></i>
                  <h5 className="back-button m-0">
                    {' '}
                    {order?.createdBy === userId ? 'Sell' : 'Buy'} Order Details
                  </h5>
                </div>
                <div className="d-flex mt-3 gap-3">
                  <div className="d-flex">
                    {order?.createdBy != userId &&
                      order?.status === 'sold' &&
                      order?.poDetails?.orderStatus === 'OPEN' && (
                        <div>
                          {' '}
                          <button
                            className="btn-filled width-140px ms-1"
                            onClick={() => {
                              window.location.href = `/app/rfq/shipment-option`;
                              trackMixpanelEvent(
                                BUYER_ORDER_HISTORY_SECONDARY_ORDER_ARRANGE_LOGISTICS,
                                {
                                  orderId: order?.orderId,
                                }
                              );
                            }}
                          >
                            Arrange Logistics
                          </button>
                        </div>
                      )}
                    {order?.createdBy != userId &&
                      order?.status === 'sold' &&
                      order?.poDetails?.orderStatus === 'OPEN' && (
                        <div>
                          {' '}
                          <button
                            className="btn-filled width-140px ms-1"
                            onClick={() => {
                              window.location.href = `/app/rfq/raise-rfq-transx`;
                              trackMixpanelEvent(
                                BUYER_ORDER_HISTORY_SECONDARY_ORDER_RAISE_GOX_RFQ,
                                {
                                  orderId: order?.orderId,
                                }
                              );
                            }}
                          >
                            Raise Open GoX Rfq
                          </button>
                        </div>
                      )}
                    {order?.orderType === 'AUCTION' &&
                      order?.status === 'onGoing' &&
                      order?.highestBidderId !== userId &&
                      order?.createdBy !== userId && (
                        <div>
                          {' '}
                          <button
                            className="btn-filled width-140px ms-1"
                            onClick={() => {
                              window.location.href = `/productdetailpage?id=${orderId}`;
                              trackMixpanelEvent(
                                BUYER_ORDER_HISTORY_SECONDARY_ORDER_PLACE_BID_AGAIN,
                                {
                                  orderId: orderId,
                                }
                              );
                            }}
                          >
                            Place a Bid Again
                          </button>
                        </div>
                      )}
                    {order?.createdBy === userId &&
                      order?.status === 'onGoing' && (
                        <div>
                          {' '}
                          <button
                            className="btn-filter w-100"
                            onClick={() => {
                              setAcceptOpen(true);
                              trackMixpanelEvent(
                                BUYER_ORDER_HISTORY_DELETE_SECONDARY_ORDER,
                                {
                                  orderId: order?.orderId,
                                }
                              );
                            }}
                          >
                            Delete Order
                          </button>
                        </div>
                      )}
                    {order?.createdBy != userId &&
                      order?.status === 'sold' &&
                      order?.poDetails?.orderStatus === 'ON_HOLD' && (
                        <div>
                          <button
                            onClick={() => {
                              window.location.href = `/app/orders?tab=ready`;
                              trackMixpanelEvent(
                                BUYER_ORDER_HISTORY_SECONDARY_ORDER_RELIST
                              );
                            }}
                            className="btn-filter w-100"
                          >
                            Re-list
                          </button>
                        </div>
                      )}
                  </div>
                </div>
              </div>
              <div className="p-2">
                <div className="d-flex align-items-center mb-2 mb-md-0 mt-2">
                  <div className="id-title">ORDER ID: {order?.orderId}</div>

                  <span className={`badge ms-2 status_open`}>
                    {order?.createdBy != userId && order?.status === 'sold'
                      ? 'Received'
                      : order?.orderType === 'AUCTION' &&
                        order?.status === 'onGoing' &&
                        order?.highestBidderId === userId
                        ? 'Auction Ongoing'
                        : order?.orderType === 'AUCTION' &&
                          order?.status === 'onGoing' &&
                          order?.highestBidderId !== userId &&
                          order?.createdBy !== userId
                          ? 'Outbid'
                          : order?.createdBy === userId &&
                            order?.status === 'onGoing'
                            ? 'Ongoing'
                            : order?.createdBy === userId && order?.status === 'sold'
                              ? 'Sold'
                              : order?.status}
                  </span>
                </div>

                <div className="container max-width-none">
                  <div className="row">
                    <div className="col-lg-4">
                      {order?.createdBy === userId ? (
                        <>
                          <div className="w-100">
                            <h2 className="table-title1 mt-n-15 mt-5 p-0">
                              Buyer Details
                            </h2>
                            <div className="d-flex align-items-center info-item1">
                              <div className="row w-100">
                                <div className="col-4">
                                  <p className="tit-8">Buyer Name</p>
                                </div>
                                <div className="col-8">
                                  <p className="tit-7">
                                    {order?.poDetails?.buyer?.fullName || 'N/A'}
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-item1">
                              <div className="row w-100">
                                <div className="col-4">
                                  <p className="tit-8">Email ID</p>
                                </div>
                                <div className="col-8">
                                  <p className="tit-7">
                                    {order?.poDetails?.buyer?.email || 'N/A'}
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-item1">
                              <div className="row w-100">
                                <div className="col-4">
                                  <p className="tit-8">Phone Number</p>
                                </div>
                                <div className="col-8">
                                  <p className="tit-7">
                                    {order?.poDetails?.buyer?.phone || 'N/A'}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="w-100">
                            <h2 className="table-title1 mt-n-15 mt-5 p-0">
                              Seller Details
                            </h2>
                            <div className="d-flex align-items-center info-item1">
                              <div className="row w-100">
                                <div className="col-4">
                                  <p className="tit-8">Seller Name</p>
                                </div>
                                <div className="col-8">
                                  <p className="tit-7">
                                    {order?.poDetails?.seller?.businessName ||
                                      'N/A'}
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-item1">
                              <div className="row w-100">
                                <div className="col-4">
                                  <p className="tit-8">Email ID</p>
                                </div>
                                <div className="col-8">
                                  <p className="tit-7">
                                    {order?.poDetails?.seller?.email || 'N/A'}
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="d-flex align-items-center info-item1">
                              <div className="row w-100">
                                <div className="col-4">
                                  <p className="tit-8">Phone Number</p>
                                </div>
                                <div className="col-8">
                                  <p className="tit-7">
                                    {order?.poDetails?.seller?.phone || 'N/A'}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                    <div className="col-lg-4">
                      <div className="w-100">
                        <h2 className="table-title1 mt-n-15 mt-5 p-0">
                          Order Details
                        </h2>
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">PO ID</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7">{order?.id}</p>
                            </div>
                          </div>
                        </div>
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">Product Type</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7">
                                {order?.orderType || 'N/A'}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">Order Date</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7 text-left">
                                {/* {moment(order?.createdAt).format('lll') ||
                                  'N/A'}{' '} */}
                                {formatDate(
                                  order?.createdAt,
                                  'MMM D, YYYY h:mm A'
                                )}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">Start Price</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7">
                                {order?.orderType === 'AUCTION' ? (
                                  <>
                                    {formatDecimalPrice(
                                      order?.auctionDetails?.startingBid
                                    )}
                                  </>
                                ) : (
                                  <>
                                    {formatDecimalPrice(
                                      order?.fixedPriceDetails?.price
                                    )}
                                  </>
                                )}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-lg-4">
                      <div className="w-100">
                        <h2 className="table-title1 mt-n-15 mt-5 p-0">
                          NFT Card Details
                        </h2>
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100">
                            <div className="col-4">
                              <p className="tit-8">Current Owner</p>
                            </div>
                            <div className="col-8">
                              <p className="tit-7 mt-1">
                                {order?.poDetails?.nftDetails?.nftHolder ===
                                  'TRANSX_DRIVER' ||
                                  order?.poDetails?.nftDetails?.nftHolder ===
                                  'TRANSX_Driver'
                                  ? 'GOX Driver'
                                  : order?.poDetails?.nftDetails?.nftHolder ||
                                  'N/A'}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="d-flex align-items-center info-item1">
                          <div className="row w-100 ">
                            <div className="col-4">
                              <p className="tit-8">NFT card</p>
                            </div>
                            <div className="col-8">
                              <p
                                className="link_button view-link mt-1 cursor-pointer"
                                onClick={handleViewCardClick}
                              >
                                View Card
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              {/* pricebreakdown */}

              <div className="mt-4 ms-3">
                <div className="table-responsive mt-4">
                  <h5>Secondary Po Detail</h5>
                  <table className="table table-striped table-hover table-bordered">
                    <thead>
                      <tr>
                        <th>Product</th>

                        <th>Quantity</th>
                        <th>Listing Method</th>
                        <th>Start Price</th>
                        <th>Created On</th>
                        {order?.orderType === 'AUCTION' && (
                          <>
                            <th>End Date</th>
                            <th>Highest Bid</th>
                          </>
                        )}
                        <th>Buyer</th>
                      </tr>
                    </thead>
                    <tbody>
                      <>
                        <tr className="tables-font-size">
                          <td>{order?.productName || 'N/A'}</td>
                          <td className="text-truncate">
                            {order?.poDetails?.item?.quantity || 'N/A'}{' '}
                            {order?.poDetails?.item?.unit}
                          </td>
                          <td>{order?.orderType || 'N/A'}</td>
                          {order?.orderType === 'AUCTION' ? (
                            <>
                              <td>
                                {formatDecimalPrice(
                                  order?.auctionDetails?.startingBid
                                )}
                              </td>
                            </>
                          ) : (
                            <>
                              <td>
                                {formatDecimalPrice(
                                  order?.fixedPriceDetails?.price
                                )}
                              </td>
                            </>
                          )}

                          <td>{moment(order?.createdAt).format('lll')}</td>
                          {order?.orderType === 'AUCTION' && (
                            <>
                              <td>
                                {order?.auctionDetails?.endTime
                                  ? moment(
                                    order?.auctionDetails?.endTime
                                  ).format('lll')
                                  : 'N/A'}
                              </td>
                              <td>
                                {order?.highestBid !== '0'
                                  ? formatDecimalPrice(
                                    parseFloat(order?.highestBid)
                                  )
                                  : 'N/A'}
                              </td>
                            </>
                          )}
                          {order?.orderType === 'AUCTION' ? (
                            <td>{order?.highestBidderName || 'N/A'}</td>
                          ) : (
                            <td>
                              {' '}
                              {order?.poDetails?.buyer?.fullName || 'N/A'}
                            </td>
                          )}
                        </tr>
                      </>
                    </tbody>
                  </table>
                </div>
              </div>

              <PriceBreakDownCard
                orderType="secondary"
                poType="Order"
                IntegrityTracker={false}
                platformFee={order?.dsrFees}
                total={order?.totalAmount}
                orderAmoount={order?.fixedPriceDetails?.price}
              />
            </div>
          </>
        )}

        {openModal && (
          <AddReview
            productId={order?.item?.id}
            openModal={openModal}
            SetOpenModel={SetOpenModel}
            OrderID={order?.id}
            PoType={PoType}
            revieweeId={
              PoType === 'Seller'
                ? order?.seller?.id || order?.sellerId
                : PoType === 'Ppd'
                ? order?.ppd?.id || order?.ppdId
                : PoType === 'Transx'
                ? order?.transx?.id || order?.transxId
                : ''
            }
          />
        )}
        {openQRModal && (
          <QRCodeModal
            onClose={() => setOpenQRModal(false)}
            setshowNftReceivedCard={setshowNftReceivedCard}
            handleClick={handleClick}
            setFlyDown={setFlyDown}
          />
        )}
        {showNft && (
          <NftCardPreview
            order={PoType === 'Secondary' ? order?.poDetails : order}
            PoType={PoType}
            onClose={() => setShowNft(false)}
            handleQRClick={(e: any) => {
              e.preventDefault();
              e.stopPropagation();
              setShowOrderDetailsModal(true);
            }}
          />
        )}
        {showNftReceivedCard && (
          <NftReceivedCard
            flipped={flipped}
            setFlipped={setFlipped}
            vanished={vanished}
            setVanished={setVanished}
            initial={initial}
            setInitial={setInitial}
            handleClick={handleClick}
            refetchData={() => {
              refetchOrderDetails();
            }}
            order={order}
            id={order?.id}
            name={
              PoType === 'Seller'
                ? order?.seller?.businessName
                : PoType === 'Ppd'
                  ? order?.ppd?.businessName
                  : PoType === 'Transx'
                    ? order?.transx?.businessName
                    : ''
            }
            setshowNftReceivedCard={setshowNftReceivedCard}
            isfly={isflyDown}
          />
        )}

        {/* popup shows on click QR of card preview */}
        {showOrderDetailsModal && (
          <OrderDetailModal
            orderDetails={PoType === 'Secondary' ? order?.poDetails : order}
            onClose={() => setShowOrderDetailsModal(false)}
            PoType={PoType}
            transXOrderType={order?.transXOrderType}
          />
        )}
        {acceptOpen && (
          <ConfirmationModal
            title="Delete Order"
            subtitle={'Are you sure you want to delete this order?'}
            btnName1="Yes"
            btnName2="No"
            onClose={() => setAcceptOpen(false)}
            loading={loading}
            successHandler={() => {
              handleDeleteOrder();
            }}
          />
        )}

        {/* show QR */}
        {showQrModal && (
          <ViewQRModal
            onClose={() => setShowQrModal(false)}
            generateData={generateData}
          />
        )}
      </div>
    </Spinner>
  );
}
