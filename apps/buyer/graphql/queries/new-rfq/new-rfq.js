import { gql } from '@apollo/client';
export const GET_ALL_RFQS_LIST = gql`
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
          canBeConnected
          updatedAt
          expiryDate
          expectedDeliveryDate
          preferredLocation
          preferredLocationDetails {
            city
            state
            country
          }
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
          totalNewQuote
          totalView
          futureHarvestStatus
          isFutureHarvest
          openRFQ
          ppdPoId
          poId
          attachments {
            id
            name
            type
            url
          }
          address {
            createdAt
            addressLine1
            addressLine2
            city
            state
            country
            zipCode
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
          preferredLocationDetails {
            city
            state
            country
          }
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
          totalNewQuote
          totalView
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
          canBeConnected
          buyerId
          expectedDeliveryDate
          preferredLocation
          preferredLocationDetails {
            city
            state
            country
          }
          exceptedAmount
          transportedBy
          estimateTime
          productName
          packageCount
          species
          headcount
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
          totalNewQuote
          totalView
          deleted
          selectedQuoteId
          isBuyerToBuyerDelivery
          isOrderDeliveredToBuyer
          ppdPoId
          poId
          title
          bstPOId
          openRFQ
          transxBusinessInfo {
            businessName
            fullName
            phone
          }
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
`;
export const GET_RFQ_QUOTE_DETAIL = gql`
  query GetRFQDetails($input: GetRFQDetailsInput!) {
    getRFQDetails(input: $input) {
      message
      success
      data {
        companyLogo
        HSNCode
        additionalNotes
        farmName
        detailRequirements
        isSelectedForPayment
        # PayX Pay-button state machine (usePayxPaymentState). All three accepts
        # write status: 'Accepted' onto the RFQ record, so this is the one
        # accepted-signal that works identically across flows — unlike
        # quoteStatus, which is nested on Seller and absent on GoX.
        status
        # Order id for this flow. NOT interchangeable across flows: Seller uses
        # sellerPoId, PPD uses ppdPoId, GoX uses poId.
        sellerPoId
        # Part of the guide's call-1 contract. Quote selection is already gated on
        # isSelectedForPayment above, so this is not in the state derivation.
        selectedQuoteId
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
        livestockData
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
          productImage
          productRating
          productExtraImage {
            url
            name
            desc
            type
          }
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
          averageRating
          sellerVerified
          sellerImage {
            image
          }
          category {
            name
          }
          subCategory {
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
            phone
            addressLableName
            contactName
            email
            phoneNumber
            isDefault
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
    }
  }
`;
export const GET_ALL_OPEN_QUOTE = gql`
  query Items($input: GetQuotesRFQInput!) {
    getQuotesRFQ(input: $input) {
      items {
        companyLogo
        transportQuote
        id
        sellerName
        sellerId
        sellerImage {
          image
        }
        ppdName
        ppdId
        ppdImage {
          image
        }
        productId
        productName
        productImage
        productRating
        overallPrice
        productQuotePrice
        totalEstimatedValue
        createdAt
        sellerVerified
        hsnCode
        estimateTime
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
        pickUpAddress {
          addressLine1
          addressLine2
          city
          state
          country
          zipCode
        }
        newQuote
        quoteUpdated
        quoteStatus
        transxName
        transxId
        transxImage {
          image
        }
        averageRating
        productRating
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
        categoryName
        subCategoryName
        farmName
        unitPrice
        estimatedTime
        furtherNegotiationPossible
        isBST
        serviceId
        estimateTransportTime
        additionalNotes
        attachments {
          id
          name
          type
          url
        }
        openRFQId
        buyerId
        expectedPickupDate
        expectedDeliveryDate
      }
      lastKey
      message
      rfqDetails
      success
      totalCount
    }
  }
`;
export const GET_BUYER_LIVESTOCK_ORDERS = gql`
  query GetBuyerLivestockOrders {
    getBuyerLivestockOrders(
      input: { limit: null, lastEvaluatedKey: null }
    ) {
      success
      message
      items {
        id
        title
        item {
          quantity
          weight
          categoryName
          subcategoryName
        }
        sellerPo {
          poId
        }
      }
      pagination {
        lastEvaluatedKey
        totalCount
        hasMore
      }
    }
  }
`;
export const GER_ADDRESS = gql`
  query GetMyAddresses {
    getMyAddresses {
      success
      message
      items {
        id
        userId
        createdAt
        updatedAt
        addressLine1
        addressLine2
        city
        state
        country
        zipCode
        longitude
        latitude
        addressLableName
        contactName
        email
        phoneNumber
        contactPhone
        isDefault
      }
    }
  }
`;
export const GET_MY_ADDRESSES = gql`
  query GetMyAddresses {
    getMyAddresses {
      success
      message
      items {
        id
        userId
        createdAt
        updatedAt
        addressLine1
        addressLine2
        city
        state
        country
        zipCode
        longitude
        latitude
        addressLableName
        contactName
        email
        phoneNumber
        contactPhone
        isDefault
      }
    }
  }
`;
export const SAVE_ADDRESS = gql`
  mutation AddMyAddress($input: UserAddressInput!) {
    addMyAddress(input: $input) {
      success
      message
    }
  }
`;
export const UPDATE_MY_ADDRESS = gql`
  mutation UpdateAddress($input: UpdateAddressInput!) {
    updateAddress(input: $input) {
      success
      message
    }
  }
`;
export const DELETE_ADDRESS = gql`
  mutation DeleteAddress($addressId: String!) {
    deleteAddress(addressId: $addressId) {
      success
      message
    }
  }
`;
export const SELECT_PAYMENT_CLICK = gql`
  mutation SelectQuoteForPayment($input: SelectQuoteForPaymentInput!) {
    selectQuoteForPayment(input: $input) {
      success
      message
    }
  }
`;
export const UNSELECT_PAYMENT_CLICK = gql`
  mutation UnSelectQuoteForPayment($input: SelectQuoteForPaymentInput!) {
    unSelectQuoteForPayment(input: $input) {
      success
      message
    }
  }
`;
export const GET_CURRENT_ORDER_STATUS = gql`
  query GetCurrentOrderStatus($rfqId: String, $rfqType: RfqType) {
    getCurrentOrderStatus(rfqId: $rfqId, rfqType: $rfqType) {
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
`;
export const GET_CURRENT_ORDER_STATUS_BY_ORDER_ID = gql`
  query GetCurrentOrderStatus($orderId: String) {
    getCurrentOrderStatus(orderId: $orderId) {
      data {
        orderStatus
        timeline
      TransxReadyForPickUp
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
`;
export const GET_TRANSX_ORDER_STATUS = gql`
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
`;
export const GET_ACTIVE_ORDERS = gql`
  query SearchOrders($input: OrdersListInput!) {
    searchOrders(input: $input) {
      success
      message
      items {
        createdAt
        id
        fedexChildOrderMeta
        item {
          categoryName
          id
          farmId
          image
          name
          price
          quantity
          unit
          weight
          subcategoryName
        }
        orderStatus
        poType
        ppd {
          businessName
          email
          phone
        }
        productName
        ppdId
        sellerId
        sellerPo {
          rfqId
          quoteId
          date
          poId
          transxOrderId
        }
        serviceType
        total
        thirdPartyServiceType
        thirdPartyOrderType
        transXOrderType
        transportedBy
        transxId
        transxPo {
          rfqId
          quoteId
          date
          poId
          transxOrderId
        }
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
          addressLableName
          contactName
          email
          phoneNumber
          isDefault
        }
        transx {
          businessName
          email
          phone
        }
        seller {
          businessName
          email
          phone
        }
      }
      pagination {
        lastEvaluatedKey
        totalCount
        hasMore
      }
    }
  }
`;
export const GET_ACTIVE_ORDER_DETAILS = gql`
  query GetOrder($getOrderId: String!) {
    getOrder(id: $getOrderId) {
      success
      message
      data {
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
        livestockData
     
        livestockTransportDetails {
          animalType
          breed
          headcount
          avgWeightPerAnimal
          transportType
        }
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
        fedexTranxOrder
        packageDetails
        transxOrders
        transxOrderDetails
        sellerOrderDetails
        materialsDeliveryAddress
        expectedDeliveryDate
        mainOrderId
      }
    }
  }
`;
export const RAISE_OPEN_RFQ_PPD = gql`
  mutation RaiseRFQPPD($input: CreatePPDRFQInput!) {
    raiseRFQPPD(input: $input) {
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
`;
export const CREATE_GOX_RFQ = gql`
  mutation CreateTransxRFQ($input: CreateTransxRFQInput!) {
    createTransxRFQ(input: $input) {
      success
      message
      rfqId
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
`;
export const GET_TRANSX_RFQ_DETAIL = gql`
  query GetTransxRFQDetails($input: GetPPDRFQDetailsInput!) {
    getTransxRFQDetails(input: $input) {
      data {
        id
        buyerId
        buyerName
        createdFor
        deleted
        title
        productName
        expiryDate
        estimateTime
        integrityTracker
        ppdPoId
        # PayX Pay-button state machine. poId is THIS RFQ's GoX order; the
        # ppdPoId above is the upstream PPD order the RFQ was raised against and
        # must not be used as an order-exists signal here.
        status
        poId
        selectedQuoteId
        totalView
        exceptedAmount
        expectedDeliveryDate
        deliveryData {
          PackageDimensions {
            allocatedBoxCount
            remainingBoxCount
          }
        }
        transportedBy
        shipmentType
        inTransitTradePermission
        headcount
        avgWeightPerAnimal
        species
        breed
        shipmentDetails
        livestockTransportDetails {
          animalType
          species
          breed
          headcount
          avgWeightPerAnimal
          transportType
        }
        createdAt
        updatedAt
        overallPrice
        additionalNotes
        attachments {
          url
          name
          desc
          type
        }
        expectedPrice
        isBST
        deliveryAddress {
          addressLine1
          addressLine2
          streetLines
          city
          state
          stateOrProvinceCode
          country
          countryCode
          zipCode
          postalCode
          residential
          longitude
          latitude
          phone
          contactName
          contactPhone
          addressLableName
          email
          phoneNumber
          isDefault
        }
        bstPOId
        pickupAddress {
          addressLine1
          addressLine2
          streetLines
          city
          state
          stateOrProvinceCode
          country
          countryCode
          zipCode
          postalCode
          residential
          longitude
          latitude
          phone
          contactName
          contactPhone
          addressLableName
          email
          phoneNumber
          isDefault
        }
        PackageDimesions {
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
        ppdPOId
        quote {
          id
          estimateTime
          overallPrice
          productQuotePrice
          additionalNotes
          changeRequest {
            message
            read
          }
          ppdName
          ppdId
          transxName
          transxId
          ppdImage {
            image
          }
          furtherNegotiationPossible
          isBST
          bstPOId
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
          estimatedTime
          productScore
          deliveryScore
          priceScore
          totalScore
          quantityScore
          notesScore
          estimateTimeScore
          isSelectedForPayment
          transportQuote
          quantity
          quantityUnit
          shipmentDetails
          unitNormalizations {
            original_quantity
            original_unit
            normalized_quantity
            normalized_unit
          }
          productUnitType
        }
        quantity
        quantityUnit
        packageCount
        unit
        orderStatus
        status
        country
        companyLogo
        isBankAdded
        transxPlaidAccountAdded
        transxBankAccountAdded
        expectedPickupDate
        expectedDeliveryDate
        preferredLocation
        isSelectedForPayment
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
`;
export const ACCEPT_TRANSX_RFQ = gql`
  mutation AcceptTransxRFQ($input: AcceptTransxRFQInput!) {
    acceptTransxRFQ(input: $input) {
      data {
        openRFQ
        sellerPoId
        id
        productName
      }
      success
      message
    }
  }
`;
export const CONNECT_GOX_RFQ_ORDER = gql`
  mutation ConnectOrderToRFQ($input: ConnectOrderToRFQInput!) {
    connectOrderToRFQ(input: $input) {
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
`;
export const DISCONNECT_ORDER_FROM_RFQ = gql`
  mutation DisconnectOrderFromRFQ($input: DisconnectOrderFromRFQInput!) {
    disconnectOrderFromRFQ(input: $input) {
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
`;
export const GET_ORDER_LIST = gql`
  query SearchOrders($input: OrdersListInput!) {
    searchOrders(input: $input) {
      success
      message
      hasUnreadOrderNotifications
      items {
        id
        fedexChildOrderMeta
        title
        item {
          id
          farmId
          image
          name
          price
          quantity
          unit
          weight
          categoryName
          subcategoryName
        }
        sellerId
        ppdId
        transxId
        seller {
          businessName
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
        transx {
          businessName
          email
          phone
        }
        productName
        transxPo {
          rfqId
          quoteId
          date
          poId
          transxOrderId
        }
        transXOrderType
        sellerPo {
          rfqId
          quoteId
          date
          poId
          transxOrderId
        }
        transportedBy
        total
        createdAt
        estimateTime
        orderStatus
        ppd {
          businessName
          email
          phone
        }
        poType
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
          addressLableName
          contactName
          email
          phoneNumber
          isDefault
        }
        serviceType
        masterTrackingNumber
        thirdPartyServiceType
        thirdPartyOrderType
        logisticsBy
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
          addressLableName
          contactName
          email
          phoneNumber
          isDefault
        }
        labelData
        easyPostShipment
        easyPostShipmentStatus
        easyPostClaim
        easyPostClaimStatus
        transxOrders
        transxOrderDetails
        sellerOrderDetails
        quotationDate
        acceptedDate
        productQuotePrice
        unreadNotificationCount
        ppdImage
      }
      pagination {
        lastEvaluatedKey
        totalCount
        hasMore
      }
    }
  }
`;
export const GET_ORDER_DETAIL = gql`
  query GetOrder($getOrderId: String!) {
    getOrder(id: $getOrderId) {
      success
      message
      data {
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
        ppdImage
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
            allocatedBoxCount
            remainingBoxCount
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
            paymentStatus
            paymentMethod
            paidDate
            amount
          }
        }
        changeLog {
          userId
          message
          timestamp
          orderStatus
        }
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
        transxRfqIds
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
          rating
        }
        buyer {
          id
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
            phone
            addressLableName
            contactName
            email
            phoneNumber
            isDefault
          }
          logo
          joinedWorldtradexDate
          businessType
          rating
        }
        seller {
          businessName
          email
          phone
          kyc
          joinedWorldtradexDate
          businessType
        }
        transx {
          businessName
          email
          phone
          kyc
        }
        transxRfqDetails
        ppd {
          businessName
          email
          phone
          kyc
          address {
            addressLine1
            addressLine2
            city
            state
            country
            zipCode
            phone
            email
          }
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
          addressLableName
          contactName
          email
          phoneNumber
          isDefault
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
          addressLableName
          contactName
          email
          phoneNumber
          isDefault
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
          packageType
          bagDimensions {
            weightUnit
            weightPerBag
            numberOfBags
          }
          barrelDimensions {
            diameter
            dimensionUnit
            height
            weightUnit
            weightPerBarrel
            numberOfBarrels
          }
          boxDimensions {
            dimensionUnit
            length
            width
            height
            weightUnit
            weightPerBox
            numberOfBoxes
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
        integrityTracker
        livestockData
  
        livestockTransportDetails {
          animalType
          breed
          headcount
          avgWeightPerAnimal
          transportType
        }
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
        isBuyerToPPDDelivery
        serviceType
        masterTrackingNumber
        trackingNumber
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
        fedexTranxOrder
        fedexChildOrderMeta
        isInternational
        packageDetails
        transxOrders
        transxOrderDetails
        sellerOrderDetails
        materialsDeliveryAddress
        expectedDeliveryDate
        mainOrderId
        transportStatus
        payment {
          contact {
            personName
            emailAddress
            phoneNumber
            companyName
            phone
            email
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
        statusCounts {
          processing
          readyForPickup
          inTransit
          outForDelivery
          delivered
          onHold
          total
        }
        quotationDate
        buyerAcceptedDate
        productQuotePrice
        paymentMode
        estimateTime
        poType
        isCurrentlyListed
        isConnectedToPPDOrder
        orderClassification
        cancelEligibility {
          cancellable
          disputable
          ineligibilityReason
          orderClassification
        }
        cancelReason
        cancelReasonOther
        cancelledAt
        cancelledBy
        refundStatus
        paymentFrozen
        disputeId
        disputeStatus
        disputedAt
        disputedBy
        zendeskTicketId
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
    }
  }
`;
export const GET_CURRENT_TRANSX_ORDER_STATUS = gql`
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
`;
export const CONFIRM_DELIVERY = gql`
  query ConfirmDelivery(
    $poId: String!
    $senderId: String!
    $transxOrderId: String!
  ) {
    confirmDelivery(
      poId: $poId
      senderId: $senderId
      transxOrderId: $transxOrderId
    ) {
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
`;
export const CONFIRM_B2B_DELIVERY = gql`
  query ConfirmDelivery($senderId: String!, $transxOrderId: String!) {
    confirmDelivery(senderId: $senderId, transxOrderId: $transxOrderId) {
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
`;
export const GENERATE_QR_DATA_B2B_BUYER = gql`
  mutation GenerateQRDataB2B($poId: String!) {
    generateQRDataB2B(poId: $poId) {
      data {
        id
        senderId
      }
      success
      message
    }
  }
`;
export const GENERATE_LABEL = gql`
  query GenerateLabel($poId: String!, $packageName: String) {
    generateLabel(poId: $poId, packageName: $packageName) {
      message
      success
      labelUrl
    }
  }
`;

