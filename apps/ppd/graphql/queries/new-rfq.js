import { gql } from '@apollo/client';
export const GET_CURRENT_ORDER_STATUS_BY_ORDER_ID=gql`
query GetCurrentOrderStatus($orderId: String) {
  getCurrentOrderStatus(orderId: $orderId) {
    data {
      orderStatus
      timeline
      TotalInboundUnits
      TransxReadyForPickUp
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
export const CONFIRM_PICKUP_DATE=gql`
mutation UpdatePickupDate($poId: String!, $pickupDate: String!) {
  updatePickupDate(poId: $poId, pickupDate: $pickupDate) {
    success
    message
    errors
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
export const GET_ORDER_LIST = gql`
query GetOrderHistory($search: String, $filter: OrderFilter, $sort: SortingKey, $skip: Int, $limit: Int) {
  getOrderHistory(search: $search, filter: $filter, sort: $sort, skip: $skip, limit: $limit) {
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
          phone
          pincode
          state
          assignedDriverId
          assignedDriverName
          assignedDriverPhone
          assignedVehicleId
          assignedVehicleNumber
          assignedVehicleType
        }
        email
        firstName
        lastName
        fullName
        phone
        id
        name
      }
      buyerImage
      buyerBusinessName
      buyerId
      cancelledBy
      changeLog {
        message
        timestamp
        userId
        orderStatus
      }
      createdAt
      currency
      currentLocationStatus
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
        HSNCode
      }
      isReviewAdded
      notes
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
      paymentId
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
        assignedDriverId
        assignedDriverName
        assignedDriverPhone
        assignedVehicleId
        assignedVehicleNumber
        assignedVehicleType
      }
      pickupDate
      poType
      ppd {
        email
        phone
        registeredBusinessName
        businessName
        images {
          url
          desc
          name
          type
          id
        }
      }
      ppdId
      ppdPo {
        date
        poId
        quoteId
        rfqId
      }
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
      subTotal
      taxTotal
      total
      transportedBy
      updatedAt
      nftDetails {
        nftHolder
        tokenId
        nftHash
        mintedAt
        holderId
      }
      shipmentDetails {
        carrierCode
        carrierId
        paymentId
        shipmentId
        trackingNumber
        trackingLink
        chargeEvent
        displayScheme
        insuranceCost {
          amount
          currency
        }
        shipmentCost {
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
        paymentStatus
      }
      ppdAttachments {
        url
        desc
        name
        type
        id
      }
      childOrderData {
        id
        assignedDriverId
        assignedVehicleId
        buyerId
        cancelledBy
        createdAt
        currency
        currentLocationStatus
        deliveryDate
        deliveryTotal
        notes
        orderAcceptance
        orderStatus
        paymentId
        pickupDate
        poType
        ppdId
        remarks
        rfqType
        sellerId
        subTotal
        taxTotal
        total
        transportedBy
        updatedAt
      }
      integrityTracker
      sellerNotes
      ppdNotes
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
      categoryName
      subcategoryName
      subDeliveryOrders {
        id
        orderStatus
        deliveryAddress {
          usda
          addressLine1
          addressLine2
          city
          state
          country
          zipCode
          longitude
          latitude
          phone
        }
        serviceType
        masterTrackingNumber
        thirdPartyServiceType
        thirdPartyOrderType
        logisticsBy
        labelData
      }
      productName
      serviceType
      masterTrackingNumber
      thirdPartyServiceType
      thirdPartyOrderType
      logisticsBy
      labelData
      paymentFees
      additionalRequiredProduct {
        productId
        name
        HSNCode
        image
        price
        unit
        quantity
        provider
        mandatory
        sellerPoId
        seller
        orderStatus
        serviceType
        masterTrackingNumber
        thirdPartyServiceType
        thirdPartyOrderType
        logisticsBy
        labelData
        connectedOrder
        rfqId
      }
      sellerOrderDetails
      transxOrderDetails
      packageDetails
      remainingBoxes
      remainingBoxesToAssign
      transxOrders {
        transxId
        driverId
        transx {
          businessName
          phone
          email
        }
        transxPo {
          ppdPOId
          bstPOId
          isBST
          connectedPPDPOId
          transxOrderId
          rfqId
          quoteId
        }
        transXOrderType
        transxOrderId
        transportedBy
      }
      deliveredAt
      title
      transxRfqIds
      sellerPoIds
      estimatedDeliveryTime
      productQuotePrice
      totalEstimatedValue
      acceptedBidDate
      buyerImage
      buyerRating
      rfqRaisedDate
      expectedPrice
      expectedDeliveryDate
      preferredLocation
      trackerRequired
      trackerCost
      trackerOn
      trackerList
      orderId
      date
      totalAmount
      code
      unreadNotificationCount
      hasUnreadOrderNotifications
    }
    hasUnreadOrderNotifications
    success
    message
    pagination {
      total
      limit
      skip
      pages
      lastEvaluatedKey
      totalCount
      hasMore
    }
  }
}
`;
export const GET_ORDER_DETAIL = gql`
query ViewOrderHistory($viewOrderHistoryId: String!) {
  viewOrderHistory(id: $viewOrderHistoryId) {
    data {
      id
      isReviewAdded
      assignedDriverId
      assignedVehicleId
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
          country
          zipCode
          addressLine2
          state
          city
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
      buyer {
        address {
          addressLine1
          addressLine2
          city
          country
          latitude
          longitude
          phone
          pincode
          state
          assignedDriverId
          assignedDriverName
          assignedDriverPhone
          assignedVehicleId
          assignedVehicleNumber
          assignedVehicleType
        }
        email
        firstName
        lastName
        fullName
        phone
        id
        name
      }
      buyerId
      cancelledBy
      changeLog {
        message
        timestamp
        userId
        orderStatus
      }
      createdAt
      connectedPpdServices {
        id
        serviceId
        attachedAt
        snapshot {
          serviceId
          title
          slug
          shortDescription
          detailedDescription
          snapshotCreatedAt
          serviceMedia
          complianceDocuments
          useCases
        }
      }
      currency
      currentLocationStatus
      deliveryAddress {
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
        assignedDriverId
        assignedDriverName
        assignedDriverPhone
        assignedVehicleId
        assignedVehicleNumber
        assignedVehicleType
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
        HSNCode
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
      paymentId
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
        assignedDriverId
        assignedDriverName
        assignedDriverPhone
        assignedVehicleId
        assignedVehicleNumber
        assignedVehicleType
      }
      pickupDate
      poType
      ppd {
        email
        phone
        registeredBusinessName
        businessName
        images {
          url
          desc
          name
          type
          id
        }
      }
      ppdId
      ppdPo {
        date
        poId
        quoteId
        rfqId
      }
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
      subTotal
      taxTotal
      total
      transportedBy
      updatedAt
      nftDetails {
        nftHolder
        tokenId
        nftHash
        mintedAt
        holderId
      }
      shipmentDetails {
        carrierCode
        carrierId
        paymentId
        shipmentId
        trackingNumber
        trackingLink
        chargeEvent
        displayScheme
        insuranceCost {
          amount
          currency
        }
        shipmentCost {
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
        paymentStatus
      }
      ppdAttachments {
        url
        desc
        name
        type
        id
      }
      childOrderData {
        id
        assignedDriverId
        assignedVehicleId
        buyerId
        cancelledBy
        createdAt
        currency
        currentLocationStatus
        deliveryDate
        deliveryTotal
        notes
        orderAcceptance
        orderStatus
        paymentId
        pickupDate
        poType
        ppdId
        remarks
        rfqType
        sellerId
        subTotal
        taxTotal
        total
        transportedBy
        updatedAt
        buyer {
          address {
            addressLine1
            addressLine2
            city
            country
            latitude
            longitude
            phone
            pincode
            state
            assignedDriverId
            assignedDriverName
            assignedDriverPhone
            assignedVehicleId
            assignedVehicleNumber
            assignedVehicleType
          }
          email
          firstName
          lastName
          fullName
          phone
          id
          name
        }
        changeLog {
          message
          timestamp
          userId
          orderStatus
        }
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
          HSNCode
          
        }
        nftDetails {
          nftHolder
        }
        sellerPo {
          date
          poId
          quoteId
          rfqId
        }
        seller {
          address {
            addressLine1
            addressLine2
            city
            country
            latitude
            longitude
            phone
            pincode
            state
            assignedDriverId
            assignedDriverName
            assignedDriverPhone
            assignedVehicleId
            assignedVehicleNumber
            assignedVehicleType
          }
          businessName
          email
          phone
        }
        deliveryAddress {
          addressLine1
          addressLine2
          city
          country
          latitude
          longitude
          phone
          pincode
          state
          assignedDriverId
          assignedDriverName
          assignedDriverPhone
          assignedVehicleId
          assignedVehicleNumber
          assignedVehicleType
        }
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
          assignedDriverId
          assignedDriverName
          assignedDriverPhone
          assignedVehicleId
          assignedVehicleNumber
          assignedVehicleType
        }
        ppdPo {
          date
          poId
          quoteId
          rfqId
        }
        ppd {
          address {
            addressLine1
            addressLine2
            city
            country
            latitude
            longitude
            phone
            pincode
            state
            assignedDriverId
            assignedDriverName
            assignedDriverPhone
            assignedVehicleId
            assignedVehicleNumber
            assignedVehicleType
          }
          email
          phone
          registeredBusinessName
          businessName
          images {
            url
            desc
            name
            type
            id
          }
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
      }
      integrityTracker
      sellerNotes
      ppdNotes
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
      categoryName
      subcategoryName
      subDeliveryOrders {
        id
        orderStatus
        deliveryAddress {
          usda
          addressLine1
          addressLine2
          city
          state
          country
          zipCode
          longitude
          latitude
          phone
        }
        serviceType
        masterTrackingNumber
        thirdPartyServiceType
        thirdPartyOrderType
        logisticsBy
        labelData
      }
      productName
      serviceType
      masterTrackingNumber
      thirdPartyServiceType
      thirdPartyOrderType
      logisticsBy
      labelData
      paymentFees
      additionalRequiredProduct {
        productId
        name
        HSNCode
        image
        price
        unit
        quantity
        provider
        mandatory
        sellerPoId
        seller
        orderStatus
        serviceType
        masterTrackingNumber
        thirdPartyServiceType
        thirdPartyOrderType
        logisticsBy
        labelData
        connectedOrder
        rfqId
      }
      sellerOrderDetails
      transxOrderDetails
      fedexChildOrderMeta
      fedexTranxOrder
      isInternational
      packageDetails
      remainingBoxes
      remainingBoxesToAssign
      transxOrders {
        transxId
        driverId
        transx {
          businessName
          phone
          email
        }
        transxPo {
          ppdPOId
          bstPOId
          isBST
          connectedPPDPOId
          transxOrderId
          rfqId
          quoteId
        }

        transXOrderType
        transxOrderId
        transportedBy
      }
      deliveredAt
      title
      transxRfqIds
      sellerPoIds
      estimatedDeliveryTime
      productQuotePrice
      totalEstimatedValue
      acceptedBidDate
      buyerImage
      buyerRating
      rfqRaisedDate
      expectedPrice
      expectedDeliveryDate
      preferredLocation
      trackerRequired
      trackerCost
      trackerList
      orderId
      date
      totalAmount
      code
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
    success
    message
  }
}
 `
export const GENERATE_LABEL=gql`
mutation GenerateLabel($poId: String!, $packageName: String) {
  generateLabel(poId: $poId, packageName: $packageName) {
    success
    message
    labelUrl
  }
}
`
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
`
 export const GENERATE_QR_PPD=gql`
 mutation GenerateQRDataPPD($poId: String!) {
  generateQRDataPPD(poId: $poId) {
    data {
      id
      senderId
    }
    success
    message
  }
}
 `
 export const CONFIRM_DELIVERY_QR_SCAN=gql`
 mutation VerifyQRPPD($senderId: String!, $transxOrderId: String!, $poId: String) {
  verifyQRPPD(senderId: $senderId, transxOrderId: $transxOrderId, poId: $poId) {
    success
    message
    errors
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
 export const GET_PLATFORM_FEE=gql`
 query GetPlatFormFee {
  getPlatFormFee {
    success
    message
    data {
      feeType
      feeValue
    }
  }
}`
export const CHECK_ORDER_STATUS=gql`
query OrderStatusCheck($orderId: String!, $orderStatus: OrderStatus!) {
  orderStatusCheck(orderId: $orderId, orderStatus: $orderStatus) {
    data {
      orderStatus
      isVerified
    }
    success
    message
  }
}`
 export const UPDATE_ORDER_STATUS=gql`
 mutation UpdateOrderStatus($poId: String!) {
  updateOrderStatus(poId: $poId) {
    success
    message
    errors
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
}`
export const UPDATE_PPD_PROCESSING=gql`
mutation UpdateOrderStatusProcessing($poId: String!) {
  updateOrderStatusProcessing(poId: $poId) {
    success
    message
    errors
    data
    totalCount
  }
}
`

export const GET_MATCHING_BOXES_FOR_TRANSX_RFQ = gql`
  query GetMatchingBoxesForTransxRFQ($orderId: String!, $rfqId: String!) {
    getMatchingBoxesForTransxRFQ(orderId: $orderId, rfqId: $rfqId) {
      success
      message
      boxes {
        packageName
        boxCount
        transxId
      }
      totalMatchingBoxes
      remainingBoxesToAssign
      boxesToAssign
      requiredPackages {
        packageName
        packageType
        boxCount
        transxId
        isAssignBox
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
  }
`;

export const ASSIGN_BOXES_TO_TRANSX_RFQ = gql`
  mutation AssignBoxesToTransxRFQ($input: AssignBoxesToTransxInput!) {
    assignBoxesToTransxRFQ(input: $input) {
      success
      message
      assignedCount
      remainingBoxesToAssign
    }
  }
`;

export const UNLINK_PAYX=gql`
mutation UnlinkPayxAccount($input: unlinkPayxAccount!) {
  unlinkPayxAccount(input: $input) {
    data
    errors
    message
    success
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
export const REMOVE_PAYX_ACCOUNT_BY_INDEX=gql`
mutation RemovePayxAccountByIndex($input: removePayxAccountByIndexInput!) {
  removePayxAccountByIndex(input: $input) {
    success
    message
  }
}`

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

export const GET_TRADE_DOCUMENTS_LIST = gql`
  query GetTradeDocumentsList($input: GetTradeDocumentsListInput!) {
    getTradeDocumentsList(input: $input) {
      success
      message
      data {
        id
        orderId
        orderType
        documentType
        uploadPhase
        trackingNumber
        document {
          id
          url
          name
          type
        }
        uploadedBy
        uploadedByUserId
        status
        createdAt
        updatedAt
      }
    }
  }
`;

export const GET_TRADE_DOCUMENTS = gql`
  query GetTradeDocuments($input: GetTradeDocumentsInput!) {
    getTradeDocuments(input: $input) {
      success
      message
      total
      summary {
        total
        fedexTotal
        coreTotal
        hasMissingTracking
      }
      items {
        id
        orderId
        orderType
        logisticsDirection
        documentType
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
        uploadedByBusinessName
        isVisibleToDriver
        thirdPartyShipmentId
        trackingNumber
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
export const GET_BLOCKCHAIN_LOGS = gql`
  query GetBlockchainLogs($orderId: String!) {
    getBlockchainLogs(orderId: $orderId) {
      success
      message
      data {
        _id
        orderId
        orderStatus
        previousStatus
        changedBy
        txHash
        blockNumber
        createdAt
      }
      totalCount
      page
      limit
      hasMore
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
