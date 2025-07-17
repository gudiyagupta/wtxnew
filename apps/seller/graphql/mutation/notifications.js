import { gql } from '@apollo/client';

// mark as read notification
export const MARK_AS_READ_NOTIFICATION = gql`
  mutation MarkNotificationAsRead($index: String) {
    markNotificationAsRead(index: $index) {
      success
      message
    }
  }
`;

// push notifications
export const CREATE_PUSH_NOTIFICATION = gql`
  mutation CreateUserDevice($input: CreateUserDeviceInput!) {
    createUserDevice(input: $input) {
      success
      message
      data {
        type
        token
        userId
      }
    }
  }
`;
