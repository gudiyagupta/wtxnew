import { gql } from '@apollo/client';

export const GDPR_DELETE_USER=gql`
mutation CreateGDPRDeleteRequest($input: CreateGDPRRequestInput!) {
  createGDPRDeleteRequest(input: $input) {
    success
    data {
      id
      userId
      userType
      isRequestCancel
      isRequestCompleted
      createdAt
      updatedAt
    }
    message
  }
}
`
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
export const VERIFY_PAYX_TOKEN = gql`
  mutation VerifyAndLinkPayxAccount($input: verifyAndLinkPayxAccount!) {
    verifyAndLinkPayxAccount(input: $input) {
      success
      message
    }
  }
`;
export const GDPR_REACTIVATE_USER=gql`
mutation CancelGDPRDeleteRequest($input: CancelGDPRDeleteRequestInput!) {
  cancelGDPRDeleteRequest(input: $input) {
    success
    message
  }
}

`
export const GDPR_REQUEST_DETAIL=gql`
query GdprRequests($userId: String!) {
  gdprRequests(userId: $userId) {
    success
    data {
      id
      userId
      userType
      isRequestCancel
      isRequestCompleted
      createdAt
      updatedAt
    }
    message
  }
}
`
export const CREATE_GDPR_DATA_REQUEST=gql`
mutation CreateGdprRequest($input: CreateGdprRequestInput!) {
  createGdprRequest(input: $input) {
    success
    message
  }
}
`
export const CONFIRM_GDPR_DATA_REQUEST=gql`
mutation ConfirmGdprRequestedData($verificationToken: String!) {
  confirmGdprRequestedData(verificationToken: $verificationToken) {
    success
    message
  }
}
`
export const GDPR_DOWNLOAD_REQUEST=gql`
query DownloadGdprData($requestDownloadVerificationToken: String!) {
  downloadGdprData(requestDownloadVerificationToken: $requestDownloadVerificationToken) {
    name
    size
    url
  }
}
`
export const GET_AVAILABLE_DOWNLOAD=gql`
query GetAvailableDownloadList($requestDownloadVerificationToken: String!) {
  getAvailableDownloadList(requestDownloadVerificationToken: $requestDownloadVerificationToken) {
    success
    message
    data {
      name
      size
      url
    }
    totalCount
  }
}
 
`
export const GET_REQUEST_BY_TOKEN=gql`
query GetRequestByToken($requestToken: String!) {
  getRequestByToken(requestToken: $requestToken) {
    success
    message
    data {
      _id
      email
      fullName
      requestDate
      isConfirmed
      requestStatus
      userType
      userId
    }
  }
}
`
export const CANCEL_QUOTE=gql`
mutation CancelQuote($input: RejectQuoteInput) {
  cancelQuote(input: $input) {
    success
    message
  }
}
`