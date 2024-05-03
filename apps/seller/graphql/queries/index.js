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
  query GetProductsBySellerId($sellerId: ID!, $page: Int, $limit: Int) {
    getProductsBySellerId(sellerId: $sellerId, page: $page, limit: $limit) {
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
    }
  }
`;

export const GET_FARM_DETAILS = gql`
  query GetFarmDetails($sellerId: ID!) {
    getFarmDetails(sellerId: $sellerId) {
      data {
        farmName
        id
        description
        location {
          addressLine1
          addressLine2
          city
          country
          state
          zipCode
        }
        contactInfo {
          email
          phone
        }
      }
      message
      success
    }
  }
`;

export const GET_PRODUCT_CATEGORY = gql`
  query ListProductCategories {
    listProductCategories {
      data {
        active
        createdAt
        id
        image
        name
        productType
        sort
        updatedAt
      }
      message
      success
    }
  }
`;

export const GET_PRODUCT_SUB_CATEGORIES = gql`
  query ListProductSubCategories {
    listProductSubCategories {
      data {
        active
        createdAt
        id
        image
        name
        productCategoryId
        updatedAt
      }
      message
      success
    }
  }
`;


