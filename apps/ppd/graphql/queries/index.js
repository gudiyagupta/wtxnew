import { gql } from '@apollo/client';

export const VERIFY_SOCIAL_LOGIN = gql`
  query VerifySocialLogin($token: String!) {
    verifySocialLogin(token: $token) {
      message
      onboardedStatus
      success
    }
  }
`;
export const GET_REVIE_LIST = gql`
  query GetReviewsList($skip: String, $limit: String) {
    getReviewsList(skip: $skip, limit: $limit) {
      data {
        createdAt
        media {
          id
          name
          type
          url
        }
        orderId
        rating
        comment
        buyerId
        buyerName
      }
    }
  }
`;

export const GET_MY_REVIEWS = gql`
  query GetMyReviews(
    $filters: GetMyReviewsFiltersInput
    $skip: Int
    $limit: Int
  ) {
    getMyReviews(filters: $filters, skip: $skip, limit: $limit) {
      success
      message
      items {
        id
        orderId
        productId
        createdAt
        updatedAt
        comment
        productName
        reviewerId
        reviewerName
        revieweeId
        revieweeName
        target
        reviewType
        overallRating
        questionRatings {
          questionId
          question {
            id
            question
            target
            isActive
            createdAt
            updatedAt
          }
          rating
        }
        reviewerBusinessName
        reviewerAddress
        revieweeImage
        reviewerImage
        media {
          url
          desc
          name
          type
          id
        }
      }
      totalCount
      totalReviewAverage
      ratingBreakdown {
        star
        count
      }
    }
  }
`;

export const ADD_LOGISTIC = gql`
  mutation AddLogisticOrder(
    $orderId: String!
    $shippingDetails: ShipmentDetails!
    $paymentId: String
  ) {
    addLogisticOrder(
      orderId: $orderId
      shippingDetails: $shippingDetails
      paymentId: $paymentId
    ) {
      success
      message
      errors
    }
  }
`;
export const GET_RFQ_LIST = gql`
  query GetRfqList(
    $status: RfqStatus!
    $search: String
    $filter: RfqFilter
    $sort: SortingKey
  ) {
    getRfqList(status: $status, search: $search, filter: $filter, sort: $sort) {
      list {
        id
        productId
        productImage
        productName
        quantity
        canApplyForLogistic
        createdAt
        currentBids
        estimateTime
        expectedPrice
        deliveryAddress
        attachments {
          url
          name
          type
          id
          desc
        }
        isLogisticAssign
        expiryDate
        status
        pickUpAddress
        reason
        updatedAt
        changeRequest {
          message
        }
        unit
        poId
        sellerName
        buyerName
        buyerId
      }
      success
      message
    }
  }
`;

export const GET_ORDER_HISTORY = gql`
  query GetOrderHistory(
    $search: String
    $filter: OrderFilter
    $sort: SortingKey
  ) {
    getOrderHistory(search: $search, filter: $filter, sort: $sort) {
      data {
        id
        createdAt
        orderStatus
        total
        rfqType
        poType
        ppdPo {
          poId
        }
        buyer {
          email
          firstName
          lastName
          fullName
          phone
        }
        seller {
          businessName
          email
        }
        item {
          name
        }
        deliveryAddress {
          assignedDriverId
          assignedDriverName
          assignedVehicleId
        }
        shipmentDetails {
          shipmentId
          labelId
        }
        transportedBy
      }
      success
      message
    }
  }
`;

export const GET_ORDER_HISTORY_PAGINATION = gql`
  query GetOrderHistory(
    $limit: Int
    $skip: Int
    $sort: SortingKey
    $search: String
    $filter: OrderFilter
  ) {
    getOrderHistory(
      limit: $limit
      skip: $skip
      sort: $sort
      search: $search
      filter: $filter
    ) {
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
      data {
        id
        createdAt
        orderStatus
        total
        rfqType
        poType
        ppdPo {
          poId
        }
        buyer {
          email
          firstName
          lastName
          fullName
          phone
        }
        seller {
          businessName
          email
        }
        item {
          name
        }
        deliveryAddress {
          assignedDriverId
          assignedDriverName
          assignedVehicleId
        }
        shipmentDetails {
          shipmentId
          labelId
        }
        transportedBy
      }
    }
  }
`;

