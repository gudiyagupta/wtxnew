import { gql } from '@apollo/client';

// save shipment details entered
export const LOGIN_PAYX_USER = gql`
mutation SignIn($input: SignInInput!) {
  signIn(input: $input) {
    message
    referenceCode
    isFirstLogin
    status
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
export const VERIFY_PAYX_TOKEN=gql`
mutation VerifyAndLinkPayxAccount($input: verifyAndLinkPayxAccount!) {
  verifyAndLinkPayxAccount(input: $input) {
    success
    message
  }
}
`