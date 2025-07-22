import { gql } from '@apollo/client';

// payx login
export const PAYX_LOGIN = gql`
  mutation SignIn($input: SignInInput!) {
    signIn(input: $input) {
      message
      status
      referenceCode
      isFirstLogin
      token
      tokenExpiredIn
      refreshToken
      refreshTokenExpiresIn
      accountTypeCode
      mobile
      countryCode
      userId
      isEmailVerified
      isMobileVerified
    }
  }
`;

// verify & link payx account
export const VERIFYLINKPAYX = gql`
  mutation VerifyAndLinkPayxAccount($input: verifyAndLinkPayxAccount!) {
    verifyAndLinkPayxAccount(input: $input) {
      success
      message
    }
  }
`;
export const ADD_MANUAL_BANK = gql`
  mutation AddBankAccount($input: AddBankAccountInput!) {
    addBankAccount(input: $input) {
      data {
        id
        country
        paymentDetails
        isVerified
        createdAt
        updatedAt
        userId
      }
      success
      message
    }
  }
`;
export const UPDATE_MANUAL_BANK = gql`
  mutation UpdateBankAccount($input: UpdateBankAccountInput!) {
    updateBankAccount(input: $input) {
      data {
        id
        country
        paymentDetails
        isVerified
        createdAt
        updatedAt
        userId
      }
      success
      message
    }
  }
`;
export const GET_BANK_ACCOUNT_DETAIL = gql`
  query GetBankAccount {
    getBankAccount {
      data {
        id
        country
        paymentDetails
        isVerified
        createdAt
        updatedAt
        userId
      }
      success
      message
    }
  }
`;
