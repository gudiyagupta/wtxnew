import { gql } from '@apollo/client';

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
export const CREATE_CHAT=gql`
mutation CreateChat($input: CreateChatInput!) {
  createChat(input: $input) {
    data {
      id
      sellerId
      ppdId
      updatedAt
      chatMessageId
      muted {
        buyer
        seller
        ppd
      }
      unreadCount {
        buyer
        seller
        ppd
      }
      receiverUser {
        fullName
        image
      }
      lastMessage {
        id
        content {
          productQuantity
          productImage
          text
          productId
          productName
          type
        }
        media {
          url
          name
          type
        }
        readBy {
          buyer
          seller
          ppd
        }
        createdAt
        updatedAt
        sender
      }
    }
  }
}
`
export const CREATE_MESSAGE=gql`
  mutation CreateMessage($input: CreateMessageInput!) {
    createMessage(input: $input) {
      data {
        id
        content {
          productQuantity
          productImage
          text
          productId
          productName
          type
        }
        media {
          url
          name
          type
        }
        readBy {
          buyer
          seller
          ppd
        }
        createdAt
        updatedAt
        sender
      }
      message
      success
    }
  }
`