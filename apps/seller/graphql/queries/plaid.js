import { gql } from '@apollo/client';

// get plaid creds
export const GET_PLAID_CREDS = gql`
  query GetPlaidCredentials($userType: UserTypes!) {
    getPlaidCredentials(userType: $userType) {
      data {
        plaid_accessToken
        plaid_accountId
      }
      success
      message
    }
  }
`;

// get link token
export const GET_LINK_TOKEN = gql`
  query GetLinkToken($userType: UserTypes!) {
    getLinkToken(userType: $userType) {
      token
      success
      message
    }
  }
`;

// fetch plaid details (bank details)
export const FETCH_PLAID_DETAILS = gql`
  query FetchPlaidDetail($userType: UserTypes!) {
    fetchPlaidDetail(userType: $userType) {
      accounts {
        account_id
        balances {
          available
          current
          iso_currency_code
        }
        name
        mask
        official_name
        type
        subtype
        owners {
          names
        }
      }
      success
      message
    }
  }
`;
