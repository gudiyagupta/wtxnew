import { gql } from '@apollo/client';
export const GET_ALL_RFQS_LIST=gql`
query GetAllRFQs($input: GetRFQInput!) {
  getAllRFQs(input: $input) {
    message
    success
    total
    items {
      __typename
      ... on SellerRFQ {
        id
        typename
        buyerName
        createdFor
        status
        createdAt
        updatedAt
        expiryDate
        expectedDeliveryDate
        preferredLocation
        buyerId
        productName
        quantity
        unit
        productImage
        detailRequirements
        isSampleOrder
        sellerId
        sellerName
        categoryId
        subCategoryId
        productId
        productUnitPrice
        HSNCode
        additionalNotes
        estimateTime
        minOrderQuantity
        quoteSenderIds
        currentBids
        futureHarvestStatus
        isFutureHarvest
        futureHarvestDateRange
        openRFQ
        ppdPoId
        poId
        attachments {
          id
          name
          type
          url
        }
      }
      ... on PpdrRFQ {
        id
        typename
        buyerName
        createdFor
        status
        buyerId
        expectedDeliveryDate
        preferredLocation
        quantity
        estimateTime
        expectedPrice
        additionalNotes
        productName
        orderStatus
        updateType
        createdAt
        updatedAt
        expiryDate
        attachments {
          id
          name
          type
          url
        }
        quoteSenderIds
        currentBids
        deleted
        selectedQuoteId
        openRFQ
        ppdPoId
        poId
      }
      ... on TransxRFQ {
        id
        typename
        buyerName
        createdFor
        status
        buyerId
        expectedDeliveryDate
        preferredLocation
        exceptedAmount
        transportedBy
        estimateTime
        productName
        transxId
        tranxName
        integrityTracker
        additionalNotes
        isBST
        createdAt
        updatedAt
        expiryDate
        quoteSenderIds
        currentBids
        deleted
        selectedQuoteId
        isBuyerToBuyerDelivery
        isOrderDeliveredToBuyer
        ppdPoId
        poId
        bstPOId
        openRFQ
        attachments {
          id
          name
          type
          url
        }
      }
    }
  }
}
`
export const GET_ALL_OPEN_QUOTE=gql`
query GetQuotesRFQ($input: GetQuotesRFQInput!) {
  getQuotesRFQ(input: $input) {
    items {
      id
      sellerName
      sellerId
      ppdName
      ppdId
      productId
      productName
      productImage
      productRating
      overallPrice
      createdAt
      sellerVerified
      newQuote
      quoteUpdated
      quoteStatus
      transxName
      transxId
      averageRating
      isSampleOrder
      rank
      productScore
      deliveryScore
      priceScore
      totalScore
      quantityScore
      notesScore
      estimateTimeScore
      isSelectedForPayment
    }
    success
    message
  }
}
`
export const GET_RFQ_QUOTE_DETAIL=gql`
query GetRFQDetails($input: GetRFQDetailsInput!) {
  getRFQDetails(input: $input) {
    message
    success
    data {
      HSNCode
      additionalNotes
      attachments {
        url
        name
        desc
        type
      }
      category {
        name
      }
      categoryId
      country
      createdAt
      detailRequirements
      estimateTime
      expiryDate
      futureHarvestDateRange {
        startDate
        endDate
      }
      futureHarvestStatus
      id
      integrityTracker
      isBankAdded
      isFutureHarvest
      isSampleOrder
      minOrderQuantity
      productId
      productImage
      productName
      productUnitPrice
      quantity
      quoteId
      sellerBankAccountAdded
      sellerName
      unit
      subCategoryId
      subCategory {
        name
      }
      sellerPlaidAccountAdded
      sampleAvailability
      sampleDescription
      samplePricePerPiece
      sampleQuantityMax
      quote {
        HSNCode
        additionalNotes
        category {
          name
        }
        deliveryScore
        estimateTime
        estimateTimeScore
        furtherNegotiationPossible
        id
        isLogisticAssign
        newQuote
        notesScore
        overallPrice
        packageDimensions {
          boxCount
          height
          length
          weight
          width
          measurementUnit
          unit
          dimensionUnit
        }
        totalScore
        subCategoryId
        sellerName
        sellerId
        rank
        quantityScore
        productScore
        productQuotePrice
        productName
        productId
        priceScore
        pickUpAddress {
          usda
          addressLine1
          addressLine2
          city
          state
          country
          zipCode
          longitude
          latitude
        }
        quoteUpdated
        trackerData {
          pallets
          boxesPerPallet
          trackerPerPallet
          trackerRequired
          trackerCost
          isPayed
          trackerOrderStatus
          trackingLink
        }
      }
    }
  }
}
`