export const GET_RFQ_VIEW_DETAIL = gql`
  query GetRfqViewDetail($input: GetRfqDetail!) {
    getRfqViewDetail(input: $input) {
      data {
        id
        additionalNotes
        buyerId
        buyerName
        buyerImage
        buyerRating
        buyerAddress {
          addressLine1
          addressLine2
          city
          country
          latitude
          longitude
          phone
          pincode
          state
          firmName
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
        sellerName
        updatedAt
        createdAt
        detailRequirements
        estimateTime
        expiryDate
        expectedPrice
        expectedDeliveryDate
        integrityTracker
        trackerRequired
        trackerCost
        trackerOn
        preferredLocation
        preferredLocationDetails {
          city
          state
          country
        }
        pickUpAddress
        deliveryAddress
        productId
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
        productImage
        productName
        reason
        quantity
        quoteStatus
        status
        currentBids
        category
        subCategory
        phoneNo
        since
        businessName
        businessType
        ordersPerYear
        quoteId
        overallPrice
        productQuotePrice
        totalEstimatedValue
        estimatedDeliveryTime
        quoteAdditionalNotes
        quoteUpdated
        newQuote
        cancelledReason
        packageDimensions {
          boxCount
          height
          length
          measurementUnit
          unit
          weight
          width
        }
        changeRequest {
          message
          read
        }
        furtherNegotiationPossible
        attachments {
          url
          desc
          name
          type
          id
        }
        unit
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
        }
        materialsDeliveryAddress {
          addressLine1
          addressLine2
          city
          country
          state
          pincode
          zipCode
          phone
          firmName
          contactPerson
          latitude
          longitude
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
          country
          state
          pincode
          zipCode
          phone
          firmName
          contactPerson
          latitude
          longitude
          addressLableName
          contactName
          email
          phoneNumber
          isDefault
        }
        productScore
        deliveryScore
        priceScore
        notesScore
        quantityScore
        totalScore
        rank
        totalView
      }
      success
      message
    }
  }
`;

export const VIEW_RFQ_ORDER_HISTORY = gql`
  query ViewOrderHistory($viewOrderHistoryId: String!) {
    viewOrderHistory(id: $viewOrderHistoryId) {
      data {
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
        }
        id
        item {
          HSNCode
          id
          image
          name
          price
          quantity
          unit
        }
        transportedBy
        total
        taxTotal
        assignedDriverId
        assignedVehicleId
        buyer {
          address {
            addressLine1
            addressLine2
            country
            city
            state
            pincode
          }
          email
          firstName
          lastName
          fullName
          phone
        }
        cancelledBy
        buyerId

        notes
        updatedAt
        subTotal
        sellerPo {
          date
          poId
          quoteId
          rfqId
        }
        seller {
          address {
            addressLine2
            country
            phone
            pincode
            state
            addressLine1
          }
          businessName
          email
          phone
        }
        createdAt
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
        }
        deliveryDate
        deliveryTotal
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
          }
          email
          phone
          registeredBusinessName
          businessName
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
        }
        pickupDate
        poType
        ppdId
        ppdPo {
          date
          poId
          quoteId
          rfqId
        }
        remarks
        seller {
          address {
            addressLine1
            addressLine2
            city
            country
            state
            pincode
          }
          businessName
          email
          phone
        }
        rfqType
        sellerId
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
      }
      message
      success
    }
  }
`;
export const GET_DRIVER_PREVIOUS_VEHICLE_LIST = gql`
  query GetDriverPreviousVehicle($getDriverPreviousVehicleId: String!) {
    getDriverPreviousVehicle(id: $getDriverPreviousVehicleId) {
      data {
        assignedDriverId
        createdAt
        discontinueDescription
        driverName
        previousDrivers
        status
        vehicleNumber
        vehicleType
        id
        vehicleImages {
          name
          type
          url
          desc
        }
      }
      message
      success
    }
  }
`;

