import { gql } from '@apollo/client';
export const REQUEST_KYC=gql`
mutation Data {
  requestKYC {
    data {
      name
      kyc {
        verification_url
        reference
        status
        retries
        event
        timestamp
      }
      id
    }
  }
}
`