import { gql } from '@apollo/client';

export const UPDATE_ORDER_STATUS = gql`
  mutation UpdateOrderStatus($poId: String!) {
    updateOrderStatus(poId: $poId) {
      success
      message
    }
  }
`;
export const UPDATE_ONHOLD_STATUS = gql`
  mutation UpdateOrder($input: UpdateOrderInput!) {
    updateOrder(input: $input) {
      message
      success
    }
  }
`;
export const GENERATE_BUYER_QR = gql`
  mutation GenerateQRDataBuyer($poId: String!) {
    generateQRDataBuyer(poId: $poId) {
      data {
        id
        senderId
      }
      success
      message
    }
  }
`;
export const CheckOrderStatus = gql`
  query OrderStatusCheck($orderId: String!, $orderStatus: OrderStatus!) {
    orderStatusCheck(orderId: $orderId, orderStatus: $orderStatus) {
      data {
        isVerified
        orderStatus
      }
      message
      success
    }
  }
`;
export const GET_PROMPTS_BY_PRODUCT_ID = gql`
  query GetPromptsByProductId($productId: String!) {
    getPromptsByProductId(productId: $productId) {
      success
      message
      data {
        _id
        prompt
        response
        userId
        productId
        description
        createdAt
        updatedAt
      }
    }
  }
`;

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

export const GET_ORDER_PACKAGE_ASSIGNMENTS = gql`
  query GetOrderPackageAssignments($poId: String!) {
    getOrderPackageAssignments(poId: $poId) {
      success
      message
      title
      assignedPackages {
        packageName
        packageType
        isDeliveredToBuyer
        packageData {
          packageType
          boxDimensions {
            dimensionUnit
            length
            width
            height
            weightUnit
            weightPerBox
            numberOfBoxes
          }
          bagDimensions {
            weightUnit
            weightPerBag
            numberOfBags
          }
          barrelDimensions {
            dimensionUnit
            diameter
            height
            weightUnit
            weightPerBarrel
            numberOfBarrels
          }
          containerDimensions {
            dimensionUnit
            length
            width
            height
            weightUnit
            weightPerContainer
            numberOfContainers
          }
        }
        transxId
        transxOrderId
        rfqId
        deliveryAddress
        expectedPickupDate
        expectedDeliveryDate
        transportedBy
      }
      unassignedPackages {
        packageName
        packageType
        isDeliveredToBuyer
        packageData {
          packageType
          boxDimensions {
            dimensionUnit
            length
            width
            height
            weightUnit
            weightPerBox
            numberOfBoxes
          }
          bagDimensions {
            weightUnit
            weightPerBag
            numberOfBags
          }
          barrelDimensions {
            dimensionUnit
            diameter
            height
            weightUnit
            weightPerBarrel
            numberOfBarrels
          }
          containerDimensions {
            dimensionUnit
            length
            width
            height
            weightUnit
            weightPerContainer
            numberOfContainers
          }
        }
      }
      assignedByDimension {
        packageType
        count
        packageData {
          packageType
          boxDimensions {
            dimensionUnit
            length
            width
            height
            weightUnit
            weightPerBox
            numberOfBoxes
          }
          bagDimensions {
            weightUnit
            weightPerBag
            numberOfBags
          }
          barrelDimensions {
            dimensionUnit
            diameter
            height
            weightUnit
            weightPerBarrel
            numberOfBarrels
          }
          containerDimensions {
            dimensionUnit
            length
            width
            height
            weightUnit
            weightPerContainer
            numberOfContainers
          }
        }
      }
      unassignedByDimension {
        packageType
        count
        packageData {
          packageType
          boxDimensions {
            dimensionUnit
            length
            width
            height
            weightUnit
            weightPerBox
            numberOfBoxes
          }
          bagDimensions {
            weightUnit
            weightPerBag
            numberOfBags
          }
          barrelDimensions {
            dimensionUnit
            diameter
            height
            weightUnit
            weightPerBarrel
            numberOfBarrels
          }
          containerDimensions {
            dimensionUnit
            length
            width
            height
            weightUnit
            weightPerContainer
            numberOfContainers
          }
        }
      }
      totalPackages
      assignedCount
      unassignedCount
      
    }
  }
`;