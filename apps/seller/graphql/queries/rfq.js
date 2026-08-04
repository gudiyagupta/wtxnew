import { gql } from '@apollo/client';

export const GET_OPEN_RFQ_LIST = gql`
  query GetOpenRFQList($filter: RFQFilter) {
    getOpenRFQList(filter: $filter) {
      success
      message
      data {
        id
        buyerId
        createdAt
        detailRequirements
        expiryDate
        productImage
        productName
        quantity
        status
        unit
        updatedAt
        buyerName
        currentBids
        integrityTracker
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
        attachments {
          id
          name
          type
          url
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
          addressLableName
          contactName
          email
          phoneNumber
          isDefault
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
              addressLableName
              contactName
              email
              phoneNumber
              isDefault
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
          expectedPrice
          preferredLocation
          preferredLocationDetails {
            city
            state
            country
          }
          expiryDate
          expectedDeliveryDate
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
          phone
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
              addressLableName
              contactName
              email
              phoneNumber
              isDefault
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
      expiryDate
      attachments {
        url
        name
        type
        size
        id
      }
      additionalNotes
      categoryId
      estimateTime
      furtherNegotiationPossible
      HSNCode
      minOrderQuantity
      overallPrice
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
      pickUpAddress {
        addressLine1
        addressLine2
        city
        country
        state
        zipCode
        farmName
        farmAddress
        sellerName
        phone
        addressLableName
        contactName
        email
        phoneNumber
        isDefault
      }
      deliveryAddress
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
          addressLableName
          contactName
          email
          phoneNumber
          isDefault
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
      isFutureHarvest
      futureHarvestStatus
      futureHarvestDateRange {
        startDate
        endDate
      }
      averageRating
      preferredLocation
      preferredLocationDetails {
        city
        state
        country
      }
      expectedDeliveryDate
      productImage
      businessName
      sellerName
      phone
      rfqId
    }
    message
    success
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
      address { city state country }
      preferredLocation
      preferredVendorLocations { city state country }
      additionalNotes
      attachments
    }
    items {
      id
      typename
      buyerName
      unit
      detailRequirements
      createdFor
      status
      productQuotePrice
      createdAt
      updatedAt
      buyerId
      currentBids
      deleted
      expiryDate
      integrityTracker
      productName
      quantity
      attachments
      isSampleOrder
      sampleUnit
      sampleQuantityMax
      samplePricePerPiece
      sampleDescription
      sampleTotalPrice
      address {
        addressLine1
        addressLine2
        city
        country
        countryCode
        label
        latitude
        longitude
        postalCode
        state
        stateCode
        zipCode
      }
      expectedDeliveryDate
      preferredLocation
      quoteId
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
      productImage
      productExtraImage
      customizationDetails
      quoteSenderIds
      acceptedQuote {
        quoteDetails {
          newQuote
          quoteUpdated
          updatedAt
          overallPrice
          furtherNegotiationPossible
          estimateTime
          sellerName
          productName
          quoteStatus
          sellerId
          productImage
          sellerImage
          productExtraImage
          id
          orderStatus
          trackerData
        }
        sellerId
        quoteId
      }
      openRFQ
      isFutureHarvest
      futureHarvestStatus
      futureHarvestDateRange
      unreadChangeRequestCount
      updateType
      totalView
      totalNewQuote
      reason
      cancelUsersObject
      cancelledQuoteSenderIds
      orderStatus
      trackerData
      selectedQuoteId
      sellerPoId
      matchScore
      matchTier
      preferredVendorLocations {
        city
        state
        country
      }
      changeRequest {
        message
        read
      }
    }
    recommended_rfqs {
      id
      typename
      buyerName
      unit
      detailRequirements
      additionalNotes
      status
      productQuotePrice
      createdAt
      updatedAt
      buyerId
      currentBids
      expiryDate
      integrityTracker
      productName
      quantity
      attachments
      expectedDeliveryDate
      preferredLocation
      quoteId
      categoryId
      normalized_product
      ai_tags
      recommendationScore
      oversellRisk
      recommendationBadge
      totalView
      totalNewQuote
      quoteSenderIds
      changeRequest {
        message
        read
      }
    }
    other_rfqs {
      id
      typename
      buyerName
      unit
      detailRequirements
      additionalNotes
      status
      productQuotePrice
      createdAt
      updatedAt
      buyerId
      currentBids
      expiryDate
      integrityTracker
      productName
      quantity
      attachments
      expectedDeliveryDate
      preferredLocation
      quoteId
      categoryId
      normalized_product
      ai_tags
      recommendationScore
      totalView
      totalNewQuote
      quoteSenderIds
      changeRequest {
        message
        read
      }
    }
  }
}
`;
