import { gql } from '@apollo/client';

export const GET_OPEN_RFQ_LIST = gql`
  query Query($filter: RFQFilter) {
    getOpenRFQList(filter: $filter) {
      success
      message
      data {
        id
        buyerId
        createdAt
        detailRequirements
        expiryDate
        productImage
        productName
        quantity
        status
        unit
        updatedAt
        buyerName
        currentBids
        integrityTracker
        buyerData {
          address {
            address_line1
            address_line2
            city
            country
            country_code
            label
            latitude
            location
            longitude
            postal_code
            state
            state_code
          }
          businessName
          businessType
          createdAt
          fullName
          name
          onboardedStatus
          phone
          registeredEmail
          updatedAt
          userStatus
        }
        attachments {
          id
          name
          type
          url
        }
      }
    }
  }
`;

export const GET__INVITED_RFQ_LIST = gql`
  query GetInvitedRFQList($sellerId: ID!) {
    getInvitedRFQList(sellerId: $sellerId) {
      success
      message
      data {
        additionalNotes
        attachments {
          id
          name
          type
          url
        }
        farmLocation {
          addressLine1
          addressLine2
          city
          country
          latitude
          longitude
          state
          zipCode
        }
        buyerData {
          address {
            address_line1
            address_line2
            city
            country
            country_code
            label
            latitude
            location
            longitude
            postal_code
            state
            state_code
          }
          businessName
          businessType
          createdAt
          fullName
          name
          onboardedStatus
          phone
          registeredEmail
          updatedAt
          userStatus
        }
        buyerId
        buyerName
        categoryId
        categoryName
        createdAt
        deleted
        estimateTime
        expiryDate
        HSNCode
        id
        integrityTracker
        minOrderQuantity
        productId
        productImage
        productName
        productUnitPrice
        quantity
        quoteId
        reason
        sellerId
        sellerName
        sellerPoId
        stage
        status
        subCategoryId
        subCategoryName
        unit
        updatedAt
        updateType
      }
    }
  }
`;

export const GET_ONGOING_RFQ_LIST = gql`
  query GetOngoingDiscussionRFQList {
    getOngoingDiscussionRFQList {
      success
      message
      data {
        id
        buyerId
        createdAt
        detailRequirements
        expiryDate
        productImage
        productName
        quantity
        status
        unit
        updatedAt
        buyerName
        buyerData {
          name
          fullName
          businessName
          businessType
          createdAt
          address {
            address_line1
            address_line2
            city
            country
            country_code
            label
            latitude
            location
            longitude
            postal_code
            state
            state_code
          }
          phone
          registeredEmail
          userStatus
          updatedAt
          onboardedStatus
        }
        additionalNotes
        categoryId
        deleted
        estimateTime
        HSNCode
        integrityTracker
        minOrderQuantity
        productId
        productUnitPrice
        quoteId
        reason
        sellerId
        sellerName
        sellerPoId
        stage
        subCategoryId
        updateType
      }
    }
  }
`;

export const GET_ACCEPTED_RFQ_LIST = gql`
  query GetAcceptedRFQList {
    getAcceptedRFQList {
      success
      message
      data {
        id
        buyerId
        createdAt
        detailRequirements
        expiryDate
        productImage
        productName
        quantity
        status
        unit
        updatedAt
        buyerName
        buyerData {
          name
          fullName
          businessName
          businessType
          createdAt
          address {
            address_line1
            address_line2
            city
            country
            country_code
            label
            latitude
            location
            longitude
            postal_code
            state
            state_code
          }
          phone
          registeredEmail
          userStatus
          updatedAt
          onboardedStatus
        }
        additionalNotes
        categoryId
        deleted
        estimateTime
        HSNCode
        integrityTracker
        minOrderQuantity
        productId
        productUnitPrice
        quoteId
        reason
        sellerId
        sellerName
        sellerPoId
        stage
        subCategoryId
        updateType
      }
    }
  }
`;

export const GET_REJECTED_RFQ_LIST = gql`
  query GetRejectedRFQList {
    getRejectedRFQList {
      success
      message
      data {
        id
        buyerId
        createdAt
        detailRequirements
        expiryDate
        productImage
        productName
        quantity
        status
        unit
        updatedAt
        buyerName
        buyerData {
          name
          fullName
          businessName
          businessType
          createdAt
          address {
            address_line1
            address_line2
            city
            country
            country_code
            label
            latitude
            location
            longitude
            postal_code
            state
            state_code
          }
          phone
          registeredEmail
          userStatus
          updatedAt
          onboardedStatus
        }
        additionalNotes
        categoryId
        deleted
        estimateTime
        HSNCode
        integrityTracker
        minOrderQuantity
        productId
        productUnitPrice
        quoteId
        reason
        sellerId
        sellerName
        sellerPoId
        stage
        subCategoryId
        updateType
      }
    }
  }
`;

export const RFQ_BY_QUOTE_ID = gql`
  query GetProductByQuoteID($quoteId: ID!) {
    getProductByQuoteID(quoteId: $quoteId) {
      success
      message
      data {
        additionalNotes
        categoryId
        estimateTime
        furtherNegotiationPossible
        HSNCode
        minOrderQuantity
        overallPrice
        packageDimensions {
          boxCount
          height
          length
          measurementUnit
          unit
          weight
          width
        }
        pickUpAddress {
          addressLine1
          addressLine2
          city
          country
          state
          zipCode
        }
        productId
        productQuotePrice
        subCategoryId
      }
    }
  }
`;
