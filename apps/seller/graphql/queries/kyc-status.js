import { gql } from '@apollo/client';

/**
 * Lean sibling of GET_USER_DETAILS for the Shufti redirect page. That query
 * pulls the whole seller record; this one is polled every few seconds while we
 * wait for the Shufti webhook to land, so it selects only what the status card
 * renders.
 */
export const GET_KYC_STATUS = gql`
  query GetSellerKycStatus($sellerId: ID!) {
    getSellerDetailsById(sellerId: $sellerId) {
      success
      message
      data {
        id
        fullName
        email
        businessName
        userStatus
        kyc {
          verification_url
          reference
          status
          retries
          event
          timestamp
        }
      }
    }
  }
`;
