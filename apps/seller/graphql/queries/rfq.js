import { gql } from '@apollo/client';

export const GET_OPEN_RFQ_LIST = gql`
  query GetOpenRFQList($filter: RFQFilter) {
    getOpenRFQList(filter: $filter) {
      success
      message
      data {
        id
        attachments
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
}`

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
}`