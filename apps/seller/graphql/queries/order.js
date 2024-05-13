import { gql } from '@apollo/client';
export const GET_ORDER_LIST = gql`
query GetOrderListBySellerId($sellerId: String!, $orderNumber: String, $filter: OrderFilterInput, $page: Int, $limit: Int) {
  getOrderListBySellerId(SellerId: $sellerId, orderNumber: $orderNumber, filter: $filter, page: $page, limit: $limit) {
    success
    message
    data {
      totalAmount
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
      orderNumber
      orderId
      id
      date
      createdAt
      code
      buyerName
      amount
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
        orderNumber
        id
        createdAt
        buyerName
        amount
      }
    }
  }
`;
