import { gql } from '@apollo/client';

export const GET_REVIEW_LIST = gql`
  query GetProductWiseReviewBySellerId(
    $sellerId: ID!
    $page: Int
    $limit: Int
    $filter: FilterInput
  ) {
    getProductWiseReviewBySellerId(
      sellerId: $sellerId
      page: $page
      limit: $limit
      filter: $filter
    ) {
      data {
        ratingId
        buyerId
        createdAt
        isVerified
        media {
          id
          name
          type
          url
        }
        productFeedbackSellerId
        productId
        rating
        title
        updatedAt
        productImage
        productName
        status
        comment
      }
      success
      message
    }
  }
`;

export const GET_REVIEW_BY_PRODUCT_ID = gql`
  query GetSellerRatingsAndReviewsForProduct($productId: ID!) {
    getSellerRatingsAndReviewsForProduct(productId: $productId) {
      data {
        id
        title
        comment
        createdAt
        isVerified
        media {
          url
          name
          type
          id
        }
        rating
        updatedAt
        productName
        buyerName
        orderId
        productId
      }
      success
      message
    }
  }
`;

export const GET_MY_REVIEWS = gql`
  query GetMyReviews(
    $filters: GetMyReviewsFilters
    $skip: Int
    $limit: Int
  ) {
    getMyReviews(filters: $filters, skip: $skip, limit: $limit) {
      success
      message
      items {
        id
        orderId
        productId
        productName
        reviewerId
        reviewerName
        reviewerBusinessName
        reviewerAddress
        revieweeId
        revieweeName
        target
        reviewType
        overallRating
        comment
        media {
          url
          desc
          name
          type
          id
        }
        questionRatings {
          questionId
          rating
          question {
            id
            question
            target
            isActive
            createdAt
            updatedAt
          }
        }
        createdAt
        updatedAt
      }
      totalCount
      averageRating
      totalReviewAverage
      ratingBreakdown {
        star
        count
      }
    }
  }
`;

export const GET_SELLER_REVIEW = gql`
  query GetsellerReview($revieweeId: String!, $skip: Int, $limit: Int) {
    getsellerReview(revieweeId: $revieweeId, skip: $skip, limit: $limit) {
      success
      message
      items {
        id
        orderId
        productId
        productName
        reviewerId
        reviewerName
        reviewerBusinessName
        reviewerAddress
        revieweeId
        revieweeName
        target
        reviewType
        overallRating
        comment
        media {
          url
          name
          desc
          type
        }
        questionRatings {
          questionId
          rating
          question {
            id
            question
            target
            isActive
            createdAt
            updatedAt
          }
        }
        createdAt
        updatedAt
      }
      totalCount
      averageRating
      totalReviewAverage
      ratingBreakdown {
        star
        count
      }
    }
  }
`;

export const GET_SELLER_DASHBOARD = gql`
 query GetDashboardDataBySellerId($sellerId: ID!, $startDate: String, $endDate: String, $interval: DashboardIntervalEnum) {
  getDashboardDataBySellerId(sellerId: $sellerId, startDate: $startDate, endDate: $endDate, interval: $interval) {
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
        rfqId
        buyerCountry
        rfqType
        description
      }
      totalEarnings
      stockAlerts {
        _id
        productId
        productName
        categoryName
        price
        minOrderQuantity
        availableStock
        sellerId
        alertType
        unitType
        createdAt
        updatedAt
      }
    }
    success
    message
  }
}
`;
