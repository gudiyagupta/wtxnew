import { gql } from '@apollo/client';
export const GET_PAYMENT_DETAILS = gql`
  query GetPaymentDetailsBySellerId(
    $sellerId: String!
    $page: Int
    $limit: Int
    $filter: PaymentFilterInput
  ) {
    getPaymentDetailsBySellerId(
      SellerId: $sellerId
      page: $page
      limit: $limit
      filter: $filter
    ) {
      success
      message
      data {
        id
        amount
        buyerId
        createdAt
        currency
        paymentIntent
        paymentIntentId
        sendBy
        status
        transactionStatus
        paymentBy
        paymentFlow
        updatedAt
        userId
        referenceId
        image
        orderNumber
        payoutStatus
        payOutData {
          payoutDate
          accountDetails
          fullName
          email
          payoutTransactionId
        }
      }
    }
  }
`;
export const GET_PAYMENT_DETAILS_BY_ID = gql`
  query GetPaymentDetailsById($sellerId: ID!, $paymentId: ID!) {
    getPaymentDetailsById(SellerId: $sellerId, paymentId: $paymentId) {
      data {
        order {
          orderId
          date
          totalAmount
          code
        }
        buyer {
          address {
            addressLine1
            addressLine2
            city
            country
            latitude
            longitude
            postalCode
            state
          }
          email
          fullName
          phone
          image
          businessName
          id
          name
        }
        payment {
          id
          amount
          buyerId
          createdAt
          currency
          paymentIntent
          paymentIntentId
          sendBy
          status
          transactionStatus
          paymentBy
          paymentFlow
          updatedAt
          userId
          referenceId
          image
          receiptUrl
          paymentConfirmedAt
          escrowAutoReleaseDate
          orderNumber
          payoutStatus
          payOutData {
            payoutDate
            accountDetails
            fullName
            email
            payoutTransactionId
          }
          fees
        }
        product {
          name
          image
          price
          quantity
          total
        }
      }
      success
      message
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

export const GENERATE_INVOICE_PDF = gql`
  mutation GenerateInvoicePDF($orderId: String!) {
    generateInvoicePDF(orderId: $orderId) {
      success
      message
      invoiceUrl
    }
  }
`;

export const DOWNLOAD_PO = gql`
  query DownloadPo($poId: String!) {
    downloadPo(poId: $poId) {
      success
      message
      pdfUrl
    }
  }
`;