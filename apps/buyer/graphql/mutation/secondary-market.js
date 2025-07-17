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
    }
  }
`;
