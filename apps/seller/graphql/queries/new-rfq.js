import { gql } from '@apollo/client';

export const GET_CURRENT_ORDER_STATUS=gql`
query GetCurrentOrderStatus($rfqId: String, $rfqType: RfqType) {
  getCurrentOrderStatus(rfqId: $rfqId, rfqType: $rfqType) {
    data {
      orderStatus
      timeline
        TotalInboundUnits
      InboundDelivered
      InboundInTransit
      TotalTransxUnits
      TransxDelivered
      TransxInTransit
    }
    success
    message
  }
}
`
export const GET_CURRENT_ORDER_STATUS_BY_ORDER_ID=gql`
query GetCurrentOrderStatus($orderId: String) {
  getCurrentOrderStatus(orderId: $orderId) {
    data {
      orderStatus
      timeline
        TotalInboundUnits
      InboundDelivered
      InboundInTransit
      TotalTransxUnits
      TransxDelivered
      TransxInTransit
    }
    success
    message
  }
}
`
export const GET_CURRENT_TRANSX_ORDER_STATUS=gql`
query GetCurrentTransXOrderStatus($orderId: String) {
  getCurrentTransXOrderStatus(orderId: $orderId) {
    data {
      orderStatus
      actualOrderStatus
      timeline
    }
    success
    message
  }
}
`
export const GET_ORDER_LIST = gql`
 query GetOrderListBySellerId($sellerId: String!, $orderNumber: String, $filter: OrderFilterInput, $page: Int, $limit: Int, $lastKey: String) {
  getOrderListBySellerId(sellerId: $sellerId, orderNumber: $orderNumber, filter: $filter, page: $page, limit: $limit, lastKey: $lastKey) {
    data {
      id
      assignedDriverId
      assignedVehicleId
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
        id
        name
      }
      title
      buyerId
      cancelledBy
      changeLog {
        userId
        message
        timestamp
        orderStatus
      }
      code
      createdAt
      currency
      currentLocationStatus
      deliveryAddress {
        addressLine1
        addressLine2
        assignedDriverId
        assignedDriverName
        assignedVehicleId
        city
        country
        latitude
        longitude
        phone
        pincode
        state
      }
      deliveryDate
      deliveryTotal
      item {
        id
        farmId
        image
        extraImage {
          url
          desc
          name
          type
          id
        }
        name
        price
        quantity
        unit
        weight
        hsnCode
      }
      isReviewAdded
      notes
      additionalNotes
      detailRequirements
      orderAcceptance
      orderStatus
      cancelReason
      cancelReasonOther
      cancelledAt
      disputeId
      disputeStatus
      disputedAt
      refundStatus
      packageDimensions {
        boxCount
        height
        length
        measurementUnit
        unit
        weight
        width
      }
      packageDetails
      paymentId
      paymentMethod
      paymentFees
      trackerFee
      pickupAddress {
        addressLine1
        addressLine2
        city
        country
        latitude
        longitude
        phone
        pincode
        state
      }
      pickupDate
      pickupConfirmationCode
      pickupLocation
      fedexPickupDate
      fedexReadyTime
      fedexCloseTime
      poType
      remarks
      rfqType
      seller {
        businessName
        email
        phone
      }
      sellerId
      sellerPo {
        date
        poId
        quoteId
        rfqId
      }
      shipmentDetails {
        carrierCode
        carrierId
        chargeEvent
        createdAt
        displayScheme
        insuranceCost {
          amount
          currency
        }
        isInternational
        isReturnLabel
        labelDownload {
          href
          pdf
          png
          zpl
        }
        labelFormat
        labelId
        labelLayout
        packages {
          packageCode
          packageId
          sequence
          trackingNumber
          weight {
            unit
            value
          }
        }
        trackingLink
        trackingNumber
      }
      subTotal
      taxTotal
      total
      transportedBy
      updatedAt
      nftLink
      ppd {
        address {
          addressLine1
          addressLine2
          city
          country
          latitude
          longitude
          pincode
          state
        }
        email
        phone
        registeredBusinessName
      }
      ppdId
      integrityTracker
      driverData {
        firstName
        lastName
        email
        phone
        dateofBirth
        experience
        licenseNumber
        license
        profilePhoto
        addressLine1
        addressLine2
        country
        state
        city
        vehicleType
        password
        id
        type
        status
        createdAt
        updatedAt
        ppdUser
        assignedVehicleNumber
        disableReason
        disableDescription
      }
      vehicleData {
        id
        vehicleType
        vehicleNumber
        assignedDriverId
        discontinueReason
        discontinueDescription
        ppdUser
      }
      nftDetails {
        nftHolder
        tokenId
        nftHash
        holderId
      }
      childOrder {
        currency
        changeLog {
          message
          timestamp
          userId
        }
        deliveryDate
        deliveryTotal
        createdAt
        orderStatus
        paymentId
        paymentMethod
        pickupDate
        poType
        cancelledBy
        rfqType
        sellerId
      }
      farmData {
        farmNumber
        farmName
        location {
          latitude
          longitude
          zipCode
          state
          country
          city
          addressLine2
          addressLine1
        }
      }
      productData {
        productName
        attributes {
          brand
          cultivationType
          expiryDate
          manufacturerDate
          packing
          placeOfOrigin
          productType
          shelfLife
          sku
          storageTypeId
          variety
          hsnCode
          value
          customAttributes
        }
      }
      livestockData
      categoryName
      subcategoryName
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
        driverName
        driverPhone
        driverEmail
        vehicleNumber
      }
      trackerList {
        trackerId
        name
        lastUpdatedAt
        humidity
        battery
        temperature
        packageName
      }
      serviceType
      masterTrackingNumber
      thirdPartyServiceType
      thirdPartyOrderType
      logisticsBy
      labelData
      isSampleOrder
      isFutureHarvest
      futureHarvestStatus
      futureHarvestDateRange {
        startDate
        endDate
      }
      quoteData
      transxOrders
      transxOrderDetails
      remainingBoxesToAssign
      deliveryData {
        PackageDimesions {
          unit
          boxCount
          length
          width
          weight
          measurementUnit
          height
        }
        deliveryAddress {
          addressLine1
          addressLine2
          city
          state
          country
          zipCode
          phone
        }
        masterTrackingNumber
        serviceType
        thirdPartyServiceType
        trackingNumber
        labelData
        packageIndex
        shippedBoxCount
        packageBoxCount
        packageAllocatedBoxCount
        packageRemainingBoxCount
        boxType
        assignLabel
        dispatchDate
        expectedPickupTime
        contactNumber
        orderNumber
        transportStatus
        payment {
          contact {
            email
            phone
            personName
            emailAddress
            phoneNumber
            companyName
          }
          packageDetails {
            boxType
            assignLabel
            noOfBoxes
            dimension
            totalWeight
            estimatedPreparationTime
          }
          paymentStatus
          paymentMethod
          paidDate
          amount
        }
      }
      transportStatus
      statusCounts {
        processing
        readyForPickup
        inTransit
        outForDelivery
        delivered
        onHold
        total
        quoteAcceptedDate
        acceptedBid
        averageRating
        attachments {
          url
          desc
          name
          type
          id
        }
      }
      estimatedPreparationTime
      productQuotePrice
      expectedPrice
      unreadNotificationCount
      hasUnreadOrderNotifications
    }
    lastKey
    pagination {
      lastEvaluatedKey
      totalCount
      totalPages
      hasMore
      page
    }
    success
    message
    hasUnreadOrderNotifications
  }
}
`;


