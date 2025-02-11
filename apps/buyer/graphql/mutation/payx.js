import { gql } from '@apollo/client';

// save shipment details entered
export const LOGIN_PAYX_USER = gql`
mutation SignIn($input: SignInInput!) {
  signIn(input: $input) {
    message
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
