import { gql } from '@apollo/client';

export const VERIFY_SOCIAL_LOGIN = gql`
  query VerifySocialLogin($token: String!) {
    verifySocialLogin(token: $token) {
      message
      onboardedStatus
      success
      userId
    }
  }
`;
export const GET_PRODUCTS = gql`
  query GetProductsBySellerId($sellerId: ID!, $page: Int, $limit: Int, $filter: ProductFilterInput) {
    getProductsBySellerId(sellerId: $sellerId, page: $page, limit: $limit, filter: $filter) {
      data {
        createdAt
        farmName
        id
        image
        productCategoryName
        productName
        status
        stock
        unitPrice
      }
      message
      success
      Count
    }
  }
`;