export const GET_VEHICLE_LIST = gql`
  query GetAllVehiclesList($filter: FilterInputs, $search: String) {
    getAllVehiclesList(filter: $filter, search: $search) {
      data {
        assignedDriverId
        discontinueDescription
        createdAt
        discontinueReason
        driverName
        id
        status
        previousDrivers
        vehicleDocuments {
          desc
          url
        }
        vehicleImages {
          desc
          url
        }
        vehicleNumber
        vehicleType
      }
      message
      success
    }
  }
`;

export const GET_DRIVER_LIST = gql`
  query GetDriversList($filter: FilterInputs, $search: String) {
    getDriversList(filter: $filter, search: $search) {
      data {
        VehicleType
        addressLine1
        addressLine2
        assignedVehicleNumber
        assignedVehicleId
        city
        country
        createdAt
        dateofBirth
        disableDescription
        disableReason
        email
        experience
        firstName
        id
        lastName
        license
        licenseNumber
        phone
        ppdUser
        previousVehicles
        profilePhoto
        state
        updatedAt
        type
        status
      }
      message
      success
    }
  }
`;

export const VIEW_ORDER_HISTORY = gql`
  query ViewOrderHistory($viewOrderHistoryId: String!) {
    viewOrderHistory(id: $viewOrderHistoryId) {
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
            firmName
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
          email
          firstName
          lastName
          fullName
          phone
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
          firmName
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
            name
            type
            id
            desc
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
          firmName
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
        materialsDeliveryAddress {
          addressLine1
          addressLine2
          city
          country
          latitude
          longitude
          phone
          pincode
          state
          firmName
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
            name
            type
            id
            desc
          }
          address {
            addressLine1
            addressLine2
            city
            state
            country
            latitude
            longitude
            pincode
            phone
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
          name
          type
          id
          desc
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
          serviceType
          masterTrackingNumber
          thirdPartyServiceType
          thirdPartyOrderType
          logisticsBy
          labelData
        }
      }
      success
      message
    }
  }
`;

export const GET_BUYER_VEHICLE_LIST = gql`
  query GetAllVehiclesList($filter: FilterInputs) {
    getAllVehiclesList(filter: $filter) {
      data {
        id
        vehicleType
        vehicleNumber
        driverName
        assignedDriverId
      }
      message
      success
    }
  }
`;

export const GET_BANK_DETAILS = gql`
  query GetBankDetails($ppdId: ID!) {
    getBankDetails(ppdId: $ppdId) {
      data {
        recipientName
        addressOfRecipient
        bankName
        bankCode
        branchName
        accountType
        accountNumber
      }
      message
      success
    }
  }
`;

export const GET_USER_DATA = gql`
  query GetUser($getUserId: String!) {
    getUser(id: $getUserId) {
      success
      message
      data {
        id
        fullName
        email
        businessName
        phone
        country
        ssoConsent
        companywebsite
        businessAssociationNumber
        serviceProvidedIn
        images {
          url
          desc
          name
          type
          id
        }
        documents {
          url
          desc
          name
          type
          id
        }
        registrationInformation {
          businessName
          country
          state
          city
          street
          zipcode
          businessRegistrationNo
        }
        taxInformation {
          vatGstApplicable
          vatGstRegistrationNo
        }
        payxAccounts {
          payxAccount
          token
          tokenExpiredIn
          refreshAccessToken
          refreshTokenExpiresIn
          isPayxAccountLink
          email
        }
        additionalBusinessInformation {
          typeOfBusiness
          typeOfIndustry
          businessEmailId
          businessPhone
          companyWebsite
          aboutCompany
          additionalCertificate
          certificateNo
        }
        legalRepresentation
        representativeInformation {
          fullName
          position
          email
          identityDocumentNo
        }
        aboutYouInformation {
          fullName
          position
          email
          identityDocumentNo
        }
        zendeskUserId
        kyc {
          verification_url
          reference
          status
          retries
          event
          timestamp
        }
        kycFirstApprovedAt
        payxPopupShownAt
        payxAccountId
        totalRatingCount
        averageRating
        isAccountAdded
        onboardedStatus
        isSocialSignedUp
        currentOnboardingStep
        step1Completed
        step2Completed
        step3Completed
        step1Data {
          registeredBusinessName
          businessAssociationNumber
          serviceProvidedIn
          addresses {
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
        }
        step2Data {
          businessRegistrationNumber
          typeOfBusiness
          typeOfIndustry
          businessEmailId
          businessPhoneNumber
          companyWebsite
          aboutCompany
        }
        step3Data {
          businessRegistrationCertificate {
            url
            desc
            name
            type
            id
          }
          additionalCertifications {
            url
            desc
            name
            type
            id
          }
          companyLogo {
            url
            desc
            name
            type
            id
          }
          companyImagesVideos {
            url
            desc
            name
            type
            id
          }
          awardsRecognition {
            url
            desc
            name
            type
            id
          }
        }
        createdAt
        image
        isStoreFrontEnabled
        serviceLocation {
          city
          state
          country
          source
          updatedAt
        }
        recentLocations {
          city
          state
          country
          source
          updatedAt
        }
      }
    }
  }
`;

