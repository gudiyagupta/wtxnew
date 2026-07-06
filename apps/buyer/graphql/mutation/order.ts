import { gql } from '@apollo/client';

export const CANCEL_PURCHASE_ORDER = gql`
  mutation CancelPurchaseOrder($input: CancelOrderInput!) {
    cancelPurchaseOrder(input: $input) {
      success
      message
      fedexcancelledShipment
      isBankAdded
      ineligibilityReason
      orderClassification
      warnings {
        step
        detail
      }
    }
  }
`;

// create client
export const UPDATE_THIRD_PARTY_ORDER_STATUS = gql`
  mutation UpdateThirdPartyOrderStatus($poId: String!) {
    updateThirdPartyOrderStatus(poId: $poId) {
      success
      message
      data
    }
  }
`;