export const GET_PPDRFQ_DETAILS = gql`
  query GetPPDRFQDetails($input: GetPPDRFQDetailsInput!) {
    getPPDRFQDetails(input: $input) {
      data {
        productName
        productImage
        createdAt
        overallPrice
        productQuotePrice
        totalEstimatedValue
        additionalNotes
        attachments {
          url
          name
          desc
          type
        }
        expectedPrice
        estimateTime
        deliveryAddress {
          addressLine1
          addressLine2
          city
          state
          country
          zipCode
          addressLableName
          contactName
          email
          phoneNumber
          isDefault
        }
        pickupAddress {
          addressLine1
          country
          zipCode
          addressLine2
          state
          city
          phone
          addressLableName
          contactName
          email
          phoneNumber
          isDefault
        }
        pickUpAddress {
          addressLine1
          country
          zipCode
          addressLine2
          state
          city
          phone
          addressLableName
          contactName
          email
          phoneNumber
          isDefault
        }
        materialsDeliveryAddress {
          addressLine1
          country
          zipCode
          addressLine2
          state
          city
          phone
          addressLableName
          contactName
          email
          phoneNumber
          isDefault
        }
        sellerPoId
        # PayX Pay-button state machine. ppdPoId is THIS RFQ's PPD order; the
        # sellerPoId above is the upstream seller order and must not be used as
        # an order-exists signal here.
        status
        ppdPoId
        selectedQuoteId
        quantity
        unit
        expiryDate
        requiredTracker
        expectedDeliveryDate
        quote {
          id
          ppdId
          ppdName
          ppdImage {
            image
          }
          openRFQPPDId
          buyerId
          productName
          productImage
          overallPrice
          productQuotePrice
          totalEstimatedValue
          estimateTime
          quoteStatus
          newQuote
          quoteUpdated
          createdAt
          updatedAt
          expiryDate
          additionalNotes
          furtherNegotiationPossible
          pickUpAddress {
            addressLine1
            addressLine2
            city
            state
            country
            zipCode
            addressLableName
            contactName
            email
            phoneNumber
            isDefault
          }
          pickupAddress {
            addressLine1
            addressLine2
            city
            state
            country
            zipCode
            addressLableName
            contactName
            email
            phoneNumber
            isDefault
          }
          materialsDeliveryAddress {
            addressLine1
            addressLine2
            city
            state
            country
            zipCode
            addressLableName
            contactName
            email
            phoneNumber
            isDefault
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
          }
          sellerPoIds
          reason
          isSelectedForPayment
          rank
          productScore
          deliveryScore
          priceScore
          totalScore
          quantityScore
          notesScore
          estimateTimeScore
        }
        country
        companyLogo
        isBankAdded
        ppdPlaidAccountAdded
        ppdBankAccountAdded
        ppdBusinessInfo {
          businessName
          fullName
          phone
          address {
            createdAt
            addressLine1
            addressLine2
            city
            state
            country
            zipCode
          }
        }
        paymentDetails {
          id
          quoteId
          fees
          trackerFees
          status
          amount
          orderId
          paymentFlow
          createdAt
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
      }
      success
      message
      connectedPpdServices {
        id
        serviceId
        attachedAt
        snapshot {
          serviceId
          title
          shortDescription
          detailedDescription
          slug
          useCases
          serviceMedia
          complianceDocuments
          snapshotCreatedAt
        }
      }
    }
  }
`;
export const CONNECTED_PPD_ORDERS = gql`
  mutation ConnectToPPDOrder($input: ConnectToPPDOrderInput!) {
    connectToPPDOrder(input: $input) {
      success
      message
      data {
        poId
        pendingConnection
        ppdPoId
        productIdIndex
      }
    }
  }
`;
export const DISCONNECTED_PPD_ORDERS = gql`
  mutation DisconnectFromPPDOrder($input: DisconnectFromPPDOrderInput!) {
    disconnectFromPPDOrder(input: $input) {
      success
      message
      data {
        poId
        pendingConnection
        ppdPoId
        productIdIndex
      }
    }
  }
`;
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
export const LINK_PAYX = gql`
  mutation VerifyAndLinkPayxAccount($input: verifyAndLinkPayxAccount!) {
    verifyAndLinkPayxAccount(input: $input) {
      success
      message
    }
  }
`;
export const UNLINK_PAYX = gql`
  mutation UnlinkPayxAccount($input: unlinkPayxAccountInput!) {
    unlinkPayxAccount(input: $input) {
      success
      message
    }
  }
`;
export const GET_ALL_SELLER_PPD_ORDER_LIST = gql`
  query GetAllOrderWithoutTransx($input: OrdersListInput!) {
    getAllOrderWithoutTransx(input: $input) {
      message
      pagination {
        lastEvaluatedKey
        totalCount
        hasMore
      }
      success
      items {
        id
        packageDimensions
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
        remainingBoxes
      }
    }
  }
`;
export const REMOVE_PAYX_ACCOUNT_BY_INDEX = gql`
  mutation RemovePayxAccountByIndex($input: removePayxAccountByIndexInput!) {
    removePayxAccountByIndex(input: $input) {
      success
      message
    }
  }
`;

