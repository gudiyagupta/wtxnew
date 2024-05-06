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
  query Query($sellerId: ID!, $productId: ID!) {
    getProductDetailsById(sellerId: $sellerId, productId: $productId) {
      data {
        attributes {
          brand
          cultivationType
          customAttributes
          expiryDate
          hsnCode
          manufacturerDate
          packing
          placeOfOrigin
          productType
          shelfLife
          sku
          storage
          storageType
          value
          variety
        }
        createdAt
        description
        documents {
          id
          name
          type
          url
        }
        farmId
        id
        images
        keywords
        productCategoryId
        productCategoryName
        productName
        productSubCategoryId
        sellerId
        status
        stock
        unitPrice
        unitType
      }
    }
  }
`;
