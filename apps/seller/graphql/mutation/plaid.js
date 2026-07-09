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

// CRB-native bank verification (replaces Plaid Link onboarding).
// All called with context: { clientName: 'plaid' }.
export const REGISTER_BANK_ACCOUNT = gql`
  mutation RegisterBankAccount(
    $userType: UserTypes
    $requestFrom: String
    $input: RegisterBankAccountInput!
  ) {
    registerBankAccount(
      userType: $userType
      requestFrom: $requestFrom
      input: $input
    ) {
      data {
        accountId
        routingNumber
        accountNumberLast4
        accountType
        name
        verificationStatus
        verifiedAt
      }
      success
      message
    }
  }
`;
export const CONFIRM_MICRO_DEPOSITS = gql`
  mutation ConfirmMicroDeposits(
    $userType: UserTypes
    $requestFrom: String
    $accountId: String!
    $amounts: [Int!]!
  ) {
    confirmMicroDeposits(
      userType: $userType
      requestFrom: $requestFrom
      accountId: $accountId
      amounts: $amounts
    ) {
      data {
        accountId
        verificationStatus
        verifiedAt
      }
      success
      message
    }
  }
`;
export const RESEND_MICRO_DEPOSITS = gql`
  mutation ResendMicroDeposits(
    $userType: UserTypes
    $requestFrom: String
    $accountId: String!
  ) {
    resendMicroDeposits(
      userType: $userType
      requestFrom: $requestFrom
      accountId: $accountId
    ) {
      success
      message
    }
  }
`;
// DEV/STAGE ONLY (backend-gated: non-prod + CRB_DEV_TOOLS). Reveals this account's
// micro-deposit amounts and advances it to AWAITING_USER_CONFIRMATION so it can be
// verified without the sandbox ACH webhook. Returns blocked in production.
export const PREPARE_MICRO_DEPOSIT_VERIFICATION_DEV = gql`
  mutation PrepareMicroDepositVerificationDev(
    $accountId: String!
    $userType: UserTypes
    $requestFrom: String
  ) {
    prepareMicroDepositVerificationDev(
      accountId: $accountId
      userType: $userType
      requestFrom: $requestFrom
    ) {
      success
      message
      verificationStatus
      amounts
    }
  }
`;
