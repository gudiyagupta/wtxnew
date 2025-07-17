import { gql } from '@apollo/client';
export const REQUEST_KYC = gql`
  mutation RequestKYC {
    requestKYC {
      success
      message
      data {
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
