import { gql } from '@apollo/client';

export const SET_PPD_SERVICE_LOCATION = gql`
  mutation setPpdServiceLocation($input: ServiceLocationInput!) {
    setPpdServiceLocation(input: $input) {
      success
      message
      data {
        city
        state
        country
        source
        updatedAt
      }
    }
  }
`;

export const GET_OPEN_RFQ_LIST = gql`
query GetCombinedRFQs($input: GetCombinedRFQsInput!) {
  getCombinedRFQs(input: $input) {
    success
    message
    total
    items {
      id
      typename
      buyerName
      unit
      createdFor
      status
      buyerId
      quantity
      additionalNotes
      estimateTime
      expectedPrice
      orderStatus
      updateType
      createdAt
      updatedAt
      expiryDate
      productName
      quoteId
      currentBids
      deleted
      ppdPoId
      quoteSenderIds
      cancelledQuoteSenderIds
      totalView
      totalNewQuote
      preferredLocation
      preferredLocationDetails {
        city
        state
        country
      }
      estimatedDeliveryTime
      productQuotePrice
      totalEstimatedValue
      integrityTracker
      attachments {
        url
        desc
        name
        type
        id
      }
      packageDimensions {
        boxCount
        height
        length
        measurementUnit
        unit
        weight
        width
      }
      acceptedQuote {
        quoteDetails {
          id
          overallPrice
          estimateTime
          quoteStatus
          quoteUpdated
          newQuote
          updatedAt
          quoteAdditionalNotes
          furtherNegotiationPossible
          productExtraImage {
            url
            desc
            name
            type
            id
          }
        }
        sellerId
        quoteId
      }
      changeRequest {
        message
        read
      }
    }
  }
}
`;

export const GET__INVITED_RFQ_LIST = gql`
  query GetInvitedRFQList($sellerId: ID!, $filter: RFQFilter) {
    getInvitedRFQList(sellerId: $sellerId, filter: $filter) {
      success
      message
      data {
        additionalNotes
        attachments {
          id
          name
          type
          url
        }
        farmLocation {
          addressLine1
          addressLine2
          city
          country
          latitude
          longitude
          state
          zipCode
        }
        buyerData {
          address {
            address_line1
            address_line2
            city
            country
            country_code
            label
            latitude
            location
            longitude
            postal_code
            state
            state_code
          }
          businessName
          businessType
          createdAt
          fullName
          name
          onboardedStatus
          phone
          registeredEmail
          updatedAt
          userStatus
        }
        buyerId
        buyerName
        categoryName
        createdAt
        deleted
        estimateTime
        expiryDate
        HSNCode
        id
        integrityTracker
        minOrderQuantity
        productId
        productImage
        productName
        productUnitPrice
        quantity
        quoteId
        reason
        sellerId
        sellerName
        sellerPoId
        stage
        status
        subCategoryName
        unit
        updatedAt
        updateType
        isSampleOrder
        sampleQuantityMax
        samplePricePerPiece
        sampleDescription
        sampleTotalPrice
        customizationDetails {
          id
          name
          type
          url
        }
      }
    }
  }
`;

export const GET_ONGOING_RFQ_LIST = gql`
  query GetOngoingDiscussionRFQList($sellerId: ID!, $filter: RFQFilter) {
    getOngoingDiscussionRFQList(sellerId: $sellerId, filter: $filter) {
      data {
        additionalNotes
        categoryName
        currentBids
        attachments {
          id
          name
          type
          url
        }
        buyerData {
          address {
            address_line1
            address_line2
            city
            country
            country_code
            label
            latitude
            location
            longitude
            postal_code
            state
            state_code
          }
          businessName
          businessType
          createdAt
          fullName
          image
          name
          onboardedStatus
          phone
          registeredEmail
          updatedAt
          userStatus
        }
        buyerId
        buyerName
        createdAt
        deleted
        detailRequirements
        estimateTime
        expiryDate
        HSNCode
        id
        integrityTracker
        minOrderQuantity
        productId
        productImage
        productName
        productUnitPrice
        quantity
        quoteId
        reason
        sellerId
        sellerName
        sellerPoId
        stage
        status
        subCategoryName
        unit
        updatedAt
        updateType
        farmLocation {
          lat
          lan
          addressLine1
          addressLine2
          city
          country
          latitude
          longitude
          state
          zipCode
        }
        trackerData {
          pallets
          boxesPerPallet
          trackerPerPallet
          trackerRequired
          trackerCost
          isPayed
        }
        isSampleOrder
        sampleQuantityMax
        samplePricePerPiece
        sampleDescription
        sampleTotalPrice
        customizationDetails {
          id
          name
          type
          url
        }
      }
      message
      success
    }
  }
`;