export const CONFIRM_PICKUP_DATE=gql`
mutation UpdatePickupDate($poId: String!, $pickupDate: String!) {
  updatePickupDate(poId: $poId, pickupDate: $pickupDate) {
    success
    message
    data
    statusCounts {
      new
      pending
      open
      solved
      closed
    }
    totalCount
  }
}

`

 export const LINK_PAYX=gql`
 mutation VerifyAndLinkPayxAccount($input: verifyAndLinkPayxAccount!) {
   verifyAndLinkPayxAccount(input: $input) {
     success
     message
   }
 }
 `
 export const UNLINK_PAYX=gql`
 mutation UnlinkPayxAccount($input: unlinkPayxAccountInput!) {
   unlinkPayxAccount(input: $input) {
     success
     message
   }
 }
 `
export const GET_ORDER_DETAIL = gql`
query GetOrderDetailsById($orderId: String!) {
  getOrderDetailsById(orderId: $orderId) {
    data {
      id
      isReviewAdded
      assignedDriverId
         deliveryData {
        PackageDimesions {
          unit
          boxCount
          length
          width
          weight
          measurementUnit
          height
        }
        deliveryAddress {
          addressLine1
          addressLine2
          city
          state
          country
          zipCode
          phone
        }
        masterTrackingNumber
        serviceType
        thirdPartyServiceType
        trackingNumber
        labelData
        packageIndex
        shippedBoxCount
        packageBoxCount
        packageAllocatedBoxCount
        packageRemainingBoxCount
        boxType
        assignLabel
        dispatchDate
        expectedPickupTime
        contactNumber
        orderNumber
        transportStatus
        payment {
          contact {
            email
            phone
            personName
            emailAddress
            phoneNumber
            companyName
          }
          packageDetails {
            boxType
            assignLabel
            noOfBoxes
            dimension
            totalWeight
            estimatedPreparationTime
          }
          paymentStatus
          paymentMethod
          paidDate
          amount
        }
      }
      assignedVehicleId
       driverData {
        assignedVehicleNumber
        licenseNumber
        phone
        vehicleType
        firstName
        email
        lastName
      }
      farmData {
        farmName
        farmNumber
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
        id
        name
      }
      title
      buyerId
      cancelledBy
      changeLog {
        userId
        message
        timestamp
        orderStatus
      }
      code
      createdAt
      currency
      currentLocationStatus
      deliveryAddress {
        addressLine1
        addressLine2
        assignedDriverId
        assignedDriverName
        assignedVehicleId
        city
        country
        latitude
        longitude
        phone
        pincode
        state
        addressLableName
        contactName
        email
        phoneNumber
        isDefault
      }
      deliveryDate
      deliveryTotal
      item {
        id
        farmId
        image
        extraImage {
          url
          desc
          name
          type
        }
        name
        price
        quantity
        unit
        weight
        hsnCode
      }
      notes
      orderAcceptance
      orderStatus
      cancelEligibility {
        cancellable
        disputable
        ineligibilityReason
        orderClassification
      }
      cancelReason
      cancelReasonOther
      cancelledAt
      disputeId
      disputeStatus
      disputedAt
      disputedBy
      refundStatus
      paymentFrozen
      orderClassification
      packageDimensions {
        boxCount
        height
        length
        measurementUnit
        unit
        weight
        width
      }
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
      packageDetails
      paymentId
      paymentMethod
      paymentFees
      trackerFee
      pickupAddress {
        addressLine1
        addressLine2
        city
        country
        latitude
        longitude
        phone
        pincode
        state
        addressLableName
        contactName
        email
        phoneNumber
        isDefault
      }
      pickupDate
      poType
      remarks
      rfqType
      seller {
        businessName
        email
        phone
      }
      sellerId
      sellerPo {
        date
        poId
        quoteId
        rfqId
      }
      shipmentDetails {
        carrierCode
        carrierId
        chargeEvent
        createdAt
        displayScheme
        insuranceCost {
          amount
          currency
        }
        isInternational
        isReturnLabel
        labelDownload {
          href
          pdf
          png
          zpl
        }
        labelFormat
        labelId
        labelLayout
        packages {
          packageCode
          packageId
          sequence
          trackingNumber
          weight {
            unit
            value
          }
        }
        trackingLink
        trackingNumber
      }
      subTotal
      taxTotal
      total
      transportedBy
      updatedAt
      nftLink
      ppd {
        address {
          addressLine1
          addressLine2
          city
          country
          latitude
          longitude
          pincode
          state
        }
        email
        phone
        registeredBusinessName
      }
      ppdId
      integrityTracker
      driverData {
        firstName
        lastName
        email
        phone
        dateofBirth
        experience
        licenseNumber
        license
        profilePhoto
        addressLine1
        addressLine2
        country
        state
        city
        vehicleType
        password
        id
        type
        status
        createdAt
        updatedAt
        ppdUser
        assignedVehicleNumber
        disableReason
        disableDescription
      }
      vehicleData {
        id
        vehicleType
        vehicleNumber
        assignedDriverId
        discontinueReason
        discontinueDescription
        ppdUser
      }
      nftDetails {
        nftHolder
        tokenId
        nftHash
        mintedAt
        holderId
      }
      childOrder {
        currency
        changeLog {
          message
          timestamp
          userId
        }
        deliveryDate
        deliveryTotal
        createdAt
        orderStatus
        paymentId
        paymentMethod
        pickupDate
        poType
        cancelledBy
        rfqType
        sellerId
      }
      farmData {
        farmNumber
        farmName
        location {
          latitude
          longitude
          zipCode
          state
          country
          city
          addressLine2
          addressLine1
        }
      }
      productData {
        productName
        attributes {
          brand
          cultivationType
          expiryDate
          manufacturerDate
          packing
          placeOfOrigin
          productType
          shelfLife
          sku
          storageTypeId
          variety
          hsnCode
          value
          customAttributes
        }
      }
      livestockData
      categoryName
      subcategoryName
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
      trackerList {
        trackerId
        name
        lastUpdatedAt
        humidity
        battery
        temperature
        packageName
      }
      serviceType
      masterTrackingNumber
      thirdPartyServiceType
      thirdPartyOrderType
      logisticsBy
      labelData
      isSampleOrder
      isFutureHarvest
      futureHarvestStatus
      futureHarvestDateRange {
        startDate
        endDate
      }
      quoteData
      fedexChildOrderMeta
      fedexTranxOrder
      isInternational
      transxOrders
      transxOrderDetails
      remainingBoxesToAssign
      quoteAcceptedDate
      estimatedPreparationTime
      productQuotePrice
      preferredLocation
      expectedDeliveryDate
      rfqRaisedDate
      expectedPrice
      productRating
      quotationDate
      quotationAcceptedDate
      furtherNegotiationPossible
    }
    success
    message
  }
}
`

