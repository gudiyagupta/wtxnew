import { gql } from '@apollo/client';

export const GET_REVIEW_LIST = gql`
query GetProductWiseReviewBySellerId($sellerId: ID!, $page: Int, $limit: Int, $filter: FilterInput) {
  getProductWiseReviewBySellerId(sellerId: $sellerId, page: $page, limit: $limit, filter: $filter) {
    data {
      ratingId
      productId
      productImage
      productName
      status
      rating
    }
    success
    message
  }
}
`

export const GET_REVIEW_BY_PRODUCT_ID = gql`
query GetReviewsByProductId($productId: ID!) {
  getReviewsByProductId(productId: $productId) {
    success
    message
    data {
      ratingId
      productId
      productImage
      productName
      status
      rating
    }
  }
}`
export const GET_SELLER_DASHBOARD = gql`
query GetDashboardDataBySellerId($sellerId: ID!) {
  getDashboardDataBySellerId(sellerId: $sellerId) {
    message
    success
    data {
      orderByStatus
      ordersPerYearAndMonth
      recentOrders {
        buyerName
        createdAt
        orderNumber
        orderStatus
        total
        updatedAt
      }
      totalCustomers
      totalOrders
    }
  }
}
`