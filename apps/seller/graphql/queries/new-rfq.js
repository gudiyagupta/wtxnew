import { gql } from '@apollo/client';

export const GET_CURRENT_ORDER_STATUS=gql`
query GetCurrentOrderStatus($rfqId: String, $rfqType: RfqType) {
  getCurrentOrderStatus(rfqId: $rfqId, rfqType: $rfqType) {
    data {
      orderStatus
      timeline
    }
    success
    message
  }
}
`
export const GET_CURRENT_ORDER_STATUS_BY_ORDER_ID=gql`
query GetCurrentOrderStatus($orderId: String) {
  getCurrentOrderStatus(orderId: $orderId) {
    data {
      orderStatus
      timeline
    }
    success
    message
  }
}
`
export const CONFIRM_PICKUP_DATE=gql`
mutation UpdatePickupDate($poId: String!, $pickupDate: String!) {
  updatePickupDate(poId: $poId, pickupDate: $pickupDate) {
    success
    message
    data
    statusCounts {
      new
      pending
      open
      solved
      closed
    }
    totalCount
  }
}

`