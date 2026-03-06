import { gql } from '@apollo/client';

export const GET_ORDER_DOCUMENTS_LIST = gql`
  query GetOrderDocumentsList($mainOrderId: String!) {
    getOrderDocumentsList(mainOrderId: $mainOrderId) {
      success
      message
      purchaseOrders {
        poId
        displayId
        poType
        label
        createdAt
        sellerName
      }
      paymentReceipts {
        paymentId
        displayId
        orderId
        poType
        label
        createdAt
        amount
        currency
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

