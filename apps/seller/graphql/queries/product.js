import { gql } from '@apollo/client';

export const GET_PRODUCTS_BY_FARM_ID = gql`
  query GetProductsByFarmId($farmId: String!, $page: Int, $limit: Int) {
    getProductsByFarmId(farmId: $farmId, page: $page, limit: $limit) {
      success
      message
      data {
        id
        image
        sellerId
        productName
        productType
        productCategoryId
        productSubCategoryId
        farmId
        description
        images {
          id
          name
          type
          url
        }
        documents {
          id
          name
          type
          url
        }
        unitType
        unitPrice
        stock
        livestockAttributes {
          averageWeightKg
          age
          ageUnit
          gender
          intendedUse
          vaccinationStatus
          lastVetCheckDate
          healthConditionDescription
          healthCertificates {
            id
            name
            type
            url
          }
          loadingFacilityAvailable
          holdingPenAvailable
          pickupWindow {
            startDate
            endDate
          }
          specialHandlingInstructions
        }
        createdAt
        keywords
        attributes {
          brand
          cultivationType
          expiryDate
          manufacturerDate
          packing
          placeOfOrigin
          productType
          shelfLife
          sku
          storageTypeId
          variety
          hsnCode
          value
          customAttributes
        }
        status
        farmName
        productCategoryName
        minQuantity
        discountedPrice
        pickupTime {
          minimum
          maximum
        }
        rating
        productStatus
        sampleUnit
        sampleAvailability
        sampleQuantityMax
        samplePricePerPiece
        sampleDescription
        isFutureHarvest
        futureHarvestStatus
        futureHarvestDateRange {
          startDate
          endDate
        }
        aiPromptManagement
      }
      pagination {
        currentPage
        totalPages
        totalItems
        hasMore
        limit
      }
    }
  }
`;
export const GET_FARM_DETAILS = gql`
  query GetFarmDetails($sellerId: ID) {
    getFarmDetails(sellerId: $sellerId) {
      success
      message
      data {
        contactInfo {
          email
          phone
        }
        location {
          addressLine1
          addressLine2
          city
          country
          state
          zipCode
        }
        farmName
        sellerId
        createdAt
        description
        id
      }
    }
  }
`;

export const GET_PRODUCTS = gql`
  query GetProductsBySellerId($sellerId: ID!, $filter: ProductFilterInput) {
    getProductsBySellerId(sellerId: $sellerId, filter: $filter) {
      success
      message
      data {
        id
        image
        productName
        productType
        stock
        livestockAttributes {
          averageWeightKg
          age
          ageUnit
          gender
        }
         isFutureHarvest
      futureHarvestStatus
      futureHarvestDateRange {
        startDate
        endDate
      }
        unitPrice
        unitType
        createdAt
        status
        farmName
        productCategoryName
        productStatus
      }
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
  query listProductSubCategories($categoryId: ID) {
    listProductSubCategories(categoryId: $categoryId) {
      data {
        id
        active
        createdAt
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

export const GET_STORAGE_DETAILS = gql`
  query GetStorageDetails {
    getStorageDetails {
      success
      message
      data {
        id
        accessibility
        availability
        capacity
        createdAt
        description
        humidity
        location
        securityLevel
        temperature
        type
      }
    }
  }
`;

export const GET_PRODUCT_DETAILS = gql`
  query GetProductDetailsById($sellerId: ID!, $productId: ID!) {
    getProductDetailsById(sellerId: $sellerId, productId: $productId) {
      data {
      aiPromptManagement
      futureHarvestDateRange {
        startDate
        endDate
      }
      futureHarvestStatus
      isFutureHarvest
        attributes {
          brand
          cultivationType
          customAttributes
          expiryDate
          hsnCode
          manufacturerDate
          packing
          placeOfOrigin
          shelfLife
          productType
          sku
          variety
          storageTypeId
          value
        }
        pickupTime {
          minimum
          maximum
        }
        id
        image
        sellerId
        productName
        productStatus
        productCategoryId
        productSubCategoryId
        farmId
        description
        images {
          id
          name
          type
          url
        }
        documents {
          id
          name
          type
          url
        }
        unitType
        discountedPrice
        minQuantity
        unitPrice
        productType
        livestockAttributes {
          averageWeightKg
          age
          ageUnit
          gender
          intendedUse
          vaccinationStatus
          lastVetCheckDate
          healthConditionDescription
          healthCertificates {
            id
            name
            type
            url
          }
          loadingFacilityAvailable
          holdingPenAvailable
          pickupWindow {
            startDate
            endDate
          }
          specialHandlingInstructions
        }
        stock
        createdAt
        keywords
        status
        farmName
        productCategoryName
        sampleAvailability
        sampleQuantityMax
        samplePricePerPiece
        sampleDescription
        sampleUnit
      }
      success
      message
    }
  }
`;

export const GET_PRODUCT_REVIEWS = gql`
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

export const GET_SELLER_DETAIL_FOR_PRODUCT = gql`
  query GetSellerDetailsForProduct($productId: ID!) {
    getSellerDetailsForProduct(productId: $productId) {
      success
      message
      data {
        id
        name
        email
        phone
        website
        farmName
        address {
          addressLine1
          addressLine2
          city
          country
          countryCode
          label
          latitude
          longitude
          postalCode
          stateCode
          state
          zipCode
        }
        farmAddress {
          addressLine1
          addressLine2
          city
          country
          countryCode
          label
          latitude
          longitude
          postalCode
          state
          stateCode
          zipCode
        }
        rating
      }
    }
  }
`;
export const UPDATE_SELLER_PRODUCT_STATUS = gql`
  mutation UpdateProductStatus($productId: ID!, $status: Boolean) {
    updateProductStatus(productId: $productId, Status: $status) {
      success
      message
    }
  }
`;

// get product list added by admin
export const LIST_ADMIN_PRODUCT_NAMES = gql`
  query ListProductAddedByAdmin($productType: String) {
    listProductAddedByAdmin(productType: $productType) {
      data {
        id
        productName
        categoryId
        subCategoryId
        categoryName
        subCategoryName
        addedBy
        createdAt
      }
      success
      message
    }
  }
`;
