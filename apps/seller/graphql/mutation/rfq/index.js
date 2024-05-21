import { gql } from '@apollo/client'

export const OPEN_RFQ_SEND_QUOTE_FORM = gql`
mutation InsertOpenRFQQuote($rfqId: ID!, $input: RFQInput!) {
    insertOpenRFQQuote(rfqId: $rfqId, input: $input) {
      message
      success
    }
  }
`

export const INVITED_RFQ_SEND_QUOTE_FORM = gql`
mutation InsertInviteRFQQuote($rfqId: ID!, $input: RFQInput!) {
    insertInviteRFQQuote(rfqId: $rfqId, input: $input) {
      success
      message
    }
  }
`

export const ONGOING_RFQ_SEND_QUOTE_FORM = gql`
mutation InsertOngoingDiscussionRFQDetailsById($rfqId: ID!, $input: RFQInput!) {
  insertOngoingDiscussionRFQDetailsById(rfqId: $rfqId, input: $input) {
    success
    message
  }
}`