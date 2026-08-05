import { gql } from '@apollo/client';

// list ticket
export const LIST_TICKET_API = gql`
query ListTicket($sortOrder: searchTicket, $filters: filtersInput) {
  listTicket(sortOrder: $sortOrder, filters: $filters) {
    success
    message
    data
  }
}`

export const GET_TICKET_STATUS_COUNTS = gql`
query GetTicketStatusCounts {
  getTicketStatusCounts {
    success
    message
    totalCount
    statusCounts {
      pending
      open
      solved
      closed
    }
  }
}`

// LIST ORDERS
 export const LIST_ORDERS = gql`
  query ListOrders($searchText: String) {
  listOrders(searchText: $searchText) {
    success
    message
    data {
      id
      orderStatus
      createdAt
      total
      poType
      serviceType
      trackerData {
        pallets
        boxesPerPallet
        trackerPerPallet
        trackerRequired
        trackerCost
        isPayed
        trackerOrderStatus
        trackingLink
      }
      item {
        id
        farmId
        image
        name
        price
        quantity
        unit
        weight
      }
      productName
    }
  }
}
 `

export const GET_TRANSACTIONS = gql`
 query GetPaymentDetailsBySellerId($sellerId: String!, $page: Int, $limit: Int, $filter: PaymentFilterInput) {
  getPaymentDetailsBySellerId(SellerId: $sellerId, page: $page, limit: $limit, filter: $filter) {
    data {
      id
      amount
      buyerId
      createdAt
      currency
      paymentIntent
      paymentIntentId
      sendBy
      status
      transactionStatus
      paymentBy
      paymentFlow
      updatedAt
      userId
      referenceId
      image
      orderNumber
      payoutStatus
      payOutData {
        payoutDate
        accountDetails
        fullName
        email
        payoutTransactionId
      }
      fees
    }
    success
    message
    pagination {
      lastEvaluatedKey
      totalCount
      hasMore
      page
      limit
      skip
    }
  }
}
`
