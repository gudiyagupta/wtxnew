import { gql } from '@apollo/client';

/**
 * Lean sibling of GET_USER_DATA for the Shufti redirect page. That query pulls
 * the whole PPD record; this one is polled every few seconds while we wait for
 * the Shufti webhook to land, so it selects only what the status card renders.
 */
export const GET_KYC_STATUS = gql`
  query GetPpdKycStatus($getUserId: String!) {
    getUser(id: $getUserId) {
      success
      message
      data {
        id
        fullName
        email
        businessName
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
