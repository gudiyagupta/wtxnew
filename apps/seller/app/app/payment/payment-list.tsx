"use client"
import React, { useState } from 'react'

const searchPayments = /* GraphQL */ `query SearchPayments(
    $filter: SearchablePaymentFilterInput
    $sort: [SearchablePaymentSortInput]
    $limit: Int
    $nextToken: String
    $from: Int
    $aggregates: [SearchablePaymentAggregationInput]
  ) {
    searchPayments(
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
      nextToken
      total
      aggregateItems {
        name
        result {
          ... on SearchableAggregateScalarResult {
            value
          }
          ... on SearchableAggregateBucketResult {
            buckets {
              key
              doc_count
              __typename
            }
          }
        }
        __typename
      }
      __typename
    }
  }
  ` 

const PaymentList = () => {

    const [listPayments, setListPayments] = useState([]);

    // const fetchListPayments = async () =>{
    //    try {
    //     const response = await 
    //    } catch (error) {
    //     console.log(error);
    //    }
    // }

  return (
    // <div>PaymentList</div>
    <h1 className='display-6 text-center mt-4'>Coming Soon in 2024</h1>

  )
}

export default PaymentList