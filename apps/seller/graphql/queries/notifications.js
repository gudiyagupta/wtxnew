import { gql } from '@apollo/client';

// get notification list
export const GET_NOTIFICATION_LIST = gql`
  query ListNotifications {
    listNotifications {
      unreadCount
      notificationList {
        app
        content
        createdAt
        title
        typeId
        read
        index
      }
      success
      message
    }
  }
`;
