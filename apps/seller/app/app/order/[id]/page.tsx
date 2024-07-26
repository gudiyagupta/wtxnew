'use client';
// third party modules
import { useEffect, useState } from 'react';
import { Button, Modal } from 'react-bootstrap';
import toast, { Toaster } from 'react-hot-toast';
import { useParams, useRouter } from 'next/navigation';
// custom
import OrderDataListing from '../../../../data/order_status.json';
import PickupQr from '../../../../components/modal/pickup-qr';
import {
  GET_ORDER_DETAIL,
  GENERATE_RQ_CODE_SELLER,
  UPDATE_ORDER_STATUS,
  CheckOrderStatus,
} from '../../../../graphql/queries/order';
import { useMutation, useQuery } from '@apollo/client';
import NftCardPreview from '../../../../../seller/app/(todo)/nft-preview/page';
import { Spinner } from '@wtx/shared/ui';
import NftSentCard from '../../../../../seller/app/(todo)/nft-sent/page';
import { formatDate } from 'apps/seller/utils/functions';
import Link from 'next/link';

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
  const [deliveryAddress, setDeliveryAddress] = useState<fromDeliveryProps>();
  const [orderDetails, setOrderDetails] = useState<any>();
  const [isLoading, setIsLoading] = useState(true);
  const [show, setShow] = useState(false);
  const [currentSeller, setcurrentSeller] = useState<any>(null);
  const [shouldPoll, setShouldPoll] = useState(false);
  const [GenerateQRData] = useMutation(GENERATE_RQ_CODE_SELLER);
  const [updateOrderStatus] = useMutation(UPDATE_ORDER_STATUS);
  // const [orderStatusCheck] = useQuery(CheckOrderStatus);
  useEffect(() => {
    const getToken = window.localStorage.getItem('userId');
    if (getToken) {
      setcurrentSeller(getToken);
    }
  }, []);
  const { data: orderDetailData } = useQuery(GET_ORDER_DETAIL, {
    variables: {
      sellerId: currentSeller,
      orderId: id,
    },
  });

  // api - call every 10s to check updated order status
  const { data: checkOrderData, refetchOrderStatus } = useQuery(
    CheckOrderStatus,
    {
      variables: {
        orderId: id,
        orderStatus: orderDetails?.orderStatus,
      },
      fetchPolicy: 'network-only', // Ensures it always fetches the latest data
      skip: !id || !orderDetails?.orderStatus,
    }
  );

  const OrderStatusCheckInfo = checkOrderData?.orderStatusCheck?.data;

  // calling order status api every 10s
  useEffect(() => {
    let interval: any;
    if (orderDetails?.orderStatus === 'READY_FOR_PICKUP_SELLER') {
      setShouldPoll(true);
      interval = setInterval(() => {
        refetchOrderStatus();
      }, 10000); // 10 seconds in milliseconds
    } else {
      setShouldPoll(false);
      if (interval) {
        clearInterval(interval);
      }
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [orderDetails, refetchOrderStatus]);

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

  const handleClose = () => {
    setShowQr(false);
  };
  const UpdateOrderStstus = async () => {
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
    const getToken = window.localStorage.getItem('userId');
    if (getToken) {
      setCurrentSellerId(getToken);
    }
  }, []);
  let toastId: any;
  const generateQrCodeHandler = async () => {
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

  // NOTE : commenting this code until animantion is not done
  // useEffect(() => {
  //   if (
  //     (OrderStatusCheckInfo?.isVerified &&
  //       OrderStatusCheckInfo?.orderStatus === 'IN_TRANSIT_PPD') ||
  //     OrderStatusCheckInfo?.orderStatus === 'IN_TRANSIT'
  //   ) {
  //     // close QR modal
  //     if(showQr) handleClose();

  //     // need to call order details api ?

  //     // show card animation after 2s interval
  //     const timer = setTimeout(() => {
  //       setshowNftReceivedCard(true);
  //     }, 2000);

  //     return () => clearTimeout(timer);
  //   }
  // }, [OrderStatusCheckInfo]);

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
            className="btn btn-outline-secondary sub_button mx-4"
            onClick={() => {
              router.push(`/app/order/track-order/${id}`);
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
        <div className="row ">
          <div className="col-xl-12 col-12 mb-5">
            <div className="card h-100 card-lg">
              <div className="card-body p-6">
                <>
                  <div className="d-md-flex justify-content-between">
                    <div className="d-flex align-items-center mb-2 mb-md-0">
                      <div className="d-block">
                        <h2 className="mb-0">
                          Order ID: {orderDetails?.id ? orderDetails?.id : ''}
                        </h2>
                        {/* Static data */}
                        <h6 className="m-auto mt-2">
                          Ref. RFQ ID: {OrderData?.sellerPo?.rfqId}
                        </h6>
                      </div>
                      <span
                        className={`${
                          orderStatusData?.data?.find(
                            (data: any) =>
                              data?.orderStatus === orderDetails?.orderStatus &&
                              data?.order_css
                          )?.order_css
                        } ms-2 mb-6`}
                      >
                        {
                          orderStatusData?.data?.find(
                            (data: any) =>
                              data?.orderStatus === orderDetails?.orderStatus &&
                              data?.order_css
                          )?.search_value
                        }
                      </span>
                    </div>

                    {/* select option */}
                    <div className="mb-2">
                      {orderDetails?.orderStatus ===
                        'READY_FOR_PICKUP_SELLER' && (
                        <button
                          className="btn btn-secondary pb-2 mx-2"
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
                            } else {
                              toast.error('Buyer ID not found');
                            }
                          }}
                        >
                          Message for Pickup Seller
                        </button>
                      )}
                      {/* {orderDetails?.orderStatus !== 'OPEN' && (
                          <Select
                            placeholder="Change Order Status"
                            options={
                              orderStatusData?.filter
                                ? orderStatusData?.filter
                                : []
                            }
                            defaultValue={{
                              label: orderDetails?.orderStatus,
                              value: orderDetails?.orderStatus,
                            }}
                            // onChange={(e) => updateOrderStatus(e?.value)}
                          />
                        )} */}
                      {orderDetails?.orderStatus === 'OPEN' && (
                        <>
                          <button
                            className="btn btn-primary rounded me-1"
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
                    </div>
                    {/* button */}
                  </div>
                  <div className="mt-8">
                    <div className="row">
                      {/* address */}
                      <div className="col-lg-4 col-md-4 col-12">
                        <div className="mb-6">
                          <h6>Customer Details</h6>
                          <p className="mb-1 lh-lg">
                            {buyerDetails?.fullName || 'N/A'}
                            <br />
                            {buyerDetails?.email}
                            <br />
                            {buyerDetails?.phone}
                          </p>
                        </div>
                      </div>
                      {/* Static data */}
                      <div className="col-lg-4 col-md-4 col-12">
                        <div className="mb-6">
                          <h6>Pickup By & From</h6>
                          <p className="mb-1 lh-lg">
                            {/* need the ba update for these fields */}
                            PPD -{' '}
                            <span className="text-dark">
                              {orderDetails?.ppd?.registeredBusinessName ||
                                'N/A'}
                            </span>
                            <br />
                            Driver -{' '}
                            <span className="text-dark">+1 132 412 5234</span>
                            <br />
                            Pick up Address -{' '}
                            <span className="text-dark">
                              {`${
                                deliveryAddress?.addressLine1
                                  ? deliveryAddress?.addressLine1
                                  : 'N/A'
                              }
                               ${
                                 deliveryAddress?.addressLine2 &&
                                 deliveryAddress?.addressLine2
                               }`}
                              <br />
                              {`${deliveryAddress?.city},${deliveryAddress?.state}, ${deliveryAddress?.country}`}
                              <br />
                              {deliveryAddress?.pincode
                                ? deliveryAddress?.pincode
                                : ''}
                            </span>
                            <br />
                            Pickup date & time -{' '}
                            <span className="text-dark">
                              {formatDate(orderDetails?.pickupDate)}
                            </span>
                            <br />
                          </p>
                        </div>
                      </div>
                      {/* address */}
                      <div className="col-lg-4 col-md-4 col-12">
                        <div className="mb-6">
                          <h6>Order Details</h6>
                          <p className="mb-1 lh-lg">
                            Order ID:{' '}
                            <span className="text-dark">
                              {orderDetails?.id ? `#${orderDetails?.id}` : ''}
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
                              {orderDetails?.item?.price *
                              orderDetails?.item?.quantity
                                ? `$${(
                                    orderDetails?.item?.price *
                                    orderDetails?.item?.quantity
                                  ).toFixed(2)}`
                                : 'N/A'}
                            </span>
                            <br />
                            Integrity Tracker Required:{' '}
                            <span className="text-dark">
                              {orderDetails?.integrityTracker ? 'yes' : 'No'}
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Logistics Label */}
                  <div className="  mb-3">
                    <div className="row">
                      <div className="d-flex align-items-center">
                        <h6 className="mb-0">
                          Logistics Label -{' '}
                          <span>
                            <Link
                              href={
                                orderDetails?.shipmentDetails
                                  ? orderDetails?.shipmentDetails?.labelDownload
                                      ?.href
                                  : ''
                              }
                              className="fs-6 link_button"
                              target={
                                orderDetails?.shipmentDetails?.labelDownload
                                  ?.href
                                  ? '_blank'
                                  : '_self'
                              }
                              onClick={(e) => {
                                if (
                                  !orderDetails?.shipmentDetails?.labelDownload
                                    ?.href
                                ) {
                                  e.preventDefault();
                                  toast.error('Link not available');
                                }
                                e.stopPropagation();
                              }}
                            >
                              Click here to view
                            </Link>
                          </span>
                        </h6>
                      </div>
                    </div>
                  </div>

                  {/* Tracking Link */}
                  {/* need to change link address once data added from backend */}
                  {orderDetails?.shipmentDetails?.trackingNumber && (
                    <div className="  mb-3">
                      <div className="row">
                        <div className="d-flex align-items-center">
                          <h6 className="mb-0">
                            Tracking Link -{' '}
                            <span>
                              <Link
                                href={
                                  orderDetails?.shipmentDetails?.trackingLink
                                    ? orderDetails?.shipmentDetails
                                        ?.trackingLink
                                    : ''
                                }
                                className="fs-6 link_button"
                                target={
                                  orderDetails?.shipmentDetails?.trackingLink
                                    ? '_blank'
                                    : '_self'
                                }
                                onClick={(e) => {
                                  if (
                                    !orderDetails?.shipmentDetails?.trackingLink
                                  ) {
                                    e.preventDefault();
                                    toast.error('Link not available');
                                  }
                                  e.stopPropagation();
                                }}
                              >
                                Click here to view
                              </Link>
                            </span>
                          </h6>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="col-8 ">
                    <div className="d-flex card_link">
                      <div className="d-flex gap-2 align-items-center justify-content-center">
                        <h6>NFT Card - </h6>
                        <p
                          className="link_button view-link mt-1 cursor-pointer"
                          onClick={() => {
                            setShowNft(true);
                          }}
                        >
                          View Card
                        </p>
                      </div>

                      <h6 className="m-auto">Current Owner - PPD</h6>
                    </div>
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
                          <th>Price</th>
                          <th>Quantity</th>
                          <th>Total</th>
                        </tr>
                      </thead>
                      {/* tbody */}
                      <tbody>
                        <tr key={orderItems?.name}>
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
                              <>
                                <button
                                  className="btn btn-secondary pb-2"
                                  disabled={loading}
                                  onClick={() => generateQrCodeHandler()}
                                >
                                  {!loading ? (
                                    'show QR for pickup'
                                  ) : (
                                    <>
                                      <span
                                        className="spinner-border spinner-border-sm loader-btn"
                                        role="status"
                                        aria-hidden="true"
                                      ></span>
                                      <span className="sr-only">
                                        {' '}
                                        Loading...
                                      </span>
                                    </>
                                  )}
                                </button>
                                <button className="btn btn-secondary pb-2 mx-2">
                                  Use NFC to pickup
                                </button>
                              </>
                            )}
                          </td>
                          <td className="border-bottom-0 pb-2" />
                          <td colSpan={1} className="fw-medium text-dark ">
                            Overall Estimated Invoice Amount
                          </td>
                          <td className="fw-medium text-dark pb-2">
                            {orderDetails?.item?.price *
                            orderDetails?.item?.quantity
                              ? `$${(
                                  orderDetails?.item?.price *
                                  orderDetails?.item?.quantity
                                ).toFixed(2)}`
                              : 'N/A'}
                          </td>
                        </tr>
                        {/* <tr>
                          <td className="border-bottom-0 pb-2" />
                          <td className="border-bottom-0 pb-2" />
                          <td colSpan={1} className="fw-medium text-dark ">
                            Tax Total :
                          </td>
                          <td className="fw-medium text-dark pb-2">
                            ${orderDetails?.taxTotal ?? 0}
                          </td>
                        </tr>
                        <tr>
                          <td className="border-bottom-0 pb-2" />
                          <td className="border-bottom-0 pb-2" />
                          <td colSpan={1} className="fw-medium text-dark ">
                            Shipping Cost
                          </td>
                          <td className="fw-medium text-dark  pb-2">
                            ${orderCharges.deliveryTotal ?? 0}
                          </td>
                        </tr> */}
                        <tr>
                          <td />
                          <td />
                          <td
                            colSpan={1}
                            className="fw-semi-bold text-dark pb-2"
                          >
                            <strong>Total Amount Paid </strong>
                          </td>
                          <td className="fw-semi-bold text-dark pb-2">
                            <strong>
                              {orderDetails?.item?.price *
                              orderDetails?.item?.quantity
                                ? `$${(
                                    orderDetails?.item?.price *
                                    orderDetails?.item?.quantity
                                  ).toFixed(2)}`
                                : 'N/A'}
                            </strong>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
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
          <NftCardPreview order={OrderData} onClose={() => setShowNft(false)} />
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
          />
        )}
      </Spinner>
    </>
  );
}
