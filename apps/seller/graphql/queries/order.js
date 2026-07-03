import { gql } from '@apollo/client';

export const GET_ORDER_LIST_WITH_PAGINATION = gql`
  query GetOrderListBySellerId(
    $sellerId: String!
    $filter: OrderFilterInput
    $limit: Int
    $page: Int
    $orderNumber: String
  ) {
    getOrderListBySellerId(
      sellerId: $sellerId
      filter: $filter
      limit: $limit
      page: $page
      orderNumber: $orderNumber
    ) {
      data {
        id
        item {
          id
          farmId
          image
          name
          price
          quantity
          unit
          weight
        }
        buyer {
          id
          email
          fullName
          phone
          image
          name
        }
        buyerId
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
        orderStatus
        poType
        total
        createdAt
        updatedAt
        deliveryAddress {
          addressLine1
          addressLine2
          city
          state
          country
          pincode
        }
        pickupAddress {
          addressLine1
          addressLine2
          city
          state
          country
          pincode
        }
      }
      success
      message
      lastKey
    }
  }
`;

export const GET_ORDER_LIST = gql`
 query GetOrderListBySellerId($sellerId: String!, $filter: OrderFilterInput, $limit: Int, $orderNumber: String, $page: Int, $lastKey: String) {
  getOrderListBySellerId(sellerId: $sellerId, filter: $filter, limit: $limit, orderNumber: $orderNumber, page: $page, lastKey: $lastKey) {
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
      }
      trackerList {
        trackerId
        name
        lastUpdatedAt
        humidity
        battery
        temperature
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
      estimatedPreparationTime
      productQuotePrice
    }
    lastKey
    success
    message
  }
}
`;
export const GET_ORDER_DETAIL = gql`
 query GetOrderDetailsById($orderId: String!) {
  getOrderDetailsById(orderId: $orderId) {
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
        businessName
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
`;

export const GENERATE_RQ_CODE_SELLER = gql`
  mutation GenerateQRData($poId: String!) {
    generateQRData(poId: $poId) {
      data {
        id
        senderId
      }
      message
      success
    }
  }
`;
export const UPDATE_ORDER_STATUS = gql`
  mutation UpdateOrderStatus($poId: String!) {
    updateOrderStatus(poId: $poId) {
      message
      success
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
// api to get track order details
export const GET_TRACK_ORDER_DETAILS = gql`
  query getOrderTracking($orderId: String!) {
    getOrderTracking(orderId: $orderId) {
      data {
        estimatedDeliveryDate
        changeLog {
          userId
          message
          timestamp
          orderStatus
        }
        liveLocation {
          lat
          lan
          timeStamp
        }
        liveTemperature {
          temp
          timeStamp
        }
        alertCount
        maxTemp
        minTemp
        isPPD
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
        orderStatus
      }
      message
      success
    }
  }
`;
export const UPDATE_PRODUCT_HARVEST_STATUS=gql`
mutation UpdateProductHarvestStatus($productId: ID!, $futureHarvestStatus: String) {
  updateProductHarvestStatus(productId: $productId, futureHarvestStatus: $futureHarvestStatus) {
    success
    message
    data
  }
}
`;

export const GENERATE_LABEL = gql`
mutation GenerateLabel($poId: String!, $packageName: String) {
  generateLabel(poId: $poId, packageName: $packageName) {
    success
    message
    labelUrl
  }
}
`;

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