export const GET_ACCEPTED_RFQ_LIST = gql`
  query GetAcceptedRFQList($sellerId: ID!, $filter: RFQFilter) {
    getAcceptedRFQList(sellerId: $sellerId, filter: $filter) {
      data {
        additionalNotes
        categoryName
        currentBids
        attachments {
          id
          name
          type
          url
        }
        buyerData {
          address {
            address_line1
            address_line2
            city
            country
            country_code
            label
            latitude
            location
            longitude
            postal_code
            state
            state_code
          }
          businessName
          businessType
          createdAt
          fullName
          image
          name
          onboardedStatus
          phone
          registeredEmail
          updatedAt
          userStatus
        }
        buyerId
        buyerName
        createdAt
        deleted
        detailRequirements
        estimateTime
        expiryDate
        HSNCode
        id
        integrityTracker
        minOrderQuantity
        productId
        productImage
        productName
        productUnitPrice
        quantity
        quoteId
        reason
        sellerId
        sellerName
        sellerPoId
        orderStatus
        stage
        status
        subCategoryName
        unit
        updatedAt
        updateType
        farmLocation {
          lat
          lan
          addressLine1
          addressLine2
          city
          country
          latitude
          longitude
          state
          zipCode
        }
        trackerData {
          pallets
          boxesPerPallet
          trackerPerPallet
          trackerRequired
          trackerCost
          isPayed
          trackerOrderStatus
          trackingLink
          trackerOrderDate
        }
        isSampleOrder
        sampleQuantityMax
        samplePricePerPiece
        sampleDescription
        sampleTotalPrice
        customizationDetails {
          id
          name
          type
          url
        }
      }
      message
      success
    }
  }
`;

export const GET_REJECTED_RFQ_LIST = gql`
  query GetRejectedRFQList($sellerId: ID!, $filter: FilterRFQInput!) {
    getRejectedRFQList(sellerId: $sellerId, filter: $filter) {
      success
      message
      data {
        id
        productName
        productImage
        openRFQ
        quantity
        unit
        buyerId
        buyerName
        overallPrice
        expiryDate
        reason
        quoteId
        updatedAt
        estimateTime
        stage
        createdAt
        isSampleOrder
        sampleAvailability
        sampleQuantityMax
        samplePricePerPiece
        sampleDescription
        sampleTotalPrice
      }
    }
  }
`;

export const RFQ_BY_QUOTE_ID = gql`
  query getProductByQuoteID($rfqId: ID!, $status: Status) {
    getProductByQuoteID(rfqID: $rfqId, status: $status) {
      data {
        subCategoryName
        subCategoryId
        changeRequest {
          message
          read
        }
        productQuotePrice
        productId
        pickUpAddress {
          addressLine1
          addressLine2
          city
          country
          state
          zipCode
        }
        packageDimensions {
          boxCount
          height
          length
          measurementUnit
          unit
          weight
          width
        }
        overallPrice
        minOrderQuantity
        furtherNegotiationPossible
        estimateTime
        categoryName
        categoryId
        additionalNotes
        HSNCode
        trackerData {
          pallets
          boxesPerPallet
          trackerPerPallet
          trackerRequired
          trackerCost
          isPayed
        }
        customizationDetails {
          id
          name
          type
          url
        }
      }
      message
      success
    }
  }
`;

