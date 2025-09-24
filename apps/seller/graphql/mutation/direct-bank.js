import { gql } from '@apollo/client';

// DBT flow - get bank details
export const GET_ADMIN_BANK_DETAIL = gql`
  query AdminBankDetails($country: String) {
    adminBankDetails(country: $country) {
      success
      message
      bankList {
        id
        accountNumber
        accountDetails
        accountHolderName
        routingNumber
        country
        bankName
        ifscCode
        accountType
        branchName
        swiftCode
        ibanNumber
        createdAt
        updatedAt
      }
    }
  }
`;

// DBT flow - create payment
export const CREATE_DIRECT_PAYMENT = gql`
  mutation CreatePayment($input: TransferInputs!) {
    createPayment(input: $input) {
      success
      message
      paymentId
    }
  }
`;

export const CANCEL_QUOTE=gql`
mutation CancelQuote($input: RejectQuoteInput) {
  cancelQuote(input: $input) {
    success
    message
  }
}
`