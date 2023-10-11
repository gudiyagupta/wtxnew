/* eslint-disable */
"use client"
import Header from '../../../../../../libs/shared/ui/src/components/header/header';
// import Layout from '../../../../components/layout/layout';
import { GraphQLQuery } from '@aws-amplify/api';
import AdminLayout from 'apps/seller/components/admin-layout/admin-layout';
import { API, Amplify } from 'aws-amplify';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from "react";
import awsExports from 'src/aws-exports';


interface IdProps { }

const getOrder = /* GraphQL */ `
  query GetOrder($id: ID!) {
    getOrder(id: $id) {
      buyer {
        email
        id
        name
        phone
      }
      paymentStatus
      shipmentDetails
      items
      orderDate
      orderStatus
      deliveryAddress
      createdAt
      subTotal
      taxTotal
      total
      code
    }
  }
`;
interface GetOrderQuery {
  getOrder?: Order
};

interface Order {
  id: string,
  code?: string,
  items?: string,
  buyer?: BuyerDetails,
  taxTotal?: number | null,
  subTotal?: number | null,
  total?: number,
  deliveryAddress?: string | null,
  orderStatus?: OrderStatus,
  paymentStatus?: PaymentStatus | null,
  shipmentDetails?: string | null,
  orderDate: string,
  createdAt: string,
  deliveryTotal?: number | null,
}

interface OrderItem {
  unit: number,
  quantity: number,
  price: number,
  name: string
  thumbnail: string
}
interface OrderDetails {
  orderId: string,
  orderDate: string,
  orderStatus: string,
  orderTotal: number | string
}

interface OrderCharges {
  subTotal: number,
  taxTotal: number,
  total: number,
  deliveryTotal: number,
}

interface BuyerDetails {
  id: string,
  name: string,
  email: string,
  phone: string
}

interface DeliveryAddress {
  address_line1: string,
  address_line2: string,
  city: string,
  state: string,
  country: string,
  postal_code: string
}
enum OrderStatus {
  OPEN = "OPEN",
  READY_FOR_PICKUP = "READY_FOR_PICKUP",
  IN_TRANSIT = "IN_TRANSIT",
  DELIVERED = "DELIVERED",
  RETURN_REQUESTED = "RETURN_REQUESTED",
  RETURN_ACCEPTED = "RETURN_ACCEPTED",
  RETURN_REJECTED = "RETURN_REJECTED",
  RETURNED = "RETURNED",
  CLOSED = "CLOSED",
  CANCELLED = "CANCELLED",
}

enum PaymentStatus {
  INITIATED = "INITIATED",
  PENDING = "PENDING",
  PROCESSING = "PROCESSING",
  REFUND_PROCESSING = "REFUND_PROCESSING",
  REFUNDED = "REFUNDED",
  SUCCEEDED = "SUCCEEDED",
  FAILED = "FAILED",
}

