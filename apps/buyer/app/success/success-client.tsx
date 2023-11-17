"use client"
import React, { useEffect } from 'react'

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

const SuccessClient = () => {

    const fetchOrdersByPayment = async () =>{
        try {
          const response = await " "
        } catch (error) {
          console.log(error);
        }
      }
    
      useEffect(() =>{
        fetchOrdersByPayment()
      }, [])
    

  return (
           <a href="/orders" className='btn btn-dark px-3 mb-5' style={{ width: 'fit-content' }}>View Your Orders</a> 
  )
}

export default SuccessClient