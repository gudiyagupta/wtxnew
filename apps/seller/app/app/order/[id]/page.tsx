'use client';
import { API } from 'aws-amplify';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { Button, Modal } from 'react-bootstrap';
import toast, { Toaster } from 'react-hot-toast';
import Select from 'react-select';
import shipment from '../../../../data/shipment.json';
import { useParams, useRouter } from 'next/navigation';
import OrderDataListing from '../../../../data/order_status.json';
import Link from 'next/link';
import PickupQr from '../../../../components/modal/pickup-qr';
import { GET_ORDER_DETAIL } from '../../../../graphql/queries/order';
import { useQuery } from '@apollo/client';
import { jwtDecode } from 'jwt-decode';

interface buyerProps {
  name: string;
  firstName: string;
  lastName: string;
  email:string;
  phone:string;
}

interface fromDeliveryProps{
  addressLine1: string,
  addressLine2: string,
  city: string,
  state: string,
  pincode: string,
  country: string,
}

interface ordeProps{
  id: string;
  orderStatus: string | null,
  orderDate: string,
  orderTotal: string,
  pickupDate:string;
}

export default function OrderDetails({ params }: any) {
  const orderStatusData = OrderDataListing;
  const { id } = useParams();
  const router = useRouter();
  const [orderItems, setOrderItems] = useState([]);
  const [showQr, setShowQr] = useState(false);
  const [currentSellerId, setCurrentSellerId] = useState<any>(null);
  const [orderCharges, setOrderCharges] = useState({
    subTotal: 0,
    taxTotal: 0,
    deliveryTotal: 0,
    total: 0,
  });
  const [buyerDetails, setBuyerDetails] = useState<buyerProps>();
  const [deliveryAddress, setDeliveryAddress] = useState<fromDeliveryProps>();
  const [orderDetails, setOrderDetails] = useState<ordeProps>();
  const [isLoading, setIsLoading] = useState(true);
  const [show, setShow] = useState(false);
  const [status, setStatus] = useState('');
  const { data: orderDetailData } = useQuery(GET_ORDER_DETAIL, {
    variables: {
      // sellerId: currentSellerId?.userId,
      sellerId:'0e9414e3-c459-4f0d-b2c7-cc3abebb57f0',
      orderId: id,
    },
  });

  useEffect(() => {
    if (orderDetailData) {
      fetchOrder();
    }
  }, [orderDetailData]);

  const fetchOrder = async () => {
    setIsLoading(true);
    try {
    console.log(orderDetailData, "orderDetailDataorderDetailData")      
      setOrderItems(
        orderDetailData?.getOrder?.items &&
          JSON.parse(orderDetailData?.getOrder?.items)
      );
      setBuyerDetails(orderDetailData?.getOrderDetailsById?.data?.buyer);
      // setDeliveryAddress(JSON.parse(orderDetailData?.getOrder?.deliveryAddress ?? ''));
      setDeliveryAddress(orderDetailData?.getOrderDetailsById?.data?.pickupAddress)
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

  async function updateOrderfn() {
    // try {
    //   const orderStatus =
    //     status === 'accept' ? 'READY_FOR_PICKUP' : 'CANCELLED';
    //   const msg = status === 'accept' ? 'accepted' : 'rejected';
    //   await API.graphql({
    //     query: updateOrder,
    //     variables: { input: { id, orderStatus } },
    //   });
    //   status === 'accept'
    //     ? toast.success(`Order has been ${msg}.`)
    //     : toast.error(`Order has been ${msg}.`);
    //   setOrderDetails((prev) => ({ ...prev, orderStatus }));
    //   setShow(false);
    // } catch (e) {
    //   console.log(e);
    // }
  }

  async function updateOrderStatus(status: any) {
    // try {
    //   await API.graphql({
    //     query: updateOrder,
    //     variables: {
    //       input: {
    //         id,
    //         orderStatus: status,
    //         shipmentDetails: JSON.stringify(shipment),
    //       },
    //     },
    //   });
    //   toast.success(`Order status has been updated to ${status}.`);
    //   setOrderDetails((prev) => ({ ...prev, orderStatus: status }));
    // } catch (error) {
    //   toast.error('Failed to update order.');
    //   console.log(error);
    // }
  }

  const handleClose = () => {
    setShowQr(false);
  };

  useEffect(() => {
    if (id) {
      fetchOrder();
    }
  }, []);

  useEffect(() => {
    // Decode the JWT token when the component mounts
    const getToken = window.localStorage.getItem('accessToken');
    if (getToken) {
      const decoded = jwtDecode(getToken);
      setCurrentSellerId(decoded);
    }
  }, []);

  return (
    <>
      <div>
        <Toaster />
        <div className="text-end py-5">
          <button className="btn btn-outline-secondary sub_button mx-4">
            Track your order
          </button>
          <button
            className="btn btn-dark"
            onClick={() => router.push('/app/order')}
          >
            Back
          </button>
        </div>
        <div className="row ">
          <div className="col-xl-12 col-12 mb-5">
            {/* card */}
            <div className="card h-100 card-lg">
              <div className="card-body p-6">
                {isLoading ? (
                  <>
                    <div className="d-flex justify-content-center align-items-lg-center h-100">
                      <div
                        className="spinner-border primary"
                        role="status"
                      ></div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="d-md-flex justify-content-between">
                      <div className="d-flex align-items-center mb-2 mb-md-0">
                        <div className="d-block">
                          <h2 className="mb-0">
                            Order ID: {orderDetails?.id ? orderDetails?.id : ""}
                          </h2>
                          {/* Static data */}
                          <h6 className="m-auto mt-2">Ref. RFQ ID: ABCD1234</h6>
                        </div>
                        <span
                          className={`${
                            orderStatusData?.data?.find(
                              (data: any) =>
                                data?.orderStatus ===
                                  orderDetails?.orderStatus && data?.order_css
                            )?.order_css
                          } ms-2 mb-6`}
                        >
                          {
                            orderStatusData?.data?.find(
                              (data: any) =>
                                data?.orderStatus ===
                                  orderDetails?.orderStatus && data?.order_css
                            )?.search_value
                          }
                        </span>
                      </div>

                      {/* select option */}
                      <div className="mb-2 mb-md-0">
                        {orderDetails?.orderStatus !== 'OPEN' && (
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
                            onChange={(e) => updateOrderStatus(e?.value)}
                          />
                        )}
                        {orderDetails?.orderStatus === 'OPEN' && (
                          <>
                            <button
                              className="btn btn-primary rounded me-1"
                              onClick={() => {
                                setStatus('accept');
                                setShow(true);
                              }}
                            >
                              Accept
                            </button>
                            <button
                              className="btn btn-danger rounded"
                              onClick={() => {
                                setStatus('reject');
                                setShow(true);
                              }}
                            >
                              Reject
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
                              {buyerDetails?.name ? buyerDetails?.name : buyerDetails?.firstName ? `${buyerDetails?.firstName} ${buyerDetails?.lastName}`: ""}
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
                              <span className="text-dark">Company Name</span>
                              <br />
                              Driver -{' '}
                              <span className="text-dark">+1 132 412 5234</span>
                              <br />
                              Pick up Address -{' '}
                              <span className="text-dark">
                               {`${deliveryAddress?.addressLine1 ? deliveryAddress?.addressLine1 : "N/A"}
                               ${deliveryAddress?.addressLine2 && deliveryAddress?.addressLine2}`}
                                <br />{`${deliveryAddress?.city},${deliveryAddress?.state}, ${deliveryAddress?.country}`}
                                <br />
                               {deliveryAddress?.pincode ? deliveryAddress?.pincode : ""}
                              </span>
                              <br />
                              Pickup date & time -{' '}
                              <span className="text-dark">
                                 {moment(orderDetails?.pickupDate)
                                  .local()
                                  .format('D-MMM-YY, HH:mm')
                                  .toString()}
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
                                {/* {orderDetails.orderId} */}
                              </span>
                              <br />
                              Order Date:{' '}
                              <span className="text-dark">
                                {moment(orderDetails?.orderDate)
                                  .local()
                                  .format('D-MMM-YY, HH:mm')
                                  .toString()}
                              </span>
                              <br />
                              Order Total:{' '}
                              <span className="text-dark">
                                {/* ${orderDetails.orderTotal} */}
                              </span><br/>
                              Integrity Tracker Required:{' '}
                              <span className="text-dark">Yes</span>
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                    {/* Static data */}
                    <div className="col-8 ">
                      <div className="d-flex card_link">
                        <h6 className="">
                          NFT Card -{' '}
                          <Link href="">
                            https://etherscan.io/token/0xf4ecc1c74d120649f6598c7a217abafdf76cd4f
                          </Link>
                        </h6>
                        <h6 className="m-auto">Current Owner - PPD</h6>
                      </div>
                    </div>
                  </>
                )}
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
                        {orderItems &&
                          orderItems.map((orderItem: any) => (
                            <tr key={orderItem?.name}>
                              <td>
                                <a href="#" className="text-inherit">
                                  <div className="d-flex align-items-center">
                                    <div>
                                      <img
                                        src={orderItem?.thumbnail}
                                        className="icon-shape icon-lg"
                                      />
                                    </div>
                                    <div className="ms-lg-4 mt-2 mt-lg-0">
                                      <h5 className="mb-0 h6">
                                        {orderItem.name}
                                      </h5>
                                    </div>
                                  </div>
                                </a>
                              </td>
                              <td>
                                <span className="text-body">
                                  ${orderItem?.price?.toFixed(2)}
                                </span>
                              </td>
                              <td>
                                {orderItem.quantity}
                                <span> {orderItem.unit}</span>
                              </td>
                              <td>
                                $
                                {(
                                  orderItem.quantity * orderItem.price
                                )?.toFixed(2)}
                              </td>
                            </tr>
                          ))}
                        <tr>
                          <td className="border-bottom-0 pb-2">
                            <button
                              className="btn btn-secondary pb-2"
                              onClick={() => setShowQr(true)}
                            >
                              show QR for pickup
                            </button>
                            <button className="btn btn-secondary pb-2 mx-2">
                              Use NFC to pickup
                            </button>
                          </td>
                          <td className="border-bottom-0 pb-2" />
                          <td colSpan={1} className="fw-medium text-dark ">
                            {/* text */}
                            Sub Total :
                          </td>
                          <td className="fw-medium text-dark pb-2">
                            {/* text */}${orderCharges.subTotal}
                          </td>
                        </tr>
                        <tr>
                          <td className="border-bottom-0 pb-2" />
                          <td className="border-bottom-0 pb-2" />
                          <td colSpan={1} className="fw-medium text-dark ">
                            {/* text */}
                            Tax Total :
                          </td>
                          <td className="fw-medium text-dark pb-2">
                            {/* text */}${orderCharges.taxTotal ?? 0}
                          </td>
                        </tr>
                        <tr>
                          <td className="border-bottom-0 pb-2" />
                          <td className="border-bottom-0 pb-2" />
                          <td colSpan={1} className="fw-medium text-dark ">
                            {/* text */}
                            Shipping Cost
                          </td>
                          <td className="fw-medium text-dark  pb-2">
                            {/* text */}${orderCharges.deliveryTotal ?? 0}
                          </td>
                        </tr>
                        <tr>
                          <td />
                          <td />
                          <td
                            colSpan={1}
                            className="fw-semi-bold text-dark pb-2"
                          >
                            {/* text */}
                            <strong>Grand Total</strong>
                          </td>
                          <td className="fw-semi-bold text-dark pb-2">
                            {/* text */}
                            <strong> ${orderCharges.total}</strong>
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
      </div>
      {showQr && <PickupQr onClose={handleClose} />}
      <Modal centered size="sm" show={show} onHide={() => setShow(false)}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateOrderfn();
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
    </>
  );
}
