import { gql } from '@apollo/client';

// create client
export const CREATE_CLIENT_API = gql`
  mutation CreateClient($input: CreateClientInput!) {
    createClient(input: $input) {
      success
      message
      data
    }
  }
`;

// create ticket
export const CREATE_TICKET_API = gql`
  mutation CreateTicket($input: TicketInput!) {
    createTicket(input: $input) {
      success
      message
      data
    }
  }
`;

// get ticket details
export const GET_TICKET_API = gql`
  mutation GetTicket($ticketId: ID!) {
    getTicket(ticketId: $ticketId) {
      success
      message
      errors
      data
    }
  }
`;

// add comment
export const ADD_COMMENT_API = gql`
  mutation AddComment($ticketId: ID!, $comment: String!) {
    addComment(ticketId: $ticketId, comment: $comment) {
      success
      message
      data
    }
  }
`;
