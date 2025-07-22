import { gql } from '@apollo/client';
export const REQUEST_KYC = gql`
  mutation RequestKYC {
    requestKYC {
      success
      message
      data {
        businessName
        email
        fullName
        kyc {
          verification_url
          reference
          status
          retries
        }
        verified
        active
      }
    }
  }
`;
