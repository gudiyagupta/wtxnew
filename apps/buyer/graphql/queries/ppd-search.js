import { gql } from '@apollo/client';

export const LIST_PPD_SERVICE_ORDER_SIZE_RANGES = gql`
  query ListPpdServiceOrderSizeRanges {
    listPpdServiceOrderSizeRanges {
      success
      message
      data {
        id
        name
        displayOrder
      }
    }
  }
`;

export const LIST_PPD_SERVICE_PRODUCT_TYPES = gql`
  query ListPpdServiceProductTypes {
    listPpdServiceProductTypes {
      success
      message
      data {
        id
        name
        displayOrder
      }
    }
  }
`;

export const PPD_SEARCH = gql`
  query PpdSearch($input: PpdSearchInput!) {
    ppdSearch(input: $input) {
      success
      message
      data {
        totalActivePpdsWithServices
        matchedPpdCount
        totalResults
        ppds {
          ppdId
          businessName
          fullName
          image
          country
          averageRating
          totalRatingCount
          matchedServices {
            id
            ppdId
            title
            slug
            shortDescription
            detailedDescription
            status
            averageRating
            totalRatingCount
            serviceMedia {
              id
              url
              name
              mediaType
              size
              mimeType
              thumbnailUrl
              durationSeconds
              displayOrder
              uploadedAt
            }
            complianceDocuments {
              id
              url
              name
              mediaType
              size
              mimeType
              thumbnailUrl
              durationSeconds
              displayOrder
              uploadedAt
            }
            useCases {
              title
              description
              productTypeIds
              productTypes
              orderSizeRangeId
              orderSizeRange
              marketGeographyIds
              marketGeographies
              displayOrder
            }
            thumbnailUrl
            createdAt
            updatedAt
            ppd {
              id
              businessName
              fullName
              image
              averageRating
              totalRatingCount
              country
            }
          }
          totalMatchedServices
        }
        hasMore
        isExactMatch
        pageInfo {
          startCursor
          endCursor
          hasNextPage
          hasPreviousPage
        }
      }
    }
  }
`;

export const PPD_SEARCH_SUGGESTION = gql`
  query PpdSearchSuggestion($prefix: String!) {
    ppdSearchSuggestion(prefix: $prefix) {
      data {
        value
        ppdId
        totalRatingCount
        averageRating
        rating
      }
    }
  }
`;
