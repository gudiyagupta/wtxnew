import { gql } from '@apollo/client';

export const GET_ADMIN_BANK_DETAIL = gql`
  query BankList($country: String) {
    adminBankDetails(country: $country) {
      bankList {
        bankName
        accountNumber
        routingNumber
        accountName
        id
        accountDetails
        accountHolderName
        country
        ifscCode
        accountType
        branchName
        swiftCode
        ibanNumber
        createdAt
        updatedAt
      }
      success
      message
    }
  }
`;
export const CREATE_DIRECT_PAYMENT = gql`
  mutation CreatePayment($input: TransferInputs!) {
    createPayment(input: $input) {
      success
      message
      paymentId
    }
  }
`;
export const GET_PLATFORM_FEE = gql`
  query GetPlatFormFee {
    getPlatFormFee {
      success
      message
      data {
        feeType
        feeValue
      }
    }
  }
`;