function Id(props: IdProps) {
  const pathname = usePathname()
  const id = pathname.split('/').pop();
  const [orderItems, setOrderItems] = useState<OrderItem[]>([])
  const [orderCharges, setOrderCharges] = useState<OrderCharges>({
    subTotal: 0,
    taxTotal: 0,
    deliveryTotal: 0,
    total: 0,
  })
  const [buyerDetails, setBuyerDetails] = useState<BuyerDetails>()
  const [deliveryAddress, setDeliveryAddress] = useState<DeliveryAddress>()
  const [orderDetails, setOrderDetails] = useState<OrderDetails>({ orderId: "", orderStatus: "", orderDate: "", orderTotal: "" });
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    Amplify.configure(awsExports);

    if (id) {
      fetchOrder();
    }
  }, [])

  const fetchOrder = async () => {
    setIsLoading(true)
    try {
      const res = await API.graphql<GraphQLQuery<GetOrderQuery>>({
        query: getOrder,
        variables: { id }
      })
      setOrderItems(res.data?.getOrder?.items && JSON.parse(res.data?.getOrder?.items));
      setBuyerDetails(res.data?.getOrder?.buyer);
      setDeliveryAddress(JSON.parse(res.data?.getOrder?.deliveryAddress ?? ""));
      setOrderDetails({
        orderId: res.data?.getOrder?.code ?? "",
        orderDate: res.data?.getOrder?.orderDate ?? "",
        orderStatus: res.data?.getOrder?.orderStatus ?? "",
        orderTotal: res.data?.getOrder?.total ?? 0
      });
      setOrderCharges({
        subTotal: res.data?.getOrder?.subTotal ?? 0,
        taxTotal: res?.data?.getOrder?.taxTotal ?? 0,
        total: res.data?.getOrder?.total ?? 0,
        deliveryTotal: res?.data?.getOrder?.deliveryTotal ?? 0,
      });
      setIsLoading(false);
    } catch (error) {
      console.log("Error Get Order", error)
    }
  }

  return (
    <AdminLayout>
      <div>
        <Header heading='Products' activePage='Products' btnName='Back to All Orders ' btnClass='primary' url='/orders' />
        <div className="row ">
          <div className="col-xl-12 col-12 mb-5">
            {/* card */}
            <div className="card h-100 card-lg">
              <div className="card-body p-6">
                {isLoading ?
                  (<><div className="d-flex justify-content-center align-items-lg-center h-100">
                    <div className="spinner-border primary" role="status">
                    </div>
                  </div></>) :
                  (<>
                    <div className="d-md-flex justify-content-between">
                      <div className="d-flex align-items-center mb-2 mb-md-0">
                        <h2 className="mb-0">Order ID: {orderDetails.orderId}</h2>
                        <span className="badge bg-light-warning text-dark-warning ms-2">{orderDetails.orderStatus}</span>
                      </div>
                      {/* select option */}
                      <div className="mb-2 mb-md-0">
                        <button className='btn btn-primary rounded' data-bs-toggle="modal" data-bs-target={`#${orderDetails.orderId}`}>Cancel order</button>
                      </div>
                      {/* button */}
                    </div>
                    <div className="mt-8">
                      <div className="row">
                        {/* address */}
                        <div className="col-lg-4 col-md-4 col-12">
                          <div className="mb-6">
                            <h6>Customer Details</h6>
                            <p className="mb-1 lh-lg">{buyerDetails?.name}<br />
                              {buyerDetails?.email}<br />
                              {buyerDetails?.phone}</p>
                          </div>
                        </div>
                        {/* address */}
                        <div className="col-lg-4 col-md-4 col-12">
                          <div className="mb-6">
                            <h6>Shipping Address</h6>
                            <p className="mb-1 lh-lg">{deliveryAddress?.address_line1}<br />
                              {deliveryAddress?.address_line2}<br />
                              {deliveryAddress?.city}, {deliveryAddress?.state}<br />
                              {deliveryAddress?.postal_code} {deliveryAddress?.country}</p>
                          </div>
                        </div>
                        {/* address */}
                        <div className="col-lg-4 col-md-4 col-12">
                          <div className="mb-6">
                            <h6>Order Details</h6>
                            <p className="mb-1 lh-lg">Order ID: <span className="text-dark">{orderDetails.orderId}</span><br />
                              Order Date: <span className="text-dark">{orderDetails.orderDate}</span><br />
                              Order Total: <span className="text-dark">${orderDetails.orderTotal}</span></p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </>)
                }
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
                        {
                          orderItems && orderItems.map((orderItem: OrderItem, index: number) => (
                            <tr key={orderItem.name}>
                              <td>
                                <a href="#" className="text-inherit">
                                  <div className="d-flex align-items-center">
                                    <div>
                                      <img src={orderItem.thumbnail} className="icon-shape icon-lg" />
                                    </div>
                                    <div className="ms-lg-4 mt-2 mt-lg-0">
                                      <h5 className="mb-0 h6">
                                        {orderItem.name}
                                      </h5>
                                    </div>
                                  </div>
                                </a>
                              </td>
                              <td><span className="text-body">${orderItem.price}</span></td>
                              <td>{orderItem.quantity}<span> {orderItem.unit}</span></td>
                              <td>${orderItem.quantity * parseFloat(orderItem.price.toFixed(2))}</td>

                            </tr>
                          ))
                        }
                        <tr>
                          <td className="border-bottom-0 pb-0" />
                          <td className="border-bottom-0 pb-0" />
                          <td colSpan={1} className="fw-medium text-dark ">
                            {/* text */}
                            Sub Total :
                          </td>
                          <td className="fw-medium text-dark ">
                            {/* text */}
                            ${orderCharges.subTotal}
                          </td>
                        </tr>
                        <tr>
                          <td className="border-bottom-0 pb-0" />
                          <td className="border-bottom-0 pb-0" />
                          <td colSpan={1} className="fw-medium text-dark ">
                            {/* text */}
                            Tax Total :
                          </td>
                          <td className="fw-medium text-dark ">
                            {/* text */}
                            ${orderCharges.taxTotal ?? 0}
                          </td>
                        </tr>
                        <tr>
                          <td className="border-bottom-0 pb-0" />
                          <td className="border-bottom-0 pb-0" />
                          <td colSpan={1} className="fw-medium text-dark ">
                            {/* text */}
                            Shipping Cost
                          </td>
                          <td className="fw-medium text-dark  ">
                            {/* text */}
                            ${orderCharges.deliveryTotal ?? 0}
                          </td>
                        </tr>
                        <tr>
                          <td />
                          <td />
                          <td colSpan={1} className="fw-semi-bold text-dark ">
                            {/* text */}
                            Grand Total
                          </td>
                          <td className="fw-semi-bold text-dark ">
                            {/* text */}
                            ${orderCharges.total}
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
      {/* DELETE CATEGORY */}
      <div className="modal fade" id={`${orderDetails.orderId}`} tabIndex={-1} role="dialog" aria-labelledby="exampleModalCenterTitle" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content">
            <div className="modal-body">
              <div className="row">
                <div className="col-lg-12 col-12 d-flex justify-content-center">
                  <h6>Are you sure you want to cancel "{orderDetails.orderId}" ?</h6>
                </div>
              </div>
            </div>
            <div className='d-flex justify-content-center gap-2 m-3'>
              <button type="button" className="btn btn-danger" data-bs-dismiss="modal">No</button>
              <button type="button" className="btn btn-success">Yes</button>
            </div>
          </div>
        </div>
      </div>

    </AdminLayout>
  );
}

export default Id;
