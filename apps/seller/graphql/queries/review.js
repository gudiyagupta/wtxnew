import { gql } from '@apollo/client';

export const GET_REVIEW_LIST = gql`
query GetProductWiseReviewBySellerId($sellerId: ID!, $page: Int, $limit: Int) {
    getProductWiseReviewBySellerId(sellerId: $sellerId, page: $page, limit: $limit) {
      success
      data {
        ratingId
        productId
        productImage
        productName
        status
        rating
      }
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