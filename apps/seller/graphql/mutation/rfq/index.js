import { gql } from '@apollo/client';

export const SET_SELLER_SERVICE_LOCATION = gql`
  mutation setSellerServiceLocation($sellerId: ID!, $input: ServiceLocationInput!) {
    setSellerServiceLocation(sellerId: $sellerId, input: $input) {
      success
      message
      data {
        city
        state
        country
        source
        updatedAt
      }
    }
  }
`;

// send quote - open RFQ
export const OPEN_RFQ_SEND_QUOTE_FORM = gql`
  mutation InsertOpenRFQQuote($rfqId: ID!, $sellerId: ID!, $input: RFQInput!) {
    insertOpenRFQQuote(rfqId: $rfqId, sellerId: $sellerId, input: $input) {
      message
      success
      isBankAdded
        quoteId
    }
  }
`;

// send quote - invited RFQ
export const INVITED_RFQ_SEND_QUOTE_FORM = gql`
  mutation InsertInviteRFQQuote(
    $rfqId: ID!
    $sellerId: ID!
    $input: RFQInput!
  ) {
    insertInviteRFQQuote(rfqId: $rfqId, sellerId: $sellerId, input: $input) {
      success
      message
      isBankAdded
    }
  }
`;

export const ONGOING_RFQ_SEND_QUOTE_FORM = gql`
  mutation InsertOngoingDiscussionRFQDetailsById(
    $rfqId: ID!
    $input: RFQInput!
    $sellerId: ID!
  ) {
    insertOngoingDiscussionRFQDetailsById(
      rfqId: $rfqId
      sellerId: $sellerId
      input: $input
    ) {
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
    insertOngoingDiscussionRFQDetailsById(
      rfqId: $rfqId
      sellerId: $sellerId
      input: $input
    ) {
      success
      message
      quoteId
    }
  }
`;

// get total cost for tracker requirements
export const GET_TOTAL_COST = gql`
  mutation GetTotalCost($input: trackerRequirementInput!) {
    getTotalCost(input: $input) {
      data {
        trackerFee
        totalTrackerCost
      }
      message
      success
    }
  }
`;

// add tracker order api

export const ADD_ORDER_FOR_TRACKER = gql`
  mutation AddOrderForTracker(
    $poId: String!
    $input: TrackerRequirementInput!
  ) {
    addOrderForTracker(poId: $poId, input: $input) {
      success
      message
    }
  }
`;

// order tracker in bulk
export const ORDER_TRACKER_IN_BULK = gql`
 mutation OrderTrackerInBulk($input: OrderTrackerInput!) {
  orderTrackerInBulk(input: $input) {
    success
    message
    orderId
  }
}
`;

// mark tracker order as delivered
export const MARK_TRACKER_ORDER_AS_DELIVERED = gql`
  mutation MarkTrackerOrderAsDelivered($orderId: String!) {
    markTrackerOrderAsDelivered(orderId: $orderId) {
      success
      message
      orderId
    }
  }
`;

// Smart Fill — proxy file to rfq-fill via seller backend.
// Mirrors the per-field-confidence shape emitted by
// services/document_service.process_file in wtx-rfq-fill.
export const EXTRACT_QUOTE_FROM_DOCUMENT = gql`
  mutation ExtractQuoteFromDocument($file: Upload!) {
    extractQuoteFromDocument(file: $file) {
      success
      message
      sourceType
      pagesAnalyzed
      warnings
      data {
        productName {
          value
          confidence
          tier
          rawText
          source
        }
        productQuotePrice {
          value
          unit
          confidence
          tier
          rawText
          source
        }
        estimatedPreparationTime {
          value
          unit
          confidence
          tier
          rawText
          source
        }
        totalAmount {
          value
          unit
          confidence
          tier
          rawText
          source
        }
        packageDimensions {
          length {
            value
            unit
            confidence
            tier
            rawText
          }
          breadth {
            value
            unit
            confidence
            tier
            rawText
          }
          height {
            value
            unit
            confidence
            tier
            rawText
          }
          weight {
            value
            unit
            confidence
            tier
            rawText
          }
          numberOfBoxes {
            value
            confidence
            tier
            rawText
          }
        }
        additionalNotes {
          value
          confidence
          tier
          rawText
          source
        }
        productDescription {
          value
          confidence
          tier
          rawText
          source
        }
        tradeAttributes
        keywords
        conflictsDetected {
          field
          values
        }
        meta {
          mathCheck
          mathCheckFailed
          mathCheckDetails {
            reason
            computed
            reported
            quantityUsed
            deltaPct
            tolerancePct
          }
          conflictsPresent
          tierSummary {
            autoFill
            needsReview
            manualRequired
          }
        }
      }
    }
  }
`;
