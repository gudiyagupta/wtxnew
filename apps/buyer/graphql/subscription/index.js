import { gql } from '@apollo/client'

export const CREATE_MESSAGE_SUBSCRIPTION = gql`
subscription MessageCreated {
    messageCreated {
      message
      success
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
    }
  }
  `