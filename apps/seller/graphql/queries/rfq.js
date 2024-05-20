import { gql } from '@apollo/client';

export const GET_OPEN_RFQ_LIST = gql`
query GetOpenRFQList($filter: RFQFilter) {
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
    }
  }
}
`;

export const GET__INVITED_RFQ_LIST = gql`
  query GetInvitedRFQList($filter: RFQFilter) {
    getInvitedRFQList(filter: $filter) {
      success
      message
      data {
        unit
        subCategoryId
        id
        estimateTime
        createdAt
        productName
        quantity
        productImage
        unit
      }
    }
  }
`;

export const GET_ONGOING_RFQ_LIST = gql`
  query GetOngoingDiscussionRFQList($filter: RFQFilter) {
    getOngoingDiscussionRFQList(filter: $filter) {
      success
      message
      data {
        productName
        productImage
        id
        quantity
        unit
        updatedDate
        updatedAt
        createdAt
        productQuotePrice
      }
    }
  }
`;

export const GET_ACCEPTED_RFQ_LIST = gql`
  query GetAcceptedRFQList($filter: RFQFilter) {
    getAcceptedRFQList(filter: $filter) {
      success
      message
      data {
        updatedDate
        updatedAt
        unit
        quantity
        productName
        productImage
        productQuotePrice
        id
        estimateTime
        createdAt
        status
      }
    }
  }
`;

export const GET_REJECTED_RFQ_LIST = gql`
query GetRejectedRFQList($filter: RFQFilter) {
  getRejectedRFQList(filter: $filter) {
    success
    message
    data {
      updatedDate
      updatedAt
      unit
      status
      quantity
      productImage
      productName
      id
      createdAt
    }
  }
}`
