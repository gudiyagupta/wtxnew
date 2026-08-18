import { gql } from '@apollo/client';
// seller message

export const CREATE_CHAT = gql`
  mutation CreateChat($input: CreateChatInput!) {
    createChat(input: $input) {
      success
      message
      data {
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
          mentionedRFQs {
            id
            type
          }
          mentionedPOs {
            id
            type
          }
        }
      }
    }
  }
`;
export const CREATE_MESSAGE = gql`
  mutation CreateMessage($input: CreateMessageInput!) {
    createMessage(input: $input) {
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
          desc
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
export const CLEAR_CHAT = gql`
  mutation ClearChat($chatId: String!) {
    clearChat(chatId: $chatId) {
      success
      message
    }
  }
`;

export const MUTE_CHAT = gql`
  mutation MuteChat(
    $chatId: String!
    $muteBuyer: Boolean!
    $mutePpd: Boolean!
  ) {
    muteChat(chatId: $chatId, muteBuyer: $muteBuyer, mutePPD: $mutePpd) {
      success
      message
    }
  }
`;
export const DELETE_CHAT = gql`
  mutation DeleteChat($chatId: String!) {
    deleteChat(chatId: $chatId) {
      success
      message
    }
  }
`;

export const MARK_AS_READ_CHAT = gql`
  mutation MarkMessagesAsRead($chatId: String!) {
    markMessagesAsRead(chatId: $chatId) {
      success
      message
    }
  }
`;

// api - switch to PPD profile
// generateAuthToken is the one-time exchange code (5 min TTL, dies on first
// use), never a JWT. userId is the id of the PPD profile the code was written
// to and has to be handed back on the PPD side. platform no longer changes the
// response but the BE still accepts it.
export const SWITCH_TO_PPD_ACTION = gql`
  mutation SwitchToPPDProfile {
    switchToPPDProfile(platform: "Web") {
      success
      message
      generateAuthToken
      userId
    }
  }
`;

// validate csv
export const VALIDATE_CSV = gql`
  mutation ValidateCSV($doc: Upload!) {
    validateCSV(doc: $doc) {
      message
      success
      validProductCount
      invalidProductCount
      invalidProductsCSVLink
      sessionId
      validData
      invalidData
    }
  }
`;

// confirm csv upload
export const CONFIRM_SESSION = gql`
  mutation ConfirmSession($sessionId: String!) {
    confirmSession(sessionId: $sessionId) {
      message
      success
      data
      invalidData
      existingProducts
      errors
    }
  }
`;

// close session

export const CLOSE_SESSION = gql`
  mutation CloseSession($sessionId: String!) {
    closeSession(sessionId: $sessionId) {
      message
      success
    }
  }
`;


// storefront

export const PUBLISH_THEME = gql`
  mutation PublishTheme($input: StoreFrontThemeInput!) {
  publishTheme(input: $input) {
    success
    message
    data {
      aboutUs
      media {
        id
        name
        type
        url
      }
      colorTheme
      layout
      userId
    }
  }
}
`

export const PUBLISH_PRODUCTS = gql`
mutation PublishProducts($productIds: [ID!]!) {
  publishProducts(productIds: $productIds) {
    success
    message
    data {
      id
      sellerId
      name
      image
      description
      unitPrice
      createdAt
      updatedAt
      averageRating
      isFeatureProductInStoreFront
    }
  }
}
`

export const UNPUBLISH_PRODUCTS = gql`
  mutation UnpublishProducts($productIds: [ID!]!) {
  unpublishProducts(productIds: $productIds) {
    success
    message
    data {
      id
      sellerId
      name
      image
      description
      unitPrice
      createdAt
      updatedAt
      averageRating
      isFeatureProductInStoreFront
    }
  }
}
`
export const TOGGLE_STOREFRONT = gql`
  mutation ToggleStoreFront($enabled: Boolean!) {
  toggleStoreFront(enabled: $enabled) {
    success
    message
  }
}
`

export const UPDATE_STOCK = gql`
 mutation UpdateProductStock($productId: ID!, $stock: Int!) {
  updateProductStock(productId: $productId, stock: $stock) {
    success
    message
    data
  }
}
`

export const ADD_STEP1_ADDRESS = gql`
  mutation AddStep1Address($input: Step1AddressInput!) {
    addStep1Address(input: $input) {
      success
      message
    }
  }
`