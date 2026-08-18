import { gql } from '@apollo/client';
export const THIRD_PARTY_ORDER_DETAIL=gql`
query GetOrder($getOrderId: String!) {
  getOrder(id: $getOrderId) {
    message
    success
    data {
      deliveryAddress {
        pickupDate
        addressLine1
        addressLine2
        city
        country
        latitude
        longitude
        postalCode
        state
        phone
        pincode
        assignedDriverId
        assignedDriverName
        assignedVehicleNumber
        assignedVehicleType
        assignedVehicleId
        assignedHubId
        assignedSubHubId
        assignedHubName
        assignedSubHubName
      }
      total
      title
      trackerFee
      thirdPartyServiceType
      thirdPartyOrderType
      subTotal
      serviceType
      remainingBoxes
      fedexChildOrderMeta
      fedexTranxOrder
      pickupDate
      pickupConfirmationCode
      pickupAddress {
        pickupDate
        addressLine1
        addressLine2
        city
        country
        latitude
        longitude
        postalCode
        state
        phone
        pincode
        assignedDriverId
        assignedDriverName
        assignedVehicleNumber
        assignedVehicleType
        assignedVehicleId
        assignedHubId
        assignedSubHubId
        assignedHubName
        assignedSubHubName
      }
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
      }
      createdAt
      currency
      currentLocationStatus
      packageDetails
      packageDimensions {
        boxCount
        height
        length
        weight
        width
        measurementUnit
        unit
        dimensionUnit
        allocatedBoxCount
        remainingBoxCount
        packageType
      }
      ppdId
      ppdPo {
        rfqId
        quoteId
        date
        poId
        transxOrderId
      }
      buyer {
        fullName
        email
        phone
      }
      seller {
        businessName
        email
        phone
      }
      item {
        quantity
      }
      id
      integrityTracker
      livestockData
      fedexReadyTime
      fedexPickupDate
      fedexCloseTime
      expectedDeliveryDate
      easyPostShipmentStatus
      easyPostShipment
      easyPostClaimStatus
      easyPostClaim
      bstPOId
      orderStatus
      mainOrderId
      isInternational
    }
  }
}

`
export const CHECK_PICKUP_AVAILABILITY = gql`
query CheckPickupAvailability($input: CheckPickupAvailabilityInput!) {
  checkPickupAvailability(input: $input) {
    success
    message
    data {
      available
      requestedDateAvailable
      alerts
      suggestedTimes {
        readyTime
        closeTime
        pickupDate
        cutOffTime
        isRequestedDate
      }
    }
  }
}
`
export const GET_RATES=gql`
query GetRates($input: GetRatesInput!) {
  getRates(input: $input) {
    success
    message
    data {
      orderId
      sellerPoId
      index
      serviceType
      fedexRates
      pickupAddress {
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
      }
      upsRate {
        date
        serviceType
        price
        fuelSurcharge
        fuelSurchargePercentage
      }
      dhlRate {
        date
        serviceType
        price
        fuelSurcharge
        fuelSurchargePercentage
      }
      packageDimensions {
        boxCount
        height
        length
        weight
        width
        measurementUnit
        unit
        dimensionUnit
        allocatedBoxCount
        remainingBoxCount
      }
    }
  }
}
`
export const CREATE_PICKUP_DATE=gql`
mutation CreatePickup($input: CreatePickupInput!) {
  createPickup(input: $input) {
    success
    message
    data {
      pickupConfirmationCode
      location
      pickupDate
      readyTime
      closeTime
      childPoId
    }
  }
}
`
export const CONFIRM_BOOKING=gql`
mutation ConfirmBooking($input: ConfirmBookingInput!) {
  confirmBooking(input: $input) {
    data {
      id
      active
      address {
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
      bank {
        bankName
        accountNumber
        routingNumber
        accountName
        id
        accountDetails
        accountHolderName
        country
        ifscCode
        accountType
        branchName
        swiftCode
        ibanNumber
        createdAt
        updatedAt
      }
      image
      images {
        certificates {
          url
          name
          type
        }
        gallery {
          url
          name
          type
        }
        awards {
          url
          name
          type
        }
      }
      age
      createdAt
      gender
      documents
      email
      fullName
      verified
      website
      updatedAt
      taxId
      rating
      profile
      phone
      registrationInformation {
        businessName
        street
        city
        state
        country
        zipcode
      }
      additionalBusinessInformation {
        businessPhone
        phone
        aboutCompany
        businessEmailId
        companyWebsite
      }
      wtxApprovedSeller
    }
    success
    message
  }
}
`
export const GET_THIRD_PARTY_TRACKING=gql`
query GetShipmentTracking($input: GetShipmentTracking!) {
  getShipmentTracking(input: $input) {
    orderData {
      id
      createdAt
      title
      notes
      currency
      total
      assignedDriverId
      assignedDriverName
      assignedDriverContactNumber
      assignedVehicleId
      assignedVehicleNumber
      assignedVehicleNo
      assignedVehicleType
      transxImage
      averageRating
      attachments {
        url
        name
        desc
        type
      }
      subTotal
      taxTotal
      deliveryTotal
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
      }
      changeLog {
        userId
        message
        timestamp
        orderStatus
      }
      rfqType
      item {
        id
        name
        HSNCode
        image
        extraImage {
          url
          name
          desc
          type
        }
        price
        unit
        quantity
        categoryName
        subCategoryName
      }
      buyer {
        fullName
        email
        phone
        address {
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
      }
      seller {
        businessName
        email
        phone
      }
      transx {
        businessName
        email
        phone
      }
      ppd {
        businessName
        email
        phone
      }
      transportedBy
      orderStatus
      pickupAddress {
        pickupDate
        addressLine1
        addressLine2
        city
        country
        latitude
        longitude
        postalCode
        state
        phone
        pincode
        assignedDriverId
        assignedDriverName
        assignedVehicleNumber
        assignedVehicleType
        assignedVehicleId
        assignedHubId
        assignedSubHubId
        assignedHubName
        assignedSubHubName
      }
      deliveryAddress {
        pickupDate
        addressLine1
        addressLine2
        city
        country
        latitude
        longitude
        postalCode
        state
        phone
        pincode
        assignedDriverId
        assignedDriverName
        assignedVehicleNumber
        assignedVehicleType
        assignedVehicleId
        assignedHubId
        assignedSubHubId
        assignedHubName
        assignedSubHubName
      }
      sellerPo {
        rfqId
        quoteId
        date
        poId
        transxOrderId
      }
      ppdPo {
        rfqId
        quoteId
        date
        poId
        transxOrderId
      }
      transxPo {
        rfqId
        quoteId
        date
        poId
        transxOrderId
      }
      currentLocationStatus
      nftCardId
      nftDetails {
        nftHolder
        tokenId
        nftHash
        holderId
      }
      packageDimensions {
        boxCount
        height
        length
        weight
        width
        measurementUnit
        unit
        dimensionUnit
        allocatedBoxCount
        remainingBoxCount
      }
      integrityTracker
      pickupDate
      pickupConfirmationCode
      pickupLocation
      fedexPickupDate
      fedexReadyTime
      fedexCloseTime
      shipmentDetails {
        trackingNumber
        trackingLink
        insuranceCost {
          amount
          currency
        }
        shipmentCost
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
      }
      isReviewAdded
      isPPDReviewAdded
      isTransxReviewAdded
      reviewAt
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
      }
      additionalRequiredProduct {
        productId
        name
        HSNCode
        image
        price
        unit
        quantity
        sellerPoId
        seller
        orderStatus
        isSellerOrderRequired
        serviceType
        masterTrackingNumber
        thirdPartyServiceType
        thirdPartyOrderType
        logisticsBy
        labelData
        provider
        mandatory
        title
        createdAt
        rfqId
        connectedAt
        isPending
        hubName
        connectedOrder
      }
      sellerPoIds
      transxOrderId
      transXOrderType
      transxNotes
      subOrders {
        id
        transxId
        poType
        transxOrderId
        transXOrderType
        hubName
        modeOfTransport
        createdAt
        orderStatus
        total
        serviceType
        masterTrackingNumber
        thirdPartyServiceType
        thirdPartyOrderType
        logisticsBy
        labelData
      }
      subDeliveryOrders {
        id
        orderStatus
        serviceType
        masterTrackingNumber
        thirdPartyServiceType
        thirdPartyOrderType
        logisticsBy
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
      }
      bstPOId
      isBST
      isBuyerToBuyerDelivery
      serviceType
      masterTrackingNumber
      thirdPartyServiceType
      thirdPartyOrderType
      logisticsBy
      labelData
      paymentFees
      trackerFee
      isSampleOrder
      isFutureHarvest
      futureHarvestStatus
      futureHarvestDateRange {
        startDate
        endDate
      }
      buyerId
      ppdId
      sellerId
      transxId
      quoteData
      easyPostShipment
      easyPostShipmentStatus
      easyPostClaim
      easyPostClaimStatus
      remainingBoxes
      packageDetails
      transxOrders
      transxOrderDetails
      sellerOrderDetails
      materialsDeliveryAddress
      expectedDeliveryDate
    }
    fedexTrackingData
  }
}
`
export const CANCEL_PICKUP=gql`
mutation CancelPickup($input: CancelPickupInput!) {
  cancelPickup(input: $input) {
    success
    message
    cancellationFee
  }
}
`
export const RESCHEDULE_PICKUP=gql`
mutation ReschedulePickup($input: ReschedulePickupInput!) {
  reschedulePickup(input: $input) {
    success
    message
    data {
      newPickupConfirmationCode
      newPickupDate
      newReadyTime
      newCloseTime
      cancellationFee
    }
  }
}
`
export const CANCEL_ORDER=gql`
mutation CancelOrder($orderId: String!) {
  cancelOrder(orderId: $orderId) {
    success
    message
    isBankAdded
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
export const GET_PROOF_DELIVERY=gql`
query GetProofOfDelivery($input: GetProofOfDeliveryInput!) {
  getProofOfDelivery(input: $input) {
    success
    message
    data {
      trackingNumber
      deliveryDate
      deliveryTime
      signedBy
      signatureImage
      deliveryLocation
      deliveryAddress
      deliveryStatus
      recipientName
      proofOfDeliveryLetter
      packageImage
      scanEvents
      rawTrackingData
    }
  }
}
`
export const CREATE_THIRD_PARTY_PAYMENT=gql`
mutation CreatePayment($input: TransferInputs!) {
  createPayment(input: $input) {
    success
    message
    paymentId
  }
}
`
export const UPDATE_ORDER_ADDRESS=gql`
mutation UpdateOrderAddresses($input: UpdateOrderAddressesInput!) {
  updateOrderAddresses(input: $input) {
    success
    message
    isBankAdded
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
export const ATTACH_FEDEX_PRE_DOCUMENT = gql`
  mutation AttachFedexPreDocument($input: AttachFedexPreDocumentInput!) {
    attachFedexPreDocument(input: $input) {
      success
      message
    }
  }
`
export const PREPARE_SHIPMENT_BOOKING = gql`
  mutation PrepareShipmentBooking($input: ConfirmBookingInput!) {
    prepareShipmentBooking(input: $input) {
      success
      message
      data {
        orderId
        shipmentTotal
        pickupConfirmationCode
      }
    }
  }
`
