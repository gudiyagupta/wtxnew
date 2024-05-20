import { gql } from '@apollo/client';
export const GET_ORDER_LIST = gql`
  query GetOrderListBySellerId($sellerId: String!) {
    getOrderListBySellerId(SellerId: $sellerId) {
      success
      message
      data {
        id
        orderNumber
        buyerName
        products {
          productname
          quantity
          unit
          weight
          price
        }
        status
        amount
        createdAt
        orderId
        date
        totalAmount
        code
      }
    }
  }
`;

export const GET_ORDER_DETAIL = gql`
  query GetOrderDetailsById($orderId: String!) {
    getOrderDetailsById(orderId: $orderId) {
      success
      message
      data {
        status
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
        documents {
          id
          name
          type
          url
        }
        orderNumber
        id
        createdAt
        buyerName
        amount
      }
    }
  }
`;
