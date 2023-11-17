import { Metadata } from 'next'
import React, { useEffect } from 'react'

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `Order Success - WorldTradeX`,
  }
}

const ordersByPaymentId = /* GraphQL */ `query OrdersByPaymentId(
  $paymentId: ID!
  $sortDirection: ModelSortDirection
  $filter: ModelOrderFilterInput
  $limit: Int
  $nextToken: String
) {
  ordersByPaymentId(
    paymentId: $paymentId
    sortDirection: $sortDirection
    filter: $filter
    limit: $limit
    nextToken: $nextToken
  ) {
    items {
      id
      code
      items
      rating
      buyerId
      sellerId
      paymentId
      userId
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
    nextToken
    __typename
  }
}
`

const page = () => {

  const fetchOrdersByPayment = async () =>{
    try {
      const response = await "     "
    } catch (error) {
      console.log(error);
    }
  }

  useEffect(() =>{
    fetchOrdersByPayment()
  }, [])


  return (
    <div className="container my-2">
      <div className="row">
       <div className="col-lg-6">
       <img src="https://wtx-cdn.s3.amazonaws.com/img/order-placed-new.png" alt="" className="img-fluid" style={{width: '500px'}} />
        {/* <a href="/orders" className='btn btn-dark px-3' style={{ width: 'fit-content' }}>View Your Orders</a> */}
       </div>
      </div>
    </div>
  )
}

export default page 