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
query GetSellerRatingsAndReviewsForProduct($productId: ID!) {
  getSellerRatingsAndReviewsForProduct(productId: $productId) {
    data {
      id
      title
      comment
      createdAt
      isVerified
      media
      rating
      updatedAt
      productName
      buyerName
    }
    success
    message
  }
}
`

export const GET_SELLER_DASHBOARD = gql`
query GetDashboardDataBySellerId($sellerId: ID!) {
  getDashboardDataBySellerId(sellerId: $sellerId) {
    success
    message
    data {
      totalOrders
      totalCustomers
      ordersPerYearAndMonth
      orderByStatus
      recentOrders {
        orderNumber
        buyerName
        createdAt
        updatedAt
        total
        orderStatus
      }
      totalEarnings
    }
  }
}
`