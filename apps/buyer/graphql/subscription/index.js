import { gql } from '@apollo/client';

export const CREATE_MESSAGE_SUBSCRIPTION = gql`
  subscription MessageCreated {
    messageCreated {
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
`;
export const CREATE_CHAT_SUBSCRIPTION = gql`
  subscription ChatCreated {
    chatCreated {
      success
      message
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
`;