export const GET_SELLER_RFQ_DETAIL = gql`
  query GetRFQDetails($rfqId: ID!, $rfqType: String!) {
    getRFQDetails(rfqId: $rfqId, rfqType: $rfqType) {
      success
      message
      data {
        rfqData {
         futureHarvestDateRange {
          startDate
          endDate
        }
        futureHarvestStatus
        isFutureHarvest
          additionalNotes
          categoryName
          currentBids
          attachments {
            id
            name
            type
            url
          }
          buyerData {
            address {
              address_line1
              address_line2
              city
              country
              country_code
              label
              latitude
              location
              longitude
              postal_code
              state
              state_code
            }
            businessName
            businessType
            createdAt
            fullName
            image
            name
            onboardedStatus
            phone
            registeredEmail
            updatedAt
            userStatus
          }
          buyerId
          buyerName
          createdAt
          deleted
          detailRequirements
          estimateTime
          expiryDate
          HSNCode
          id
          integrityTracker
          minOrderQuantity
          productId
          productImage
          productName
          productUnitPrice
          quantity
          quoteId
          reason
          sellerId
          sellerName
          sellerPoId
          orderStatus
          stage
          status
          subCategoryName
          unit
          updatedAt
          updateType
          farmLocation {
            lat
            lan
            addressLine1
            addressLine2
            city
            country
            latitude
            longitude
            state
            zipCode
          }
          trackerData {
            pallets
            boxesPerPallet
            trackerPerPallet
            trackerRequired
            trackerCost
            isPayed
            trackerOrderStatus
            trackingLink
            trackerOrderDate
          }
          isSampleOrder
          sampleQuantityMax
          samplePricePerPiece
          sampleDescription
          sampleTotalPrice
          customizationDetails {
            id
            name
            type
            url
          }
          categoryId
          subCategoryId
        }
        quoteData {
          additionalNotes
          categoryId
          estimateTime
          furtherNegotiationPossible
          HSNCode
          minOrderQuantity
          overallPrice
          packageDimensions {
            boxCount
            height
            length
            measurementUnit
            unit
            weight
            width
          }
          pickUpAddress {
            addressLine1
            addressLine2
            city
            country
            state
            zipCode
          }
          productId
          productName
          categoryName
          productQuotePrice
          subCategoryId
          subCategoryName
          changeRequest {
            message
            read
          }
          trackerData {
            pallets
            boxesPerPallet
            trackerPerPallet
            trackerRequired
            trackerCost
            isPayed
            trackerOrderStatus
            trackingLink
            trackerOrderDate
          }
          customizationDetails {
            id
            name
            type
            url
          }
          createdAt
          updatedAt
          quantity
          productUnitPrice
          sellerPoId
          unit
          buyerData {
            address {
              address_line1
              address_line2
              city
              country
              country_code
              label
              latitude
              location
              longitude
              postal_code
              state
              state_code
            }
            businessName
            businessType
            createdAt
            fullName
            image
            name
            onboardedStatus
            phone
            registeredEmail
            updatedAt
            userStatus
          }
          isSampleOrder
          status
          orderStatus
          integrityTracker
        }
      }
    }
  }
`;
export const GET_ONGOING_ACCEPRED_QUOTE_DETAIL = gql`
  query Data($rfqId: ID!, $status: Status) {
    getProductByQuoteID(rfqID: $rfqId, status: $status) {
      data {
       isFutureHarvest
      futureHarvestStatus
      futureHarvestDateRange {
        startDate
        endDate
      }
        additionalNotes
        categoryId
        estimateTime
        furtherNegotiationPossible
        HSNCode
        minOrderQuantity
        overallPrice
        packageDimensions {
          boxCount
          height
          length
          measurementUnit
          unit
          weight
          width
        }
        pickUpAddress {
          addressLine1
          addressLine2
          city
          country
          state
          zipCode
        }
        productId
        productName
        categoryName
        productQuotePrice
        subCategoryId
        subCategoryName
        changeRequest {
          message
          read
        }
        trackerData {
          pallets
          boxesPerPallet
          trackerPerPallet
          trackerRequired
          trackerCost
          isPayed
          trackerOrderStatus
          trackingLink
          trackerOrderDate
        }
        customizationDetails {
          id
          name
          type
          url
        }
        createdAt
        updatedAt
        quantity
        productUnitPrice
        sellerPoId
        unit
        buyerData {
          address {
            address_line1
            address_line2
            city
            country
            country_code
            label
            latitude
            location
            longitude
            postal_code
            state
            state_code
          }
          businessName
          businessType
          createdAt
          fullName
          image
          name
          onboardedStatus
          phone
          registeredEmail
          updatedAt
          userStatus
        }
        isSampleOrder
        status
        orderStatus
        integrityTracker
        farmLocation {
          lat
          lan
          addressLine1
          addressLine2
          city
          country
          latitude
          longitude
          state
          zipCode
        }
        quoteId
      }
    }
  }
`;

export const GET_COMBINED_RFQS = gql`
query GetCombinedRFQs($input: GetCombinedRFQsInput!) {
  getCombinedRFQs(input: $input) {
    success
    message
    total
    totalRfqCount
    unreadChangeRequestCountTotal
    appliedLocation {
      city
      state
      country
    }
    emptyStateContext {
      selectedCountry
      hasResultsInSelectedCountry
      locationMissing
    }
    groupedRFQs {
      preferredMatches { id matchScore matchTier expiryDate }
      nearYou          { id matchScore matchTier expiryDate }
      withinCountry    { id matchScore matchTier expiryDate }
      global           { id matchScore matchTier expiryDate }
    }
    otherAvailableTotal
    otherAvailableRFQs {
      id
      productName
      status
      totalView
      expiryDate
      createdAt
      matchTier
      matchScore
      preferredLocation
      preferredLocationDetails {
        city
        state
        country
      }
      preferredVendorLocations {
        city
        state
        country
      }
      additionalNotes
      expectedPrice
      attachments {
        url
        type
        desc
      }
    }
    items {
      id
      typename
      buyerName
      unit
      createdFor
      status
      buyerId
      quantity
      additionalNotes
      estimateTime
      expectedPrice
      orderStatus
      updateType
      createdAt
      updatedAt
      expiryDate
      productName
      quoteId
      currentBids
      deleted
      ppdPoId
      quoteSenderIds
      cancelledQuoteSenderIds
      totalView
      totalNewQuote
      preferredLocation
      preferredLocationDetails {
        city
        state
        country
      }
      estimatedDeliveryTime
      productQuotePrice
      totalEstimatedValue
      integrityTracker
      unreadChangeRequestCount
      matchScore
      matchTier
      preferredVendorLocations {
        city
        state
        country
      }
      attachments {
        url
        desc
        name
        type
        id
      }
      packageDimensions {
        boxCount
        height
        length
        measurementUnit
        unit
        weight
        width
      }
      acceptedQuote {
        quoteDetails {
          id
          overallPrice
          estimateTime
          quoteStatus
          quoteUpdated
          newQuote
          updatedAt
          quoteAdditionalNotes
          furtherNegotiationPossible
          productExtraImage {
            url
            desc
            name
            type
            id
          }
          changeRequest {
            message
            read
          }
        }
        sellerId
        quoteId
      }
      changeRequest {
        message
        read
      }
    }
  }
}
`;
