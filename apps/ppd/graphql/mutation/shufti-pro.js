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

// Marks the PayX install popup as shown for the logged-in user. Takes no input
// (the user comes from the auth token) and is idempotent — only the first call
// writes payxPopupShownAt.
export const ACKNOWLEDGE_PAYX_POPUP = gql`
  mutation AcknowledgePayxPopup {
    acknowledgePayxPopup {
      success
      message
      data {
        kycFirstApprovedAt
        payxPopupShownAt
      }
    }
  }
`;