export const ACCEPTED_SELLER_RFQ_PURCHASE_DETAIL = gql`
  query GetPoById($poId: String!) {
    getPoById(poId: $poId) {
      message
      success
      data {
        buyer {
          address {
            addressLine2
            addressLine1
            assignedDriverId
            assignedDriverName
            assignedDriverPhone
            assignedVehicleId
            assignedVehicleNumber
            assignedVehicleType
            city
            country
            latitude
            longitude
            phone
            pincode
            state
          }
          email
          fullName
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
          state
          usda
          zipCode
        }
        id
        integrityTracker
        item {
          HSNCode
          id
          name
          price
          quantity
          unit
        }
        notes
        packageDimensions {
          boxCount
          height
          length
          measurementUnit
          unit
          weight
          width
        }
        paymentMethod
        pickupAddress {
          addressLine1
          addressLine2
          city
          country
          latitude
          longitude
          phone
          pickupDate
          state
          usda
          zipCode
        }
        pickupDate
        poType
        ppd {
          address {
            addressLine2
            addressLine1
            assignedDriverId
            assignedDriverPhone
            assignedDriverName
            assignedVehicleId
            assignedVehicleNumber
            assignedVehicleType
            city
            country
            latitude
            longitude
            phone
            pincode
            state
          }
          businessName
          email
          phone
        }
        ppdPo {
          date
          poId
          quoteId
          rfqId
          total
        }
        seller {
          address {
            addressLine1
            addressLine2
            assignedDriverId
            assignedDriverName
            assignedDriverPhone
            assignedVehicleId
            assignedVehicleNumber
            assignedVehicleType
            city
            country
            latitude
            longitude
            phone
            pincode
            state
          }
          businessName
          email
          phone
        }
        sellerPo {
          date
          poId
          quoteId
          rfqId
        }
        total
      }
    }
  }
`;
export const GET_VEHICLE_DETAILS_BY_ID = gql`
  query GetVehicleDetailById($getVehicleDetailById: String!) {
    getVehicleDetailById(id: $getVehicleDetailById) {
      data {
        vehicleDocuments {
          desc
          url
          type
        }
        vehicleImages {
          url
          desc
          type
        }
        status
        vehicleNumber
        vehicleType
        id
        driverName
        discontinueReason
        discontinueDescription
        createdAt
        assignedDriverId
      }
      message
      success
    }
  }
`;

export const GET_DRIVER_DETAILS = gql`
  query GetDriverData($getDriverDataId: String!) {
    getDriverData(id: $getDriverDataId) {
      data {
        assignedVehicleNumber
        assignedVehicleId
        city
        createdAt
        dateofBirth
        country
        disableDescription
        disableReason
        email
        experience
        firstName
        lastName
        id
        license
        licenseNumber
        phone
        password
        ppdUser
        profilePhoto
        status
        state
        type
        updatedAt
        VehicleType
        previousVehicles
        addressLine1
        addressLine2
        pincode
      }
      message
      success
    }
  }
`;

