import { gql } from '@apollo/client';

// create client
export const CREATE_CLIENT_API = gql`
mutation CreateClient($input: CreateClientInput!) {
  createClient(input: $input) {
    success
    message
    data
  }
}`

// create ticket
export const CREATE_TICKET_API = gql`
mutation CreateTicket($input: TicketInput!) {
  createTicket(input: $input) {
    success
    message
    data
  }
}`

// add comment
export const ADD_COMMENT_API = gql`
mutation AddComment($ticketId: ID!) {
  addComment(ticketId: $ticketId) {
    success
    message
    data
  }
}`