import { gql } from '@apollo/client';

// list ticket
export const LIST_TICKET_API = gql`
query ListTicket {
  listTicket {
    success
    message
    data
  }
}`

