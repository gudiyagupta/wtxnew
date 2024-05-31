import { gql } from '@apollo/client';

export const CREATE_VEHICLE_MUTATION = gql`
  mutation AddNewVehicle($input: AddNewVehicleInputs!) {
    addNewVehicle(input: $input) {
      message
      success
      errors
    }
  }
`;

export const ASSIGN_VEHICLE_FOR_ORDER = gql`
  mutation AssignVehicleForOrder($input: AssignVehicleDriverInput!) {
    assignVehicleForOrder(input: $input) {
      errors
      message
      success
    }
  }
`;

export const ADD_NEW_DRIVER = gql`
  mutation AddNewPpdDriver($input: DriverDataInput!) {
    addNewPpdDriver(input: $input) {
      errors
      message
      success
    }
  }
`;

// Messages Mutation Query
export const CREATE_CHAT = gql`
  mutation CreateChat($input: CreateChatInput!) {
    createChat(input: $input) {
      message
      success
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
export const CREATE_MESSAGE = gql`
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
`;

export const CLEAR_CHAT = gql`
  mutation ClearChat($chatId: String!) {
    clearChat(chatId: $chatId) {
      message
      success
    }
  }
`;
export const MUTE_CHAT = gql`
  mutation MuteChat($chatId: String!, $muteSeller: Boolean!) {
    muteChat(chatId: $chatId, muteSeller: $muteSeller) {
      message
      success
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
