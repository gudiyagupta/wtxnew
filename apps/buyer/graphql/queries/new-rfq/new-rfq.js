import { gql } from '@apollo/client';
export const GET_ALL_RFQS_LIST=gql`
query GetAllRFQs($input: GetRFQInput!) {
  getAllRFQs(input: $input) {
    total
    success
    message
    items {
      ... on SellerRFQ {
        acceptedQuote {
          quoteDetails {
            productExtraImage {
              id
              name
              type
              url
            }
          }
        }
        buyerId
        buyerName
        categoryId
        currentBids
        createdFor
        estimateTime
        expectedDeliveryDate
        expiryDate
        futureHarvestDateRange
        futureHarvestStatus
        id
        isFutureHarvest
        minOrderQuantity
        openRFQ
        poId
        ppdPoId
        preferredLocation
        productId
        productImage
        productName
        productUnitPrice
        quantity
        quoteSenderIds
        sellerId
        sellerName
        status
        unit
        updatedAt
        typename
      }
      ... on PpdrRFQ {
        acceptedQuote {
          quoteDetails {
            productExtraImage {
              id
              name
              type
              url
            }
          }
        }
        attachments {
          id
          name
          type
          url
        }
        buyerId
        buyerName
        createdAt
        createdFor
        currentBids
        deleted
        estimateTime
        expectedDeliveryDate
        expectedPrice
        expiryDate
        id
        openRFQ
        orderStatus
        poId
        ppdPoId
        preferredLocation
        productName
        quantity
        quoteSenderIds
        selectedQuoteId
        status
        typename
        updateType
        updatedAt
      }
      ... on TransxRFQ {
        acceptedQuote {
          quoteDetails {
            productExtraImage {
              id
              name
              type
              url
            }
          }
          
        }
        attachments {
          id
          name
          type
          url
        }
        bstPOId
        buyerId
        buyerName
        createdAt
        createdFor
        currentBids
        estimateTime
        exceptedAmount
        expectedDeliveryDate
        expiryDate
        id
        integrityTracker
        isBST
        isBuyerToBuyerDelivery
        isOrderDeliveredToBuyer
        openRFQ
        poId
        ppdPoId
        preferredLocation
        productName
        quoteSenderIds
        selectedQuoteId
        status
        transportedBy
        transxId
        tranxName
        typename
        updatedAt
      }
    }
  }
}
`