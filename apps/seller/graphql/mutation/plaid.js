import { gql } from '@apollo/client';

// store plaid creds
export const STORE_PLAID_CREDS = gql`
  mutation StorePlaidCredentials($publicToken: String!, $userType: UserTypes) {
    storePlaidCredentials(public_token: $publicToken, userType: $userType) {
      success
      message
    }
  }
`;

// delete bank account
export const DELETE_BANK_ACCOUNT = gql`
  mutation DeleteBankAccount($accountId: String!, $userType: UserTypes) {
    deleteBankAccount(accountId: $accountId, userType: $userType) {
      success
      message
    }
  }
`;

// plaid payment
export const MAKE_PAYMENT1 = gql`
  mutation MakeTransfer($input: TransferInputs!) {
    makeTransfer(input: $input) {
      paymentId
      success
      message
    }
  }
`;

export const MAKE_PAYMENT = gql`
  mutation MakeTransfer($input: TransferInputs!, $userType: UserTypes) {
    makeTransfer(input: $input, userType: $userType) {
      paymentId
      success
      message
    }
  }
`;
