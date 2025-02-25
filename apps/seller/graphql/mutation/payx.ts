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
}`

// verify & link payx account
export const VERIFYLINKPAYX = gql`
mutation VerifyAndLinkPayxAccount($input: verifyAndLinkPayxAccount!) {
  verifyAndLinkPayxAccount(input: $input) {
    success
    message
  }
}`