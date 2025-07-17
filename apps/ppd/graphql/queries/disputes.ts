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

export const ADD_MANUAL_BANK = gql`
  mutation AddBankAccount($input: AddBankAccountInput!) {
    addBankAccount(input: $input) {
      data {
        id
        country
        paymentDetails
        isVerified
        createdAt
        updatedAt
        userId
      }
      success
      message
    }
  }
`;
export const UPDATE_MANUAL_BANK = gql`
  mutation UpdateBankAccount($input: UpdateBankAccountInput!) {
    updateBankAccount(input: $input) {
      data {
        id
        country
        paymentDetails
        isVerified
        createdAt
        updatedAt
        userId
      }
      success
      message
    }
  }
`;
export const GET_BANK_ACCOUNT_DETAIL = gql`
  query GetBankAccount {
    getBankAccount {
      data {
        id
        country
        paymentDetails
        isVerified
        createdAt
        updatedAt
        userId
      }
      success
      message
    }
  }
`;
