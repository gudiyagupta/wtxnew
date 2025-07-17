import { gql } from '@apollo/client';

export const VERIFY_SOCIAL_LOGIN = gql`
  query VerifySocialLogin($token: String!) {
    verifySocialLogin(token: $token) {
      message
      onboardedStatus
      success
      userId
    }
  }
`;
//  Seller message
export const MENTION_PO = gql`
  query MentionPO($chatId: String!) {
    mentionPO(chatId: $chatId) {
      items {
        id
        productImage
        productName
        quantity
        unit
        rfqType
        rfqId
        poType
      }
      success
      message
    }
  }
`;
export const MENTION_RFQ = gql`
  query MentionRFQ($chatId: String!) {
    mentionRFQ(chatId: $chatId) {
      items {
        id
        productImage
        productName
        quantity
        unit
        rfqType
        poType
      }
      success
      message
    }
  }
`;
// export const GENERATE_LABEL=gql`
// query GenerateLabel($poId: String!) {
//   generateLabel(poId: $poId) {
//     message
//     success
//     labelUrl
//   }
// }
// `
export const GET_CHATS = gql`
  query LastMessage {
    searchChats {
      items {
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
            desc
          }
          readBy {
            buyer
            seller
            ppd
          }
          createdAt
          updatedAt
          sender
          mentionedRFQs {
            id
            type
          }
          mentionedPOs {
            id
            type
          }
        }
        id
        buyerId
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
      }
      message
      success
      total
    }
  }
`;
export const GET_MESSAGES = gql`
  query SearchMessages($chatId: String!) {
    searchMessages(chatId: $chatId) {
      message
      success
      total
      items {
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
          desc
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
        mentionedRFQs {
          id
          type
          status
        }
        mentionedPOs {
          id
          type
          rfqId
        }
      }
    }
  }
`;

// get unread count of messages
export const GET_MSG_UNREAD_COUNT = gql`
  query UnreadCount {
    unreadCount {
      message
      success
      total
      notificationCount
    }
  }
`;

// delete user device
export const LOGOUTFCMTOEKN = gql`
  mutation DeleteUserDevice($deleteUserDeviceId: String!) {
    deleteUserDevice(id: $deleteUserDeviceId) {
      success
      message
    }
  }
`;

// generate seller csv
export const GENERATE_SELLER_DATA_CSV = gql`
  query GenerateSellerDataCSV {
    generateSellerDataCSV {
      success
      message
      data
    }
  }
`;