export const GET_ORDERS_BY_DRIVER_ID = gql`
  query GetOrdersByDriverId($getOrdersByDriverId: String!) {
    getOrdersByDriverId(id: $getOrdersByDriverId) {
      data {
        id
        assignedDriverId
        assignedVehicleId
        orderStatus
        changeLog {
          timestamp
          message
        }
        item {
          quantity
          price
          name
          image
          id
          unit
        }
        seller {
          businessName
        }
        deliveryAddress {
          assignedDriverName
          city
          state
        }
        pickupAddress {
          city
          state
        }
        deliveryDate
      }
    }
  }
`;

export const GET_ORDERS_BY_VEHICLE_ID = gql`
  query GetOrdersByVehicleId($getOrdersByVehicleId: String!) {
    getOrdersByVehicleId(id: $getOrdersByVehicleId) {
      data {
        id
        assignedDriverId
        assignedVehicleId
        orderStatus
        changeLog {
          message
          timestamp
          userId
        }
        item {
          quantity
          price
          name
          image
          id
          unit
        }
        seller {
          businessName
        }
        deliveryAddress {
          assignedDriverName
          city
          state
        }
        pickupAddress {
          city
          state
        }
        deliveryDate
      }
    }
  }
`;

// Messages Query

export const GET_CHATS = gql`
  query SearchChats {
    searchChats {
      success
      message
      items {
        id
        buyerId
        sellerId
        updatedAt
        chatMessageId
        receiverUser {
          name
          image
          fullName
        }
        unreadCount {
          buyer
          seller
          ppd
        }
        muted {
          buyer
          seller
          ppd
        }
        lastMessage {
          id
          content {
            productQuantity
            productImage
            text
            productId
            productName
            type
          }
          media {
            url
            desc
            name
            type
          }
          readBy {
            buyer
            seller
            ppd
          }
          createdAt
          updatedAt
          sender
          mentionedRFQs {
            id
            type
            status
          }
          mentionedPOs {
            id
            type
            rfqId
          }
        }
        ppdId
      }
      total
    }
  }
`;
export const GET_MESSAGES = gql`
  query SearchMessages($chatId: String!) {
    searchMessages(chatId: $chatId) {
      message
      success
      items {
        id
        content {
          productQuantity
          productImage
          text
          productId
          productName
          type
        }
        media {
          url
          desc
          type
        }
        readBy {
          buyer
          seller
          ppd
        }
        createdAt
        updatedAt
        sender
        mentionedPOs {
          id
          type
        }
        mentionedRFQs {
          id
          type
        }
      }
      total
    }
  }
`;
// Paginated - consumed only by the mention (Orders) modal in the message screen.
export const MENTION_PO = gql`
  query MentionPO($chatId: String!, $skip: Int, $limit: Int) {
    mentionPO(chatId: $chatId, skip: $skip, limit: $limit) {
      items {
        id
        productImage
        productName
        quantity
        unit
        rfqType
        poType
        rfqId
      }
      message
      success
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
// Un-paginated. chat-message.tsx still needs the whole list to resolve a mentioned
// RFQ on redirection, so this one must stay as-is - the modal uses
// MENTION_RFQ_LIST below instead.
export const MENTION_RFQ = gql`
  query MentionRFQ($chatId: String!) {
    mentionRFQ(chatId: $chatId) {
      items {
        id
        productImage
        productName
        quantity
        unit
        poType
        rfqType
      }
      success
      message
    }
  }
