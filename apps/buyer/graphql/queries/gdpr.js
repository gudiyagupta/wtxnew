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