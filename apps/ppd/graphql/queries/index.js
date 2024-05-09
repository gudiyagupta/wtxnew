import { gql } from '@apollo/client';

export const VERIFY_SOCIAL_LOGIN = gql`
  query VerifySocialLogin($token: String!) {
    verifySocialLogin(token: $token) {
      message
      onboardedStatus
      success
    }
  }
`;

export const GET_RFQ_LIST = gql`
query GetRfqList($status: RfqStatus!) {
  getRfqList(status: $status) {
    list {
      id
      productId
      productImage
      productName
      quantity
      createdAt
      currentBids
      estimateTime
      expectedPrice
      deliveryAddress
      expiryDate
      status
      pickUpAddress
    }
    success
    message
  }
}
`;

export const GET_ORDER_HISTORY = gql`
query GetOrderHistory {
  getOrderHistory {
    data {
      id
      createdAt
      orderStatus
      poId
      total
      ppdPo {
        poId
      }
      seller {
        businessName
        email
      }
      item {
        name
      }
      transportedBy
    }
    success
    message
  }
}
`;