export const GET_MY_AIT_REROUTE_REQUESTS = gql`
  query GetMyAitRerouteRequests {
    getMyAitRerouteRequests {
      success
      message
      data {
        listingId
        orderId
        requestId
        productName
        productType
        headcount
        goxId
        goxName
        requestType
        requestTypeLabel
        requestCategoryLabel
        purchaseTypeLabel
        statusLabel
        intentFeeStatusLabel
        currentLocationStatus
        currentLocationStatusLabel
        currentLocation
        originalRoute
        requestedDelivery
        expiryDate
        expiresIn
        status
        buyerId
        buyerName
        requestedAt
        updatedAt
        rerouteDistanceMiles
        maxAllowedRerouteMiles
        paymentWindowMinutes
        freightAdjustment {
          min
          max
          baseFreightQuote
          approvedAmount
          currency
        }
        finalPayment {
          dueAt
        }
      }
    }
  }
`;

export const GET_AIT_PURCHASE_FLOW = gql`
  query GetAitPurchaseFlow($listingId: ID!) {
    getAitPurchaseFlow(listingId: $listingId) {
      success
      message
      data {
        listingId
        weight
        orderId
        requestId
        productName
        productType
        headcount
        goxId
        goxName
        requestType
        requestTypeLabel
        requestCategoryLabel
        purchaseTypeLabel
        statusLabel
        intentFeeStatusLabel
        pickupAddress {
          addressLine1
          addressLine2
          city
          state
          country
          zipCode
          latitude
          longitude
        }
        currentLocationStatus
        currentLocationStatusLabel
        currentLocation
        originalRoute
        requestedDelivery
        expiryDate
        expiresIn
        status
        buyerId
        buyerName
        requestedAt
        updatedAt
        reviewedAt
        reviewReason
        reviewedBy
        originalDeliveryAddress {
          addressLine1
          addressLine2
          city
          state
          country
          zipCode
          latitude
          longitude
        }
        requestedDeliveryAddress {
          addressLine1
          addressLine2
          city
          state
          country
          zipCode
          latitude
          longitude
        }
        rerouteDistanceMiles
        maxAllowedRerouteMiles
        shipmentValue
        freightAdjustment {
          min
          max
          baseFreightQuote
          approvedAmount
          currency
        }
        intentFee {
          paymentId
          percentage
          cap
          amount
          rawAmount
          capApplied
          status
          paidAt
          refundedAt
          refundPaymentId
          forfeitedAt
          appliedAt
          appliedAmount
        }
        finalPayment {
          status
          dueAt
          paidAt
          paymentId
          amount
          grossAmount
          intentFeeApplied
        }
        paymentWindowMinutes
        buyerNotes
        cancelledAt
        cancelReason
        ghostNftTransferStatus
        ghostNftTransferredAt
        timelineStatus {
          requestCreated
          intentFeePaid
          goxReview
          escrowPayment
          orderCreated
        }
        buyer1Details {
          id
          businessName
          fullName
          email
          phone
          address {
            addressLine1
            addressLine2
            city
            state
            country
            zipCode
            latitude
            longitude
          }
          rating
          logo
          joinedWorldtradexDate
          businessType
        }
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

export const GET_TRADE_DOCUMENTS_LIST = gql`
  query GetTradeDocumentsList($input: GetTradeDocumentsListInput!) {
    getTradeDocumentsList(input: $input) {
      success
      message
      masterTrackingNumber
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
export const GET_PACKAGE_TYPES = gql`
  query GetPackageTypes {
    getPackageTypes {
      success
      message
      data {
        id
        name
        label
        fields {
          key
          label
          fieldType
          required
          options
        }
        isActive
        createdAt
        updatedAt
      }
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

export const GET_AIT_PURCHASE_PREVIEW_BY_COORDINATES = gql`
  query GetAitPurchasePreviewByCoordinates($input: AitPurchasePreviewByCoordinatesInput!) {
    getAitPurchasePreviewByCoordinates(input: $input) {
      success
      message
      data {
        secondaryOrderId
        orderId
        originType
        originCoordinates {
          latitude
          longitude
          timeStamp
        }
        requestedRerouteCoordinates {
          latitude
          longitude
          timeStamp
        }
        shipmentValue
        intentFeePercentage
        intentFeeCap
        intentFeeRaw
        intentFeeAmount
        intentFeeCapApplied
        rerouteDistanceMiles
        maxAllowedRerouteMiles
        withinAllowedRadius
        freightAdjustmentMin
        freightAdjustmentMax
        baseFreightQuote
        paymentWindowMinutes
      }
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
