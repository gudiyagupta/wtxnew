import { gql } from '@apollo/client';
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

export const GET_PRODUCT_DETAILS = gql`
  query FetchProductListSearchIdBysellerId(
    $sellerId: ID!
    $productName: String!
  ) {
    fetchProductListSearchIdBysellerId(
      sellerId: $sellerId
      productName: $productName
    ) {
      data {
        createdAt
        id
        farmName
        image
        name
        price
        productCategoryName
        productName
        productname
        quantity
        status
        stock
        total
        unit
        unitPrice
        unitType
        weight
      }
      message
      success
    }
  }
`;
