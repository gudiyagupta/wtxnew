import { gql } from '@apollo/client';

// DM Profile → Quotes tab. Replaces the browser-side Elasticsearch query on
// `<index>-rfq/_search`. The backend derives buyerId from the auth token and
// handles role filtering, newest-first sorting, pagination and deleted-RFQ exclusion.
export const GET_DM_PROFILE_QUOTES_RFQS = gql`
  query GetDMProfileQuotesRFQs($input: DMProfileQuotesRFQInput!) {
    getDMProfileQuotesRFQs(input: $input) {
      success
      message
      role
      total
      page
      limit
      hasMore
      items {
        id
        rfqNumber
        title
        productName
        buyerName
        businessType
        status
        createdAt
        expiryDate
        quantity
        unit
        country
      }
    }
  }
`;