export const LIST_RATING_QUESTIONS_BY_ROLE = gql`
  query ListRatingQuestionsByRole($input: ListRatingQuestionsByRoleInput!) {
    listRatingQuestionsByRole(input: $input) {
      success
      message
      items {
        id
        ratingTypeId
        ratingType
        fromRole
        toRole
        orderFlow
        question
        weight
        sequence
        isActive
        createdAt
        updatedAt
      }
      total
    }
  }
`;

export const LEGACY_GET_FEEDBACK_QUESTIONS = gql`
  query GetFeedbackQuestions($target: FeedbackQuestionTarget!) {
    getFeedbackQuestions(target: $target) {
      success
      message
      items {
        id
        question
        target
        isActive
        createdAt
        updatedAt
      }
    }
  }
`;

export const ADD_REVIEW = gql`
  mutation AddReview($input: AddReviewInput!) {
    addReview(input: $input) {
      success
      message
      reviewId
    }
  }
`;

export const GET_REVIEW = gql`
  query GetReview($input: GetReviewInput!) {
    getReview(input: $input) {
      success
      message
      data {
        id
        orderId
        productId
        productName
        reviewerId
        reviewerName
        reviewerBusinessName
        reviewerAddress
        revieweeId
        revieweeName
        target
        reviewType
        overallRating
        comment
        media {
          url
          name
          desc
          type
        }
        questionRatings {
          questionId
          rating
          question {
            id
            question
            target
            isActive
            createdAt
            updatedAt
          }
        }
        createdAt
        updatedAt
      }
    }
  }
`;

