import { gql } from '@apollo/client';

export const OPEN_RFQ_SEND_QUOTE_FORM = gql`
  mutation InsertOpenRFQQuote($rfqId: ID!,$sellerId: ID!, $input: RFQInput!) {
    insertOpenRFQQuote(rfqId: $rfqId,sellerId: $sellerId, input: $input) {
      message
      success
    }
  }
`;

export const INVITED_RFQ_SEND_QUOTE_FORM = gql`
  mutation InsertInviteRFQQuote($rfqId: ID!,$sellerId: ID!, $input: RFQInput!) {
    insertInviteRFQQuote(rfqId: $rfqId,sellerId: $sellerId, input: $input) {
      success
      message
    }
  }
`;

export const ONGOING_RFQ_SEND_QUOTE_FORM = gql`
  mutation InsertOngoingDiscussionRFQDetailsById(
    $rfqId: ID!,
    $input: RFQInput!,
    $sellerId: ID!
  ) {
    insertOngoingDiscussionRFQDetailsById(rfqId: $rfqId,sellerId: $sellerId, input: $input) {
      success
      message
    }
  }
`;

export const ONGOING_RFQ_UPDATE = gql`
  mutation InsertOngoingDiscussionRFQDetailsById(
    $rfqId: ID!
    $input: RFQInput!
    $sellerId: ID!
  ) {
    insertOngoingDiscussionRFQDetailsById(rfqId: $rfqId,sellerId: $sellerId, input: $input) {
      success
      message
    }
  }
`;
