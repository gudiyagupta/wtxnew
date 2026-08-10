import { gql } from '@apollo/client';

export const GET_BUYER_NOTIFICATION_COUNTS = gql`
  query GetBuyerNotificationCounts($input: BuyerNotificationCountsInput!) {
    getBuyerNotificationCounts(input: $input) {
      success
      message
      unreadOrderNotificationsCount
      newQuotationsCount
    }
  }
`;
