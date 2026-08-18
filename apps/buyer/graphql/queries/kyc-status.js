import { gql } from '@apollo/client';

/**
 * Lean sibling of GET_PROFILE_INFO for the Shufti redirect page. That query
 * pulls the whole buyer record; this one is polled every few seconds while we
 * wait for the Shufti webhook to land, so it selects only what the status card
 * renders.
 */
export const GET_KYC_STATUS = gql`
  query GetBuyerKycStatus($getBuyerId: String!) {
    getBuyer(id: $getBuyerId) {
      success
      message
      data {
        fullName
        email
        businessName
        verified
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