`;
// Paginated - consumed only by the mention (RFQ) modal in the message screen.
export const MENTION_RFQ_LIST = gql`
  query MentionRFQList($chatId: String!, $skip: Int, $limit: Int) {
    mentionRFQ(chatId: $chatId, skip: $skip, limit: $limit) {
      items {
        id
        productImage
        productName
        quantity
        unit
        rfqType
        poType
        rfqId
      }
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

export const GET_LINK_TOKEN = gql`
  query GetLinkToken($userType: UserTypes!) {
    getLinkToken(userType: $userType) {
      message
      success
      token
    }
  }
`;

export const FETCH_BANK_LIST = gql`
  query FetchPlaidDetail($userType: UserTypes!) {
    fetchPlaidDetail(userType: $userType) {
      accounts {
        account_id
        balances {
          available
          current
          iso_currency_code
        }
        name
      }
      success
      message
    }
  }
`;
// CRB-native bank list + migration signal (replaces Plaid fetchPlaidDetail).
// Called with context: { clientName: 'plaid' }.
export const LIST_BANK_ACCOUNTS = gql`
  query ListBankAccounts($userType: UserTypes, $requestFrom: String) {
    listBankAccounts(userType: $userType, requestFrom: $requestFrom) {
      data {
        accountId
        routingNumber
        accountNumberLast4
        accountType
        name
        verificationStatus
        verifiedAt
      }
      success
      message
    }
  }
`;
export const GET_MIGRATION_STATUS = gql`
  query GetMigrationStatus($userType: UserTypes, $requestFrom: String) {
    getMigrationStatus(userType: $userType, requestFrom: $requestFrom) {
      data {
        migrationStatus
        requiresRelink
        hasCrbVerifiedAccount
        hasPendingCrbAccount
        hasLegacyPlaidAccount
      }
      success
      message
    }
  }
`;

export const GET_DASHBOARD_STATS = gql`
  query GetDashboardData($startDate: String, $endDate: String, $interval: String) {
    getDashboardData(startDate: $startDate, endDate: $endDate, interval: $interval) {
      data {
        totalEarnings
        poReceived
        rfqRequest
        recentOrders {
          rfqId
          buyerName
          rfqType
          buyerCountry
          total
          orderNumber
          createdAt
          updatedAt
          orderStatus
          description
        }
      }
    }
  }
`;

export const GET_TRANSACTION_DATA = gql`
  query GetTransactions($transactionStatus: PaymentStatusKey) {
    getTransactions(transactionStatus: $transactionStatus) {
      items {
        orderId
        amount
        currency
        transactionStatus
        createdAt
        id
        referenceId
        image
      }
      message
      success
    }
  }
`;
export const GET_TRANSACTION_DETAIL = gql`
  query GetTransactionById($transactionId: String!) {
    getTransactionById(transactionId: $transactionId) {
      success
      message
      items {
        id
        senderId
        receipientId
        amount
        currency
        sendBy
        receipientType
        status
        transactionStatus
        createdAt
        updatedAt
        account_id
        isPayOut
        changeLog {
          createdAt
          status
        }
        orderId
        type
        referenceId
        image
        receiptUrl
        paymentConfirmedAt
        escrowAutoReleaseDate
        payoutStatus
        payOutData {
          payoutDate
          accountDetails
          fullName
          email
          payoutTransactionId
        }
        paymentBy
        paymentFlow
        fees
      }
    }
  }
`;

export const GET_MSG_UNREAD_COUNT = gql`
  query UnreadCount {
    unreadCount {
      message
      notificationCount
      success
      total
    }
  }
`;
export const GET_PPD_TRACK_ORDER = gql`
  query GetOrderTracking($orderId: String!) {
    getOrderTracking(orderId: $orderId) {
      success
      message
      data {
        orderStatus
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
      }
    }
  }
`;

export const GET_NOTIFICATIONS = gql`
  query ListNotifications {
    listNotifications {
      unreadCount
      notificationList {
        app
        content
        createdAt
        title
        typeId
        read
        index
      }
      success
      message
    }
  }
`;

export const CHECK_OEDER_STATUS = gql`
  query OrderStatusCheck($orderId: String!, $orderStatus: OrderStatus!) {
    orderStatusCheck(orderId: $orderId, orderStatus: $orderStatus) {
      data {
        orderStatus
        isVerified
      }
      success
      message
    }
  }
`;
// export const GENERATE_LABEL=gql`
// query GenerateLabel($poId: String!) {
//   generateLabel(poId: $poId) {
//     message
//     success
//     labelUrl
//   }
// }
// `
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
// query - switch to seller profile
// generateAuthToken is the one-time exchange code (5 min TTL, dies on first
// use), never a JWT. userId is the id of the seller profile the code was
// written to and has to be handed back on the seller side. platform no longer
// changes the response but the BE still accepts it.
export const SWITCH_TO_SELLER_ACTION = gql`
  mutation SwitchToSellerProfile {
    switchToSellerProfile(platform: "Web") {
      success
      message
      generateAuthToken
      userId
    }
  }
`;

export const GET_TRAINING_LIST = gql`
  query getTutorialDetails($filter: TutorialFilter) {
    getTutorialDetails(filter: $filter) {
      data {
        id
        title
        createdBy
        description
        attachments {
          id
          name
          type
          url
        }
        isPublished
        createdAt
        updatedAt
        platforms
        excerpt
        thumbnail {
          id
          name
          type
          url
        }
      }
      success
      message
    }
  }
`;

export const GET_TUTORIAL_BY_ID = gql`
  query GetTutorialById($getTutorialByIdId: String!) {
    getTutorialById(id: $getTutorialByIdId) {
      data {
        title
        description
        attachments {
          id
          name
          type
          url
        }
        training_type
        isPublished
        platforms
        excerpt
        thumbnail {
          id
          name
          type
          url
        }
      }
      success
      message
    }
  }
`;

// storefront

export const GET_THEME_BY_PPDID = gql`
  query GetStoreFrontThemeByPPDId($transxId: String) {
    getStoreFrontThemeByPPDId(transxId: $transxId) {
      success
      message
      data {
        aboutUs
        media {
          id
          url
          name
          type
        }
        colorTheme
        layout
        userId
        isStoreFrontEnabled
      }
    }
  }
`;

export const GET_PPD_SERVICES = gql`
  query GetPpdServices($page: Int!, $limit: Int!, $status: PpdServiceStatus) {
    getPpdServices(page: $page, limit: $limit, filter: { status: $status }) {
      success
      message
      items {
        id
        createdAt
        title
        shortDescription
        slug
        status
        thumbnailUrl
        useCaseCount
        attachedRfqCount
        updatedAt
        publicUrl
      }
    }
  }
`;

//public api

export const GET_STORE_FRONT_THEME = gql`
  query GetStoreFrontTheme($input: GetStoreFrontThemeInput!) {
    getStoreFrontTheme(input: $input) {
      success
      message
      data {
        user
        theme {
          _id
          userId
          colorTheme
          layout
          aboutUs
          media {
            id
            url
            name
            type
          }
        }
      }
    }
  }
`;

export const GET_PPD_SERVICE_BY_ID = gql`
  query GetPpdServiceById($getPpdServiceByIdId: ID!) {
    getPpdServiceById(id: $getPpdServiceByIdId) {
      success
      message
      errors
      item {
        id
        ppdId
        title
        shortDescription
        detailedDescription
        slug
        publicUrl
        status
        isDeleted
        deletedAt
        useCases {
          id
          serviceId
          ppdId
          title
          productTypes
          orderSizeRange
          marketGeography
          description
          displayOrder
          createdAt
          updatedAt
        }
        serviceMedia {
          id
          url
          name
          type
          size
          mimeType
          thumbnailUrl
          durationSeconds
          displayOrder
          uploadedAt
        }
        complianceDocuments {
          id
          url
          name
          type
          size
          mimeType
          thumbnailUrl
          durationSeconds
          displayOrder
          uploadedAt
        }
        ppdInfo {
          id
          name
          logoUrl
        }
        createdAt
        updatedAt
      }
    }
  }
`;

export const GET_MORE_PPD_SERVICES = gql`
  query GetMorePpdServices(
    $ppdId: String!
    $excludeServiceId: String
    $limit: Int
  ) {
    getMorePpdServices(
      ppdId: $ppdId
      excludeServiceId: $excludeServiceId
      limit: $limit
    ) {
      success
      message
      items {
        id
        title
        shortDescription
        slug
        thumbnailUrl
        publicUrl
      }
    }
  }
`;

export const GET_PPD_SERVICE_ORDER_SIZE_RANGES = gql`
  query GetPpdServiceOrderSizeRanges {
    getPpdServiceOrderSizeRanges {
      success
      message
      items {
        id
        name
        displayOrder
        isActive
      }
    }
  }
`;

export const GET_PPD_SERVICE_MARKET_GEOGRAPHIES = gql`
  query GetPpdServiceMarketGeographies {
    getPpdServiceMarketGeographies {
      success
      message
      items {
        id
        name
        displayOrder
        isActive
      }
    }
  }
`;

export const GET_PPD_SERVICE_PRODUCT_TYPES = gql`
  query GetPpdServiceProductTypes {
    getPpdServiceProductTypes {
      success
      message
      items {
        id
        name
        displayOrder
        isActive
      }
    }
  }
`;

// public APIs
export const LIST_PPD_SERVICE_MARKET_GEOGRAPHIES = gql`
  query ListPpdServiceMarketGeographies {
    listPpdServiceMarketGeographies {
      success
      message
      data {
        id
        name
        displayOrder
      }
    }
  }
`;

export const LIST_PPD_SERVICE_ORDER_SIZE_RANGES = gql`
  query ListPpdServiceOrderSizeRanges {
    listPpdServiceOrderSizeRanges {
      success
      message
      data {
        id
        name
        displayOrder
      }
    }
  }
`;

export const LIST_PPD_SERVICE_PRODUCT_TYPES = gql`
  query ListPpdServiceProductTypes {
    listPpdServiceProductTypes {
      success
      message
      data {
        id
        name
        displayOrder
      }
    }
  }
`;

export const PPD_SEARCH = gql`
  query PpdSearch($input: PpdSearchInput!) {
    ppdSearch(input: $input) {
      success
      message
      data {
        totalActivePpdsWithServices
        matchedPpdCount
        totalResults
        ppds {
          ppdId
          businessName
          fullName
          image
          country
          averageRating
          totalRatingCount
          matchedServices {
            id
            ppdId
            title
            slug
            shortDescription
            detailedDescription
            status
            averageRating
            totalRatingCount
            serviceMedia {
              id
              url
              name
              mediaType
              size
              mimeType
              thumbnailUrl
              durationSeconds
              displayOrder
              uploadedAt
            }
            complianceDocuments {
              id
              url
              name
              mediaType
              size
              mimeType
              thumbnailUrl
              durationSeconds
              displayOrder
              uploadedAt
            }
            useCases {
              title
              description
              productTypeIds
              productTypes
              orderSizeRangeId
              orderSizeRange
              marketGeographyIds
              marketGeographies
              displayOrder
            }
            thumbnailUrl
            createdAt
            updatedAt
            ppd {
              id
              businessName
              fullName
              image
              averageRating
              totalRatingCount
              country
            }
          }
          totalMatchedServices
        }
        hasMore
        isExactMatch
      }
    }
  }
`;

export const PPD_SEARCH_SUGGESTION = gql`
  query PpdSearchSuggestion($prefix: String!) {
    ppdSearchSuggestion(prefix: $prefix) {
      data {
        value
        ppdId
        totalRatingCount
        averageRating
        rating
      }
    }
  }
`;

export const GET_PUBLIC_PPD_SERVICE = gql`
  query GetPublicPpdService($serviceId: String!) {
    getPublicPpdService(serviceId: $serviceId) {
      success
      message
      item {
        id
        ppdId
        title
        shortDescription
        detailedDescription
        slug
        publicUrl
        status
        useCases {
          id
          serviceId
          ppdId
          title
          productTypes
          orderSizeRange
          marketGeography
          description
          displayOrder
          createdAt
          updatedAt
        }
        serviceMedia {
          id
          url
          name
          type
          size
          mimeType
          thumbnailUrl
          durationSeconds
          displayOrder
          uploadedAt
        }
        complianceDocuments {
          id
          url
          name
          type
          size
          mimeType
          thumbnailUrl
          durationSeconds
          displayOrder
          uploadedAt
        }
        ppdInfo {
          id
          name
          logoUrl
        }
        isOwner
        isAvailable
        unavailableReason
        viewMode
      }
    }
  }
`;

export const GET_DOWNLOAD_PO = gql`
  query DownloadPo($poId: String!) {
    downloadPo(poId: $poId) {
      success
      message
      pdfUrl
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
