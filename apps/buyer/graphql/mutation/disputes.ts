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
      data
    }
  }
`;

// add comment
export const ADD_COMMENT_API = gql`
mutation AddComment($ticketId: ID!, $comment: String!, $uploads: [String]) {
  addComment(ticketId: $ticketId, comment: $comment, uploads: $uploads) {
    success
    message
    data
  }
}`

// GENERATE UPLOAD
export const GENERATE_UPLOAD = gql`
mutation GenerateUpload($doc: [Upload!]!) {
  generateUpload(doc: $doc) {
    success
    message
    data
  }
}
`

// mark order disputed after zendesk ticket is created
export const MARK_ORDER_DISPUTED = gql`
  mutation MarkOrderDisputed($input: MarkOrderDisputedInput!) {
    markOrderDisputed(input: $input) {
      success
      message
    }
  }
`
