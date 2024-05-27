import { gql } from '@apollo/client';

export const CREATE_MESSAGE = gql`
mutation CreateMessage($input: CreateMessageInput!) {
  createMessage(input: $input) {
    message
    success
    data {
       id
      chatId
      chat {
        id
        buyerId
        sellerId
        createdAt
        updatedAt
        chatMessageId
        __typename
      }
      sellerId
      seller {
        id
        name
        profile
        image
        taxId
        active
        verified
        phone
        email
        website
        address
        attributes
        images {
          name
          url
          __typename
        }
        documents
        rating
        bank
        age
        gender
        createdAt
        updatedAt
        __typename
      }
      buyerId
      buyer {
        id
        buyerType
        name
        profile
        image
        taxId
        active
        verified
        phone
        email
        website
        address
        attributes
        images {
          name
          url
          __typename
        }
        documents
        categories
        rating
        age
        gender
        createdAt
        updatedAt
        buyerCartId
        __typename
      }
      parentMessage {
        id
        chatId
        sellerId
        buyerId
        senderReceiver
        content
        media {
          name
          url
          __typename
        }
        readBy
        createdAt
        updatedAt
        messageParentMessageId
        messageSenderId
        __typename
      }
      sender {
        id
        name
        photo
        phone
        email
        role
        deleted
        createdAt
        updatedAt
        __typename
      }
      senderReceiver
      content
      media {
        name
        url
        __typename
      }
      readBy
      createdAt
      updatedAt
      messageParentMessageId
      messageSenderId
      __typename
    }
  }
}`


export const CREATE_INVITED_RFQ = gql`
mutation CreateInvitedRFQ($input: CreateInvitedRFQInput!) {
  createInvitedRFQ(input: $input) {
    message
    success
  }
}
`

export const UPDATE_EMAIL = gql`
  mutation UpdateEmail($email: String!) {
    updateEmail(email: $email) {
      message
      success
    }
  }
`

export const VALIDATE_EMAIL = gql`
  mutation ValidateEmail($otp: String!) {
    validateEmail(otp: $otp) {
      message
      success
    }
  }
`

export const UPDATE_BUYER = gql`
  mutation UpdateBuyer($input: BuyerUpdateInput!) {
    updateBuyer(input: $input) {
      message
      success
    }
  }
`

export const ADD_RATING = gql`
  mutation AddFeedback($input: FeedbackInputs!) {
    addFeedback(input: $input) {
      message
      success
    }
  }
`
export const RAISE_RFQ_PPD = gql`
  mutation RaiseRFQPPD($input: CreatePPDRFQInput!) {
    raiseRFQPPD(input: $input) {
      message
      success
    }
  }
`

export const CANCEL_RFQ = gql`
  mutation CancelRFQ($input: CancelRFQInput!) {
    cancelRFQ(input: $input) {
      message
      success
    }
  }
`
export const RAISE_RFQ_AGAIN = gql`
  mutation RaiseRFQAgain($input: RaiseRFQAgainInput!) {
    raiseRFQAgain(input: $input) {
      message
      success
    }
  }
`
export const CHANGE_REQUEST = gql`
  mutation RequestChange($input: ChangeRequestInput!) {
    requestChange(input: $input) {
      message
      success
    }
  }
`

export const REJECT_QUOTE = gql`
  mutation RejectQuote($input: RejectQuoteInput!) {
    rejectQuote(input: $input) {
      message
      success
    }
  }
`
export const ACCEPT_RFQ = gql`
  mutation AcceptRFQ($input: AcceptRFQInput!) {
    acceptRFQ(input: $input) {
      message
      success
    }
  }
`
export const ACCEPT_PPD_RFQ = gql`
mutation AcceptRFQPPD($quoteId: String!) {
  acceptRFQPPD(quoteId: $quoteId) {
    message
    success
  }
}
`
