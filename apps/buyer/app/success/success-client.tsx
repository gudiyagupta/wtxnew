"use client"
import { GraphQLQuery } from '@aws-amplify/api';
import { API } from 'aws-amplify';
import React, { useEffect, useState } from 'react'

const paymentsByPaymentIntentId = /* GraphQL */ `query PaymentsByPaymentIntentId(
    $paymentIntentId: String!
    $sortDirection: ModelSortDirection
    $filter: ModelPaymentFilterInput
    $limit: Int
    $nextToken: String
  ) {
    paymentsByPaymentIntentId(
      paymentIntentId: $paymentIntentId
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
        items {
            id
            orders {
              items {
                id
              }
            }
          }
      nextToken
      __typename
    }
  }
  `

const SuccessClient = () => {

    const [orderId, setOrderId] = useState("")
    const [clientSecret, setClientSecret] = useState("")

    useEffect(() =>{
        setClientSecret(JSON.parse(window.localStorage.getItem("clientSecret") || "")?.split('_secret')[0])
    },[])

    const fetchOrdersByPayment = async () => {
        try {
            const response = await API.graphql<GraphQLQuery<any>>({
                query: paymentsByPaymentIntentId,
                variables: { paymentIntentId: clientSecret }
            });
            setOrderId(response?.data?.paymentsByPaymentIntentId?.items[0].orders?.items[0]?.id)
        } catch (error) {
            console.log(error);
        }
    }

    useEffect(() => {
        fetchOrdersByPayment()
    }, [clientSecret])




    return (
        <a href={`/app/orders/${orderId}`} className='btn btn-dark px-3 mb-5' style={{ width: 'fit-content' }}>{orderId ? 'View Your Orders' : 'Loading...'}</a>
    )
}

export default SuccessClient


