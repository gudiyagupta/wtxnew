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
