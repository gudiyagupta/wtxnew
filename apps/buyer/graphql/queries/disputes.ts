import { gql } from '@apollo/client';

// list ticket
export const LIST_TICKET_API = gql`
  query ListTicket($sortOrder: searchTicket) {
    listTicket(sortOrder: $sortOrder) {
      success
      message
      data
    }
  }
`;
