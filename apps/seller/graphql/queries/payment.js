import { gql } from '@apollo/client';
export const GET_PAYMENT_DETAILS = gql`
  query GetPaymentDetailsBySellerId(
    $sellerId: String!
    $page: Int
    $limit: Int
    $filter: PaymentFilterInput
  ) {
    getPaymentDetailsBySellerId(
      SellerId: $sellerId
      page: $page
      limit: $limit
      filter: $filter
    ) {
      success
      message
      data {
        id
        amount
        buyerId
        createdAt
        currency
        paymentIntent
        paymentIntentId
        status
        updatedAt
        userId
        orderNumber
      }
    }
  }
`;
export const GET_PAYMENT_DETAILS_BY_ID = gql`
query GetPaymentDetailsById($sellerId: ID!, $paymentId: ID!) {
  getPaymentDetailsById(SellerId: $sellerId, paymentId: $paymentId) {
    success
    message
    data {
      product {
        id
        coverImage
        productName
        stock
        unitPrice
        unitType
        createdAt
        status
        farmName
        productCategoryName
        productname
        quantity
        unit
        weight
        price
        name
        image
        total
      }
      payment {
        id
        amount
        buyerId
        createdAt
        currency
        paymentIntent
        paymentIntentId
        status
        updatedAt
        userId
        orderNumber
      }
      order {
        id
        orderNumber
        buyerName
        products {
          id
          coverImage
          productName
          stock
          unitPrice
          unitType
          createdAt
          status
          farmName
          productCategoryName
          productname
          quantity
          unit
          weight
          price
          name
          image
          total
        }
        status
        amount
        createdAt
        orderId
        date
        totalAmount
        code
      }
      buyer {
        id
        name
        email
        phone
      }
    }
  }
}`