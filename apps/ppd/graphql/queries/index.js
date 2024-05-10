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
      changeRequest {
        message
      }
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

export const GET_RFQ_VIEW_DETAIL = gql`
query GetRFQViewDetail($input: GetRfqDetail!) {
  getRfqViewDetail(input: $input) {
    data {
      deliveryAddress
      id
      productName
      quoteAdditionalNotes
      productImage
      category
      subCategory
      detailRequirements
      buyerName
      businessName
      businessType
      phoneNo
      since
      ordersPerYear
      expectedPrice
      estimatedDeliveryTime {
        address1
        address2
        address3
      }
      createdAt
      packageDimensions {
        boxCount
        height
        length
        measurementUnit
        unit
        weigth
        width
      }
      quoteId
      additionalNotes
      overallPrice
    }
    
    message
    success
  }
}
`;