import { gql } from '@apollo/client';

// list ticket
export const LIST_TICKET_API = gql`
query ListTicket($sortOrder: searchTicket, $filters: filtersInput) {
  listTicket(sortOrder: $sortOrder, filters: $filters) {
    success
    message
    data
  }
}
`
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
}
`

export const ADD_MANUAL_BANK = gql`
  mutation AddBankAccount($input: AddBankAccountInput!) {
    addBankAccount(input: $input) {
      data {
        id
        country
        paymentDetails
        isVerified
        createdAt
        updatedAt
        userId
      }
      success
      message
    }
  }
`;
export const UPDATE_MANUAL_BANK = gql`
  mutation UpdateBankAccount($input: UpdateBankAccountInput!) {
    updateBankAccount(input: $input) {
      data {
        id
        country
        paymentDetails
        isVerified
        createdAt
        updatedAt
        userId
      }
      success
      message
    }
  }
`

export const GET_BANK_ACCOUNT_DETAIL = gql`
  query GetBankAccount {
    getBankAccount {
      data {
        id
        country
        paymentDetails
        isVerified
        createdAt
        updatedAt
        userId
      }
      success
      message
    }
  }
`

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
      }
      productName
    }
  }
}
 `

export const GET_TRANSACTIONS = gql`
 query GetTransactions($transactionStatus: PaymentStatusKey, $skip: Int, $limit: Int) {
  getTransactions(transactionStatus: $transactionStatus, skip: $skip, limit: $limit) {
    success
    message
    items {
      orderId
      amount
      currency
      transactionStatus
      createdAt
      id
      referenceId
      image
      paymentBy
    }
    pagination {
      totalCount
      hasMore
      limit
      skip
    }
  }
}
`
