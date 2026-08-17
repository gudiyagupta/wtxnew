import { gql } from '@apollo/client';
export const PLACE_BID = gql`
  mutation PlaceBid($input: PlaceBidInput!) {
    placeBid(input: $input) {
      success
      message
    }
  }
`;
export const CONFIRM_SECONDARY_ORDER = gql`
  mutation ConfirmOrder($input: ConfirmOrderInput!) {
    confirmOrder(input: $input) {
      success
      message
      orderId
      secondaryOrderId
    }
  }
`;

export const PREPARE_AIT_PURCHASE_REQUEST = gql`
  mutation PrepareAitPurchaseRequest($input: PrepareAitPurchaseRequestInput!) {
    prepareAitPurchaseRequest(input: $input) {
      success
      message
      data {
        requestId
        listingId
        intentFeeAmount
        estimatedFreightAdjustmentMin
        estimatedFreightAdjustmentMax
        rerouteDistanceMiles
      }
    }
  }
`;

export const SUBMIT_AIT_INTENT_FEE = gql`
  mutation SubmitAitIntentFee($input: SubmitAitIntentFeeInput!) {
    submitAitIntentFee(input: $input) {
      success
      message
      data {
        requestId
        status
        paymentWindowMinutes
        buyerNotes
        requestedDeliveryAddress {
          addressLine1
          addressLine2
          city
          state
          country
          zipCode
          latitude
          longitude
        }
        intentFee {
          paymentId
          amount
          status
          paidAt
        }
      }
    }
  }
`;

export const COMPLETE_AIT_PURCHASE_PAYMENT = gql`
  mutation CompleteAitPurchasePayment($input: CompleteAitPurchasePaymentInput!) {
    completeAitPurchasePayment(input: $input) {
      success
      message
      data {
        listingId
        orderId
        requestId
        productName
        productType
        headcount
        goxId
        goxName
        requestType
        requestTypeLabel
        requestCategoryLabel
        purchaseTypeLabel
        statusLabel
        intentFeeStatusLabel
        pickupAddress {
          addressLine1
          addressLine2
          city
          state
          country
          zipCode
          latitude
          longitude
        }
        currentLocationStatus
        currentLocationStatusLabel
        currentLocation
        originalRoute
        requestedDelivery
        expiryDate
        expiresIn
        status
        buyerId
        buyerName
        requestedAt
        updatedAt
        reviewedAt
        reviewReason
        reviewedBy
        originalDeliveryAddress {
          addressLine1
          addressLine2
          city
          state
          country
          zipCode
          latitude
          longitude
        }
        requestedDeliveryAddress {
          addressLine1
          addressLine2
          city
          state
          country
          zipCode
          latitude
          longitude
        }
        rerouteDistanceMiles
        maxAllowedRerouteMiles
        shipmentValue
        freightAdjustment {
          min
          max
          baseFreightQuote
          approvedAmount
          currency
        }
        intentFee {
          paymentId
          percentage
          cap
          amount
          rawAmount
          capApplied
          status
          paidAt
          refundedAt
          refundPaymentId
          forfeitedAt
          appliedAt
          appliedAmount
        }
        finalPayment {
          status
          dueAt
          paidAt
          paymentId
          amount
          grossAmount
          intentFeeApplied
        }
        paymentWindowMinutes
        buyerNotes
        cancelledAt
        cancelReason
        ghostNftTransferStatus
        ghostNftTransferredAt
      }
    }
  }
`;

export const CANCEL_AIT_PURCHASE_REQUEST = gql`
  mutation CancelAitPurchaseRequest($input: CancelAitPurchaseInput!) {
    cancelAitPurchaseRequest(input: $input) {
      success
      message
      data {
        listingId
        orderId
        requestId
        productName
        productType
        headcount
        goxId
        goxName
        requestType
        requestTypeLabel
        requestCategoryLabel
        purchaseTypeLabel
        statusLabel
        intentFeeStatusLabel
        pickupAddress {
          addressLine1
          addressLine2
          city
          state
          country
          zipCode
          latitude
          longitude
        }
        currentLocationStatus
        currentLocationStatusLabel
        currentLocation
        originalRoute
        requestedDelivery
        expiryDate
        expiresIn
        status
        buyerId
        buyerName
        requestedAt
        updatedAt
        reviewedAt
        reviewReason
        reviewedBy
        originalDeliveryAddress {
          addressLine1
          addressLine2
          city
          state
          country
          zipCode
          latitude
          longitude
        }
        requestedDeliveryAddress {
          addressLine1
          addressLine2
          city
          state
          country
          zipCode
          latitude
          longitude
        }
        rerouteDistanceMiles
        maxAllowedRerouteMiles
        shipmentValue
        freightAdjustment {
          min
          max
          baseFreightQuote
          approvedAmount
          currency
        }
        intentFee {
          paymentId
          percentage
          cap
          amount
          rawAmount
          capApplied
          status
          paidAt
          refundedAt
          refundPaymentId
          forfeitedAt
          appliedAt
          appliedAmount
        }
        finalPayment {
          status
          dueAt
          paidAt
          paymentId
          amount
          grossAmount
          intentFeeApplied
        }
        paymentWindowMinutes
        buyerNotes
        cancelledAt
        cancelReason
        ghostNftTransferStatus
        ghostNftTransferredAt
        timelineStatus {
          requestCreated
          intentFeePaid
          goxReview
          escrowPayment
          orderCreated
        }
      }
    }
  }
`;
