/* eslint-disable */
"use client"
import AdminLayout from 'apps/seller/components/admin-layout/admin-layout';
import { API, Amplify } from 'aws-amplify';
import moment from 'moment';
import { useEffect, useRef, useState } from "react";
import { Modal,Button } from 'react-bootstrap';
import toast, { Toaster } from 'react-hot-toast';
import Select from 'react-select';
import awsExports from 'src/aws-exports';


interface IdProps { }

const getOrder = /* GraphQL */ `query GetOrder($id: ID!) {
  getOrder(id: $id) {
    id
    code
    items
    rating
    buyerId
    buyer {
      id
      buyerType
      name
      profile
      image
      taxId
      active
      verified
      phone
      email
      website
      address
      attributes
      images
      documents
      categories
      rating
      age
      gender
      createdAt
      updatedAt
      buyerCartId
      __typename
    }
    sellerId
    seller {
      id
      name
      profile
      image
      taxId
      active
      verified
      phone
      email
      website
      address
      attributes
      images
      documents
      rating
      bank
      age
      gender
      createdAt
      updatedAt
      __typename
    }
    paymentId
    payment {
      id
      buyerId
      userId
      amount
      currency
      status
      paymentIntentId
      paymentIntent
      createdAt
      updatedAt
      __typename
    }
    userId
    user {
      id
      name
      photo
      phone
      email
      role
      deleted
      createdAt
      updatedAt
      __typename
    }
    phone
    currency
    taxTotal
    deliveryTotal
    subTotal
    total
    reason
    pickupAddress
    billingAddress
    deliveryAddress
    orderStatus
    changeLog
    shipmentDetails
    orderDate
    extCarrierId
    serviceCode
    extShipmentId
    rateId
    specialInstructions
    deliveryInstructions
    createdAt
    updatedAt
    __typename
  }
}
` ;

export const updateOrder = /* GraphQL */ `mutation UpdateOrder(
  $input: UpdateOrderInput!
  $condition: ModelOrderConditionInput
) {
  updateOrder(input: $input, condition: $condition) {
    id
  }
}
`;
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

function Id({params}) {
  // const pathname = usePathname()
  // const id = pathname.split('/').pop();
  const id = params.id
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
  const [show,setShow] = useState<Boolean>(false)
  const [status,setStatus] = useState<String>("")
  const [shippingDetails, setShippingDetails] = useState({
    courierName: "",
    otherCourier: "",
    trackingNumber: "",
    link: "",
    instruction: "",
  });

  useEffect(() => {
    Amplify.configure(awsExports);
    if (id) {
      fetchOrder();
    }
  }, [])

  const fetchOrder = async () => {
    setIsLoading(true)
    try {
      const {data} = await API.graphql({query : getOrder,variables:{id : id}})
      setOrderItems(data?.getOrder?.items && JSON.parse(data?.getOrder?.items));
      setBuyerDetails(data?.getOrder?.buyer);
      setDeliveryAddress(JSON.parse(data?.getOrder?.deliveryAddress ?? ""));
      setOrderDetails({
        orderId: data?.getOrder?.code ?? "",
        orderDate: data?.getOrder?.orderDate ?? "",
        orderStatus: data?.getOrder?.orderStatus ?? "",
        orderTotal: data?.getOrder?.total ?? 0
      });
      setOrderCharges({
        subTotal: data?.getOrder?.subTotal ?? 0,
        taxTotal: data?.getOrder?.taxTotal ?? 0,
        total: data?.getOrder?.total ?? 0,
        deliveryTotal: data?.getOrder?.deliveryTotal ?? 0,
      });
      setIsLoading(false);
    } catch (error) {
      console.log("Error Get Order", error)
    }
  }

  async function updateOrderfn() {
    try{
      const orderStatus = status === "accept" ? "READY_FOR_PICKUP" : "CANCELLED"
      const msg = status === "accept" ? "accepted" : "rejected"
      await API.graphql({query : updateOrder,variables:{input : {id , orderStatus}}})
      status === "accept" ? toast.success(`Order has been ${msg}.`) : toast.error(`Order has been ${msg}.`)
      setOrderDetails((prev)=>({...prev,orderStatus}))
      setShow(false)
    }catch(e){
      console.log(e)
    }
  }

  async function updateOrderStatus(status:string){
    try {
      await API.graphql({query : updateOrder,variables:{input : {id , orderStatus:status}}})
      toast.success(`Order status has been updated to ${status}.`) 
      setOrderDetails((prev)=>({...prev,orderStatus : status}))
    } catch (error) {
      console.log(error)
    }
  }


  return (
    <AdminLayout>
      <div>
      <Toaster />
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
                      {orderDetails?.orderStatus !== "OPEN" && (
                        <Select
                          placeholder="Change Order Status"
                          options={[{label :"IN_TRANSIT" , value : "IN_TRANSIT"},{label :"DELIVERED" , value : "DELIVERED"},{label :"RETURNED" , value : "RETURNED"},{label :"CANCELLED" , value : "CANCELLED"}]}
                          styles={{
                              control: (baseStyles, state) => ({
                                  ...baseStyles,
                                  height: '40px',
                                  borderColor: '#e3ebf6'
                              }),
                          }}
                        onChange={(e) => updateOrderStatus(e?.value!)}
                    />
                      )}
                      {orderDetails?.orderStatus === "OPEN" &&(
                        <>
                         <button className='btn btn-primary rounded me-1'  onClick={()=>{
                        setStatus("accept")
                        setShow(true)}}>Accept</button>
                        <button className='btn btn-danger rounded'  onClick={()=>{
                            setStatus("reject")
                            setShow(true)}}>Reject</button>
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
                              Order Date: <span className="text-dark">{moment(orderDetails?.orderDate).local().format("D-MMM-YY, HH:mm").toString()}</span><br />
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
                              <td><span className="text-body">${orderItem?.price?.toFixed(2)}</span></td>
                              <td>{orderItem.quantity}<span> {orderItem.unit}</span></td>
                              <td>${(orderItem.quantity * orderItem.price)?.toFixed(2)}</td>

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
      <Modal centered size='sm' show={show} onHide={() => setShow(false)}>
          <form onSubmit={(e) => {
            e.preventDefault()
            updateOrderfn()
          }}>
            <Modal.Header>
              <Modal.Title className='mx-auto'>Are you Sure ?</Modal.Title>
            </Modal.Header>
            <Modal.Footer className='d-flex justify-content-center '>
              <Button variant="light" onClick={() => setShow(false)}>No</Button>
              <Button  type="submit"> Yes</Button>
            </Modal.Footer>
          </form>
        </Modal>
    </AdminLayout>
  );
}

export default Id;