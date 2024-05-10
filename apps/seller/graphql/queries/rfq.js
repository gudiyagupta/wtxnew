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