export const GET_CONNECTED_ORDERS = gql`
  query GetConnectedOrders($orderId: String!) {
    getConnectedOrders(orderId: $orderId) {
      success
      message
      data {
        order
        sellerOrders
        transxOrders
      }
    }
  }
`;


 export const REMOVE_PAYX_ACCOUNT_BY_INDEX=gql`
mutation RemovePayxAccountByIndex($input: removePayxAccountByIndexInput!) {
  removePayxAccountByIndex(input: $input) {
    success
    message
  }
}`

export const GET_TRADE_DOCUMENTS_LIST = gql`
  query GetTradeDocumentsList($input: GetTradeDocumentsListInput!) {
    getTradeDocumentsList(input: $input) {
      success
      message
      data {
        id
        orderId
        orderType
        logisticsDirection
        thirdPartyShipmentId
        trackingNumber
        documentType
        uploadPhase
        document {
          id
          url
          name
          type
        }
        notes
        uploadedBy
        uploadedByUserId
        uploadedByName
        isVisibleToDriver
        fedexPreDocId
        fedexPostDocId
        status
        createdAt
        updatedAt
      }
    }
  }
`;

export const UPLOAD_TRADE_DOCUMENT = gql`
  mutation UploadTradeDocument($input: UploadTradeDocumentInput!) {
    uploadTradeDocument(input: $input) {
      success
      message
    }
  }
`;

export const ATTACH_FEDEX_POST_DOCUMENT = gql`
  mutation AttachFedexPostDocument($input: AttachFedexPostDocumentInput!) {
    attachFedexPostDocument(input: $input) {
      success
      message
    }
  }
`;

export const ATTACH_FEDEX_PRE_DOCUMENT = gql`
  mutation AttachFedexPreDocument($input: AttachFedexPreDocumentInput!) {
    attachFedexPreDocument(input: $input) {
      success
      message
    }
  }
`;

export const FETCH_PAYMENT_DETAILS = gql`
  query FetchPaymentDetails($input: FetchPaymentDetailsInput) {
    fetchPaymentDetails(input: $input) {
      success
      message
      direct {
        isSenderManual
        isReceiverManual
        message
      }
      payx {
        isSenderPayxLinked
        isReceiverPayxLinked
        isSenderPrimaryAccount
        isReceiverPrimaryAccount
        message
      }
    }
  }
`;
