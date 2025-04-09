import { gql } from '@apollo/client';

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
