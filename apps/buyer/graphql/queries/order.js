import { gql } from '@apollo/client';

export const UPDATE_ORDER_STATUS = gql`
  mutation UpdateOrderStatus($poId: String!) {
    updateOrderStatus(poId: $poId) {
      success
      message
    }
  }
`;
export const UPDATE_ONHOLD_STATUS = gql`
  mutation UpdateOrder($input: UpdateOrderInput!) {
    updateOrder(input: $input) {
      message
      success
    }
  }
`;
export const GENERATE_BUYER_QR = gql`
  mutation GenerateQRDataBuyer($poId: String!) {
    generateQRDataBuyer(poId: $poId) {
      data {
        id
        senderId
      }
      success
      message
    }
  }
`;
