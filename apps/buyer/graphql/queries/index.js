import { gql } from '@apollo/client';

export const VERIFY_SOCIAL_LOGIN = gql`
  query VerifySocialLogin($token: String!) {
    verifySocialLogin(token: $token) {
      message
      onboardedStatus
      success
      userId
    }
  }
`;

export const SEARCH_PRODUCTS = gql`
  query SearchProducts($input: SearchProductsInput!) {
    searchProducts(input: $input) {
      items {
        id
        name
        image
        unitPrice
        discountedPrice
        minQuantity
        unitType
        createdAt
        rating
        averageRating
        wtxApprovedFarm
        wtxApprovedSeller
        productCategoryName
        productSubCategoryName
      }
      lastKey
      success
      message
      totalCount
      pagination {
        lastEvaluatedKey
        totalCount
        hasMore
      }
    }
  }
`;

export const TopRankings = gql`
  query TopRankingProducts($categoryId: String, $isCallFromHome: Boolean) {
    topRankingProducts(
      categoryId: $categoryId
      isCallFromHome: $isCallFromHome
    ) {
      items {
        subcategoryId
        subcategoryName
        categoryId
        categoryName
        products {
          id
          name
          image
          unitPrice
          discountedPrice
          minQuantity
          unitType
          createdAt
          rating
          averageRating
          wtxApprovedFarm
          wtxApprovedSeller
          productCategoryName
          productSubCategoryName
        }
      }
      categoryList {
        categoryId
        categoryName
      }
      success
      message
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
// Secondary market
export const SECONDARY_PRODUCT_LIST = gql`
  query SecondaryProductList($filter: ProductFilterInput) {
    secondaryProductList(filter: $filter) {
      success
      message
      data {
        id
        productName
        description
        price
        orderType
        auctionDetails {
          startTime
          endTime
          startingBid
        }
        fixedPriceDetails {
          price
          availableUntil
        }
        unit
        sku
        brand
        productType
        shelfLife
        variety
        poDetails {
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
              contactName
              contactPhone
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
            addressLableName
            contactName
            email
            phoneNumber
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
            addressLableName
            contactName
            email
            phoneNumber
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
            mintedAt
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
        highestBid
        highestBidderId
        highestBidderName
        lastBidAt
        createdBy
        country
        totalView
        buyerDetails {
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
        }
        sellerDetails {
          id
          businessName
          email
          phone
          rating
          logo
          verified
        }
        preferredVendorLocations
        estimatedPreparationTime
        expiresIn
        expiryDate
        listedPrice
        quantity
        categoryId
      }
      totalCount
    }
  }
`;

export const SECONDARY_PRODUCT_DETAIL = gql`
  query SecondaryProductDetails($secondaryProductDetailsId: ID!) {
    secondaryProductDetails(id: $secondaryProductDetailsId) {
      success
      message
      data {
        id
        productName
        description
        price
        orderType
        auctionDetails {
          startTime
          endTime
          startingBid
        }
        fixedPriceDetails {
          price
          availableUntil
        }
        unit
        sku
        brand
        productType
        shelfLife
        variety
        poDetails {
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
              contactName
              contactPhone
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
            addressLableName
            contactName
            email
            phoneNumber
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
            addressLableName
            contactName
            email
            phoneNumber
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
            mintedAt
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
          livestockTransportDetails {
            animalType
            species
            breed
            headcount
            avgWeightPerAnimal
            transportType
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
          livestockData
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
          estimatedPreparationTime
          estimateTime
          quotationDate
          acceptedDate
          buyerAcceptedDate
          productQuotePrice
          ppdImage
          paymentMode
          paymentDate
          furtherNegotiationPossible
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
          poType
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
          mainOrderId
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
        highestBid
        highestBidderId
        highestBidderName
        lastBidAt
        createdBy
        country
        totalView
        buyerDetails {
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
        sellerDetails {
          id
          businessName
          email
          phone
          rating
          logo
          verified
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
        }
        preferredVendorLocations
        estimatedPreparationTime
        expiresIn
        expiryDate
        listedPrice
        quantity
        categoryId
        subCategoryId
        productImages
        livestockData
        aitPurchaseFlow {
          requestId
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
        }
      }
    }
  }
`;

// AKSHAY QUERIES STARTS HERE
export const GET_PRODUCT_CATEGORY = gql`
  query GetProduct($getProductId: String!) {
    getProduct(id: $getProductId) {
      data {
        id
        name
        description
        image
        images {
          url
          name
          type
        }
        documents {
          url
          name
          type
        }
        unitPrice
        discountedPrice
        minQuantity
        unitType
        productType
        attributes
        active
        deleted
        taxExempt
        keywords
        rating
        stock
        sellerId
        farmId
        productSubCategoryId
        productCategoryId
        createdAt
        updatedAt
        productCategory {
          name
        }
        productSubCategory {
          name
        }
        seller {
          id
          image
          verified
          registrationInformation {
            businessName
          }
          additionalBusinessInformation {
            businessPhone
            businessEmailId
            companyWebsite
          }
        }
        feedbacks {
          id
          comment
          createdAt
          media {
            url
            name
            type
          }
          rating
          buyer {
            fullName
            image
            address {
              country
            }
          }
          buyerId
        }
        farm {
          id
          description
          farmName
          sellerId
          location {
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
          contactInfo {
            phone
            email
          }
        }
        moreProducts {
          id
          name
          image
          unitPrice
          discountedPrice
          minQuantity
          unitType
          createdAt
          rating
        }
      }
      success
      message
    }
  }
`;

export const PRODUCT_SUBCATEGORIES_BY_PRODUCT_CATEGORY_ID = gql`
  query ProductSubCategoriesByProductCategoryId($productCategoryId: String!) {
    productSubCategoriesByProductCategoryId(
      productCategoryId: $productCategoryId
    ) {
      items {
        sort
        active
        image
        id
        createdAt
        name
        productCategoryId
        updatedAt
      }
      message
      success
    }
  }
`;

export const GET_SELLER = gql`
  query GetSeller($getSellerId: String!) {
    getSeller(id: $getSellerId) {
      success
      message
      data {
        website
        verified
        updatedAt
        taxId
        rating
        profile
        phone
        name
        images
        image
        id
        email
        documents
        address
        bank
      }
    }
  }
`;

export const GET_PRODUCT_SUBCATEGORY = gql`
  query GetProductSubCategory($getProductSubCategoryId: String!) {
    getProductSubCategory(id: $getProductSubCategoryId) {
      data {
        active
        createdAt
        id
        image
        name
        updatedAt
        sort
        productCategoryId
        productCategory {
          active
          createdAt
          id
          image
          name
          updatedAt
          sort
          productType
        }
        products {
          id
          code
          name
          description
          image
          images {
            url
            name
            type
          }
          documents {
            url
            name
            type
          }
          discountedPrice
          unitPrice
          minQuantity
          unitType
          taxCategoryId
          attributes
          active
          verified
          taxExempt
          keywords
          rating
          stock
          sellerId
          farmId
          productSubCategoryId
          productCategoryId
          createdAt
          updatedAt
        }
      }
      message
      success
    }
  }
`;

export const LIST_PRODUCT_CATEGORIES = gql`
  query ListProductCategories($input: ProductCategoriesListInput!) {
    listProductCategories(input: $input) {
      success
      message
      items {
        active
        createdAt
        id
        image
        name
        updatedAt
        sort
        productType
        productSubCategories {
          active
          createdAt
          id
          image
          name
          updatedAt
          sort
          productCategoryId
        }
        products {
          id
          code
          name
          description
          image
          images {
            url
            name
            type
          }
          documents {
            url
            name
            type
          }
          discountedPrice
          unitPrice
          minQuantity
          unitType
          attributes
          active
          verified
          keywords
          rating
          stock
          sellerId
          farmId
          productSubCategoryId
          productCategoryId
          createdAt
          updatedAt
        }
      }
      __typename
    }
  }
`;

export const GET_PRODUCTS = gql`
  query GetProduct($getProductId: String!) {
    getProduct(id: $getProductId) {
      data {
        id
        name
        description
        image
        images {
          url
          name
          type
        }
        documents {
          url
          name
          type
        }
        unitPrice
        discountedPrice
        minQuantity
        unitType
        productType
        attributes
        active
        deleted
        taxExempt
        keywords
        rating
        stock
        sellerId
        farmId
        productSubCategoryId
        productCategoryId
        createdAt
        updatedAt
        productCategory {
          name
        }
        productSubCategory {
          name
        }
        seller {
          id
          image
          verified
          registrationInformation {
            businessName
          }
          additionalBusinessInformation {
            businessPhone
            businessEmailId
            companyWebsite
          }
        }
        feedbacks {
          id
          comment
          createdAt
          media {
            url
            name
            type
          }
          rating
          buyer {
            fullName
            image
            address {
              country
            }
          }
          buyerId
        }
        farm {
          id
          description
          farmName
          sellerId
          location {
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
          contactInfo {
            phone
            email
          }
        }
        moreProducts {
          id
          name
          image
          unitPrice
          discountedPrice
          minQuantity
          unitType
          createdAt
          rating
        }
      }
      success
      message
    }
  }
`;

export const GET_BUYER_BY_USERID = gql`
  query BuyerUsersByUserId($userId: String!) {
    buyerUsersByUserId(userId: $userId) {
      success
      message
      items {
        user {
          role
          photo
          phone
          name
          id
          email
          deleted
        }
      }
    }
  }
`;

export const UPDATE_BUYER = gql`
  mutation UpdateBuyer($input: BuyerUpdateInput!) {
    updateBuyer(input: $input) {
      data {
        updatedAt
        id
        email
        image
        name
        phone
      }
      message
      success
    }
  }
`;

export const PRODUCTS_BY_SELLER_ID = gql`
  query ProductsBySellerId($input: ProductBySellerIdInput!) {
    productsBySellerId(input: $input) {
      items {
        id
        code
        name
        description
        image
        images {
          url
          name
          desc
          type
        }
        documents {
          url
          name
          desc
          type
        }
        discountedPrice
        unitPrice
        minQuantity
        unitType
        taxCategoryId
        attributes
        active
        verified
        taxExempt
        keywords
        rating
        stock
        sellerId
        farmId
        productSubCategoryId
        productSubCategoryName
        productCategoryId
        productCategoryName
        createdAt
        updatedAt
        wtxApprovedFarm
        wtxApprovedSeller
        farmAddress {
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
      success
      message
    }
  }
`;

export const PAYMENTS_BY_PAYMENT_INTENT_ID = gql`
  query PaymentsByPaymentIntentId($input: PaymentsByPaymentIntentInput!) {
    paymentsByPaymentIntentId(input: $input) {
      success
      message
      items {
        id
        orders {
          id
          items
        }
      }
    }
  }
`;

export const SEARCH_ORDER = gql`
  query SearchOrders($input: OrdersListInput!) {
    searchOrders(input: $input) {
      success
      message
      items {
        total
        orderStatus
        buyerId
        id
        fedexChildOrderMeta
        createdAt
        items
      }
    }
  }
`;

export const SEARCH_CHATS = gql`
  query SearchChats($input: SearchChatInput!) {
    searchChats(input: $input) {
      items {
        buyerId
        chatMessageId
        updatedAt
        sellerId
        seller {
          id
          image
          name
        }
        id
        createdAt
      }
      message
      success
      total
    }
  }
`;

export const SEARCH_MESSAGES = gql`
  query ExampleQuery($input: SearchMessageInput!) {
    searchMessages(input: $input) {
      items {
        id
        chatId
        sellerId
        buyerId
        senderReceiver
        content
        media {
          name
          url
          __typename
        }
        readBy
        createdAt
        updatedAt
        messageParentMessageId
        messageSenderId
        mentionedPOs
        mentionedRFQs
      }
      message
      success
      total
    }
  }
`;

// AKSHAY QUERIES ENDS HERE

export const GET_ORDER = gql`
  query SearchOrders($input: OrdersListInput!) {
    searchOrders(input: $input) {
      success
      message
      items {
        id
        fedexChildOrderMeta
        title
        notes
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
        }
        labelData
        easyPostShipment
        easyPostShipmentStatus
        easyPostClaim
        easyPostClaimStatus
        transxOrders
        transxOrderDetails
        sellerOrderDetails
      }
      pagination {
        lastEvaluatedKey
        totalCount
        hasMore
      }
    }
  }
`;

export const GET_TRANSACTION = gql`
  query PaymentsByBuyerId($input: PaymentByBuyerIdInput!) {
    paymentsByBuyerId(input: $input) {
      success
      message
      items {
        currency
        amount
        status
        createdAt
        userId
        id
      }
    }
  }
`;

export const TOP_RANKING_PRODUCT_BY_SUB_CATEGORY = gql`
  query TopRankingProductsBySubCategory($subCategoryId: String!) {
    topRankingProductsBySubCategory(subCategoryId: $subCategoryId) {
      data {
        products {
          name
          image
          unitPrice
          discountedPrice
          rating
          minQuantity
          id
          createdAt
          unitType
        }
        subcategoryId
        subcategoryName
      }
    }
  }
`;

export const BROWSING_HISTORY = gql`
  query Items {
    getRecentlyViewedProducts {
      items {
        id
        name
        unitPrice
        discountedPrice
        minQuantity
        rating
        unitType
        image
        createdAt
        productCategoryName
        productSubCategoryName
      }
      message
      success
    }
  }
`;

export const GET_RECOMMENDED_PRODUCTS = gql`
  query Items {
    getRecommendedProducts {
      items {
        createdAt
        discountedPrice
        id
        unitPrice
        discountedPrice
        minQuantity
        name
        rating
        unitType
        image
      }
      message
      success
    }
  }
`;

export const LIST_PRODUCTS = gql`
  query Items($input: ListProductInput!) {
    listProducts(input: $input) {
      items {
        country
        createdAt
        id
        image
        images {
          name
          url
        }
        unitPrice
        discountedPrice
        minQuantity
        name
        sellerId
        rating
        sellerName
        unitType
      }
      message
      success
    }
  }
`;

export const GET_PRODUCT = gql`
  query GetProduct($getProductId: String!) {
    getProduct(id: $getProductId) {
      data {
        id
        name
        description
        image
        images {
          url
          name
          desc
          type
        }
        documents {
          url
          name
          desc
          type
        }
        unitPrice
        discountedPrice
        minQuantity
        unitType
        productType
        attributes
        active
        deleted
        taxExempt
        keywords
        rating
        stock
        sellerId
        farmId
        productSubCategoryId
        productCategoryId
        createdAt
        updatedAt
        productCategory {
          name
        }
        productSubCategory {
          name
        }
        seller {
          id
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
          }
          businessName
          country
          createdAt
          documents {
            id
            desc
            name
            type
            url
          }
          email
          fullName
          images {
            id
            desc
            name
            type
            url
          }
          onboardedStatus
          phoneNo
          registeredEmail
          registrationInformation {
            businessName
            businessRegistrationNo
            city
            country
            state
            street
            zipcode
          }
          representativeInformation {
            email
            fullName
            identityDocumentNo
            position
          }
          taxInformation {
            vatGstApplicable
            vatGstRegistrationNo
          }
          usdaNumber
          userStatus
          image
          kyc {
            verification_url
            reference
            status
            retries
            event
            timestamp
          }
          step1Data {
            usdaNumber
            registeredBusinessName
            addressLine
            country
            provinceState
            city
            zipPostalCode
            addresses {
              addressLine
              city
              provinceState
              country
              zipPostalCode
              label
            }
            businessAssociationNumber
            serviceProvidedIn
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
              name
              desc
              type
            }
            additionalCertifications {
              url
              name
              desc
              type
            }
            companyLogo {
              url
              name
              desc
              type
            }
            companyImagesVideos {
              url
              name
              desc
              type
            }
            awardsRecognition {
              url
              name
              desc
              type
            }
          }
          isStoreFrontEnabled
          rating
          reviewCount
          wtxApprovedSeller
        }
        feedbacks {
          id
          comment
          createdAt
          media {
            url
            name
            desc
            type
          }
          rating
          buyer {
            fullName
            image
            address {
              country
            }
          }
          buyerId
        }
        farm {
          id
          description
          farmName
          sellerId
          location {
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
          contactInfo {
            personName
            emailAddress
            phoneNumber
            companyName
            phone
            email
          }
          image
          wtxApprovedFarm
        }
        moreProducts {
          id
          name
          image
          unitPrice
          discountedPrice
          minQuantity
          unitType
          productType
          stock
          createdAt
          rating
          averageRating
          wtxApprovedFarm
          wtxApprovedSeller
          productCategoryName
          productSubCategoryName
        }
        sampleUnit
        sampleAvailability
        sampleQuantityMax
        samplePricePerPiece
        sampleDescription
        aiPromptManagement
        storageTypeName
        isFutureHarvest
        futureHarvestStatus
        futureHarvestDateRange {
          startDate
          endDate
        }
        wtxApprovedFarm
        wtxApprovedSeller
        pickupTime
        livestockWeight
        livestockAge
        livestockGender
        livestockIntendedUse
        vaccinationStatus
        vetCheckDate
        healthCondition
        healthCertificates
        pickupWindow
        loadingFacility
        holdingPen
        specialHandling
        farmName
        farmLocation {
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
      success
      message
    }
  }
`;

export const GET_SELLER_DETAILS = gql`
  query GetFarmSeller($farmId: String!) {
    getFarmSeller(farmId: $farmId) {
      data {
        id
        description
        farmName
        sellerId
        location {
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
        contactInfo {
          phone
          email
        }
        seller {
          id
          aboutYouInformation {
            email
            fullName
            identityDocumentNo
            position
          }
          additionalBusinessInformation {
            aboutCompany
            additionalCertificate
            businessEmailId
            businessPhone
            certificateNo
            companyWebsite
            typeOfBusiness
            typeOfIndustry
          }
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
          }
          businessName
          country
          createdAt
          documents {
            id
            desc
            name
            type
            url
          }
          email
          fullName
          images {
            id
            desc
            name
            type
            url
          }
          legalRepresentation
          onboardedStatus
          phoneNo
          registeredEmail
          registrationInformation {
            businessName
            businessRegistrationNo
            city
            country
            state
            street
            zipcode
          }
          representativeInformation {
            email
            fullName
            identityDocumentNo
            position
          }
          taxInformation {
            vatGstApplicable
            vatGstRegistrationNo
          }
          updatedAt
          usdaNumber
          userStatus
          website
          image
          bankName
          accountHolderName
          accountNumber
          routingNumber
          generatedFromPPD
          zendeskUserId
          kyc {
            verification_url
            reference
            status
            retries
            event
            timestamp
          }
          payxAccountId
          refreshAccessToken
          usdaSignUp
          isAccountAdded
          currentOnboardingStep
          step1Completed
          step2Completed
          step3Completed
          step1Data {
            usdaNumber
            registeredBusinessName
            addressLine
            country
            provinceState
            city
            zipPostalCode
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
              name
              desc
              type
            }
            additionalCertifications {
              url
              name
              desc
              type
            }
            companyLogo {
              url
              name
              desc
              type
            }
            companyImagesVideos {
              url
              name
              desc
              type
            }
            awardsRecognition {
              url
              name
              desc
              type
            }
          }
          farms {
            id
            description
            farmName
            sellerId
            location {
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
            contactInfo {
              phone
              email
            }
          }
        }
      }
      success
      message
    }
  }
`;

export const GET_PROFILE_INFO = gql`
  query GetBuyer($getBuyerId: String!) {
    getBuyer(id: $getBuyerId) {
      data {
        fullName
        phone
        email
        country
        image
        businessName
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
        businessDescription
        businessType
        otherBusinessType
        categories
        categoryIds
        mainMarket
        onboardedStatus
        active
        verified
        deleted
        createdAt
        updatedAt
        zendeskUserId
        payxAccountId
        refreshAccessToken
        payxAccounts {
          payxAccount
          token
          tokenExpiredIn
          refreshAccessToken
          refreshTokenExpiresIn
          isPayxAccountLink
          email
        }
        isAccountAdded
        isSocialSignedUp
        averageRating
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
      }
      success
      message
    }
  }
`;

export const GET_ORDERS = gql`
  query SearchOrders($input: OrdersListInput!) {
    searchOrders(input: $input) {
      success
      message
      items {
        id
        fedexChildOrderMeta
        title
        notes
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
        }
        labelData
        easyPostShipment
        easyPostShipmentStatus
        easyPostClaim
        easyPostClaimStatus
        transxOrders
        transxOrderDetails
        sellerOrderDetails
      }
      pagination {
        lastEvaluatedKey
        totalCount
        hasMore
      }
    }
  }
`;

export const GET_ORDER_DETAILS = gql`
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
            contactName
            contactPhone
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
          # image not available for seller on SellerOrder type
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
          addressLableName
          contactName
          email
          phoneNumber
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
          addressLableName
          contactName
          email
          phoneNumber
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
          mintedAt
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
        estimatedPreparationTime
        estimateTime
        quotationDate
        acceptedDate
        buyerAcceptedDate
        productQuotePrice
        ppdImage
        paymentMode
        paymentDate
        furtherNegotiationPossible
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
        poType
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
        fedexChildOrderMeta
        fedexTranxOrder
        mainOrderId
      }
    }
  }
`;

export const SECONDARY_ORDER_HISTORY_LIST = gql`
  query SecondaryOrderHistory($filter: ProductFilterInput) {
    SecondaryOrderHistory(filter: $filter) {
      success
      message
      data {
        createdBy
        productName
        orderId
        description
        price
        unit
        sku
        brand
        productType
        shelfLife
        variety
        orderType
        auctionDetails {
          startTime
          endTime
          startingBid
        }
        fixedPriceDetails {
          price
          availableUntil
        }
        poDetails {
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
            addressLableName
            contactName
            email
            phoneNumber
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
            addressLableName
            contactName
            email
            phoneNumber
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
            mintedAt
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
        createdAt
        updatedAt
        status
        bidData {
          bidPrice
          createdBy
          createdAt
        }
        highestBid
        highestBidderId
        highestBidderName
        lastBidAt
        id
        totalAmount
        dsrFees
        estimatedPreparationTime
        expiresIn
        expiryDate
        listedPrice
        quantity
        categoryId
        totalView
      }
      totalCount
    }
  }
`;
export const SECONDARY_ORDER_DETAIL = gql`
  query SecondaryOrderDetailsForBuyer($secondaryOrderDetailsForBuyerId: ID!) {
    SecondaryOrderDetailsForBuyer(id: $secondaryOrderDetailsForBuyerId) {
      message
      success
      data {
        createdBy
        productName
        orderId
        description
        price
        unit
        sku
        brand
        productType
        shelfLife
        variety
        orderType
        auctionDetails {
          startTime
          endTime
          startingBid
        }
        fixedPriceDetails {
          price
          availableUntil
        }
        poDetails {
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
          livestockTransportDetails {
            animalType
            species
            breed
            headcount
            avgWeightPerAnimal
            transportType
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
            mintedAt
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
          livestockData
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
          estimatedPreparationTime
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
        createdAt
        updatedAt
        status
        bidData {
          bidPrice
          createdBy
          createdAt
        }
        highestBid
        highestBidderId
        highestBidderName
        lastBidAt
        id
        totalAmount
        dsrFees
        estimatedPreparationTime
        expiresIn
        expiryDate
        listedPrice
        quantity
        categoryId
        subCategoryId
        totalView
        productImages
      }
    }
  }
`;
export const DELETE_SECONDARY_ORDER = gql`
  mutation DeleteOrder($deleteOrderId: ID!) {
    deleteOrder(id: $deleteOrderId) {
      success
      message
    }
  }
`;
export const TRACK_MARKETPLACE_ORDER_VIEW = gql`
  mutation TrackMarketplaceOrderView($orderId: ID!) {
    trackMarketplaceOrderView(orderId: $orderId) {
      success
      message
      data {
        totalView
        viewed
      }
    }
  }
`;
export const GENERATE_LABEL = gql`
  query GenerateLabel($poId: String!) {
    generateLabel(poId: $poId) {
      message
      success
      labelUrl
    }
  }
`;

// remove later - replaced with elastic search
export const BUYER_GET_RFQ_LIST = gql`
  query SearchRFQ($input: SearchRFQInput!) {
    searchRFQ(input: $input) {
      items {
        id
        openRFQ
        active
        status
        expiryDate
        createdAt
        updatedAt
        stage
        reason
        updateType
        productName
        quantity
        unit
        minOrderQuantity
        productUnitPrice
        sellerName
        sellerPoId
        ppdRFQId
        ppdPoId
        poId
        logisticsRFQId
        logisticsPoId
        averageRating
        quote {
          id
          productId
          productName
          productQuotePrice
          HSNCode
          categoryId
          subCategoryId
          category {
            name
          }
          subCategory {
            name
          }
          overallPrice
          sellerName
          estimateTime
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
          additionalNotes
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
          quoteStatus
          newQuote
          quoteUpdated
          sellerId
          sellerImage {
            image
          }
          ppdName
          ppdId
          ppdImage {
            image
          }
          furtherNegotiationPossible
          isLogisticAssign
          canApplyForLogistic
          productImage
          productExtraImage {
            url
            name
            type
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
          transxId
          transxName
          transxImage {
            image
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
          }
        }
        isSampleOrder
      }
      success
      message
      lastKey
    }
  }
`;
export const SEARCH_PRODUCT_LIST_DATA = gql`
  query Items($input: ListProductInput!) {
    listProducts(input: $input) {
      items {
        id
        name
        image
        unitPrice
        discountedPrice
        minQuantity
        unitType
        createdAt
        rating
        images {
          url
          name
          type
        }
        sellerName
        sellerId
        country
      }
      lastKey
      message
      success
    }
  }
`;
export const GET_RAISED_RFQ_DETAIL = gql`
  query GetRFQDetails($input: GetRFQDetailsInput!) {
    getRFQDetails(input: $input) {
      data {
        id
        createdAt
        integrityTracker
        livestockData
        productId
        productName
        productImage
        sellerName
        minOrderQuantity
        quantity
        productUnitPrice
        unit
        categoryId
        subCategoryId
        category {
          name
        }
        subCategory {
          name
        }
        HSNCode
        additionalNotes
        estimateTime
        expiryDate
        detailRequirements
        attachments {
          url
          name
          type
        }
        quoteId
        quote {
          id
          productId
          productName
          productQuotePrice
          HSNCode
          categoryId
          subCategoryId
          sellerId
          sellerImage {
            image
          }
          sellerName
          ppdId
          ppdName
          ppdImage {
            image
          }
          category {
            name
          }
          subCategory {
            name
          }
          overallPrice
          estimateTime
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
          additionalNotes
          packageDimensions {
            boxCount
            height
            length
            weight
            width
            measurementUnit
            unit
          }
        }
        isSampleOrder
        sampleAvailability
        sampleQuantityMax
        samplePricePerPiece
        sampleDescription
        customizationDetails {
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
export const GET_ONGOING_RFQ_DETAIL = gql`
  query Data($input: GetRFQDetailsInput!) {
    getRFQDetails(input: $input) {
      data {
        isBankAdded
        futureHarvestDateRange {
          startDate
          endDate
        }
        futureHarvestStatus
        sellerBankAccountAdded
        sellerPlaidAccountAdded
        isFutureHarvest
        productExtraImage {
          name
          type
          url
        }
        country
        HSNCode
        additionalNotes
        attachments {
          name
          type
          url
        }
        category {
          name
        }

        categoryId
        createdAt
        detailRequirements
        expectedDeliveryDate
        unit
        livestockData
        subCategoryId
        subCategory {
          name
        }
        preferredLocation
        sellerName
        quote {
          id
          productId
          productName
          rank
          productScore
          deliveryScore
          priceScore
          totalScore
          quantityScore
          notesScore
          estimateTimeScore
          productQuotePrice
          HSNCode
          categoryId
          subCategoryId
          category {
            name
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
          subCategory {
            name
          }
          overallPrice
          sellerName
          estimateTime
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
          additionalNotes
          packageDimensions {
            boxCount
            height
            length
            weight
            width
            measurementUnit
            unit
          }
          quoteStatus
          newQuote
          quoteUpdated
          sellerId
          sellerImage {
            image
          }
          ppdName
          ppdId
          ppdImage {
            image
          }
          furtherNegotiationPossible
        }
        estimateTime
        expiryDate
        id
        integrityTracker
        minOrderQuantity
        productId
        productImage
        productName
        productUnitPrice
        quantity
        quoteId
        isSampleOrder
        sampleAvailability
        sampleQuantityMax
        samplePricePerPiece
        sampleDescription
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
export const GET_ONGOING_OPEN_RFQ_QUOTE = gql`
  query GetQuotesRFQ($input: GetQuotesRFQInput!) {
    getQuotesRFQ(input: $input) {
      items {
        id
        sellerName
        rank
        productScore
        deliveryScore
        priceScore
        totalScore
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
        averageRating
        overallPrice
        createdAt
        sellerVerified
        newQuote
        quoteUpdated
        quoteStatus
        transxName
        transxId
        transxImage {
          image
        }
        averageRating
        isSampleOrder
      }
      success
      message
    }
  }
`;
export const ACCEPTED_SELLER_RFQ_PURCHASE_DETAIL = gql`
  query GetPoById($poId: String!) {
    getPoById(poId: $poId) {
      success
      message
      data {
        isFutureHarvest
        futureHarvestStatus
        futureHarvestDateRange {
          startDate
          endDate
        }
        id
        poType
        rfqType
        isBST
        bstPOId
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
          phone
          pickupDate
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
          phone
        }
        item {
          id
          name
          HSNCode
          image
          extraImage {
            url
            name
            type
          }
          price
          unit
          quantity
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
        ppd {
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
          phone
          pickupDate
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
          phone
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
        total
        paymentMethod
        integrityTracker
        packageDimensions {
          boxCount
          height
          length
          weight
          width
          measurementUnit
          unit
        }
        notes
        pickupDate
        ppdAttachments {
          url
          name
          type
        }
        sellerNotes
        ppdNotes
        additionalRequiredProduct {
          productId
          name
          HSNCode
          image
          isSellerOrderRequired
          price
          unit
          quantity
          sellerPoId
          seller
          orderStatus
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
        }
        transXOrderType
        transx {
          id
          fullName
          businessName
          address {
            addressLine1
            country
            zipCode
            addressLine2
            state
            city
            phone
          }
          phone
          email
        }
        transxPo {
          rfqId
          quoteId
          ppdPOId
          transXOrderId
        }
        transxNotes
        additionalDetails {
          paymentId
          packageDimensions {
            unit
            boxCount
            length
            width
            weight
            measurementUnit
            height
          }
          buyer {
            fullName
            phone
            email
          }
          sellerNotes
          currentLocationStatus
          buyerId
          pickupDate
          poType
          changeLog {
            orderStatus
            message
            userId
            timestamp
          }
          subTotal
          sellerId
          notes
          id
          integrityTracker
          rfqType
          seller {
            businessName
            phone
            email
          }
          orderStatus
          trackerData {
            boxesPerPallet
            pallets
            trackerCost
            trackerOrderStatus
            trackerRequired
            trackerPerPallet
            isPayed
          }
          total
          createdAt
          item {
            extraImage {
              name
              id
              type
              url
            }
            image
            unit
            quantity
            price
            name
            id
            farmId
            HSNCode
          }
          sellerPo {
            date
            poId
            quoteId
            rfqId
          }
          nftDetails {
            nftHash
            tokenId
            holderId
            nftHolder
            mintedAt
          }
          updatedAt
          taxTotal
          deliveryAddress {
            addressLine1
            country
            zipCode
            addressLine2
            state
            city
            phone
          }
          paymentMethod
          pickupAddress {
            addressLine1
            country
            zipCode
            addressLine2
            state
            city
            phone
          }
          estimatePrice
          estimateTime
        }
        shipmentDetails {
          trackingNumber
          trackingLink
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
        }
        isSampleOrder
        customizationDetails {
          id
          name
          type
          url
        }
        trackerFee
        paymentFees
      }
    }
  }
`;
export const GET_RFQ_PPD_QUOTE_DETAIL = gql`
  query GetPPDRFQDetails($input: GetPPDRFQDetailsInput!) {
    getPPDRFQDetails(input: $input) {
      data {
        companyLogo
        isBankAdded
        productName
        ppdBankAccountAdded
        ppdPlaidAccountAdded
        country
        createdAt
        unit
        quantity
        expiryDate
        overallPrice
        additionalNotes
        attachments {
          url
          name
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
        }
        packageDimensions {
          boxCount
          height
          length
          weight
          width
          measurementUnit
          unit
        }
        sellerPoId
        quote {
          estimateTime
          overallPrice
          rank
          productScore
          deliveryScore
          priceScore
          totalScore
          quantityScore
          notesScore
          estimateTimeScore
          additionalNotes
          ppdName
          ppdId
          ppdImage {
            image
          }
          furtherNegotiationPossible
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
          }
        }
      }
      success
      message
    }
  }
`;
export const GET_RFQ_TRANSX_DETAIL = gql`
  query GetTransxRFQDetails($input: GetPPDRFQDetailsInput!) {
    getTransxRFQDetails(input: $input) {
      data {
        isBankAdded
        transxBankAccountAdded
        transxPlaidAccountAdded
        productName
        country
        PackageDimesions {
          boxCount
          height
          length
          weight
          width
          measurementUnit
          unit
          dimensionUnit
        }
        expiryDate
        estimateTime
        integrityTracker
        ppdPoId
        exceptedAmount
        deliveryAddress {
          addressLine1
          country
          zipCode
          addressLine2
          state
          city
          phone
          contactName
          contactPhone
        }
        pickupAddress {
          addressLine1
          country
          zipCode
          addressLine2
          state
          city
          phone
        }
        isBST
        bstPOId
        deliveryData {
          deliveryAddress {
            addressLine1
            addressLine2
            city
            state
            country
            zipCode
            contactName
            contactPhone
          }
          PackageDimesions {
            boxCount
            height
            length
            weight
            width
            measurementUnit
            unit
          }
        }
        transportedBy
        overallPrice
        additionalNotes
        attachments {
          url
          name
          type
        }
        expectedPrice
        ppdPOId
        quote {
          estimateTime
          overallPrice
          additionalNotes
          ppdName
          deliveryScore
          priceScore
          totalScore
          quantityScore
          notesScore
          estimateTimeScore
          productScore
          estimatedTime
          ppdId
          ppdImage {
            image
          }
          furtherNegotiationPossible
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
        }
      }
    }
  }
`;
export const GET_TRANSX_QUOTE_DETAIL = gql`
  query QuotationDetails($input: GetOuotedetailsByIdInput!) {
    QuotationDetails(input: $input) {
      success
      message
      data {
        TransxInfo {
          id
          fullName
          address {
            addressLine1
            country
            zipCode
            addressLine2
            state
            city
            phone
          }
          phone
          email
        }
        subOrdersData {
          paymentId
          packageDimensions {
            unit
            boxCount
            length
            width
            weight
            measurementUnit
            height
          }
          sellerNotes
          currentLocationStatus
          buyerId
          pickupDate
          poType
          changeLog {
            orderStatus
            message
            userId
            timestamp
          }
          subTotal
          sellerId
          notes
          id
          integrityTracker
          rfqType
          orderStatus
          total
          createdAt
          item {
            extraImage {
              name
              id
              type
              url
            }
            image
            unit
            quantity
            price
            name
            id
            farmId
            HSNCode
          }
          updatedAt
          taxTotal
          deliveryAddress {
            addressLine1
            country
            zipCode
            addressLine2
            state
            city
            phone
          }
          paymentMethod
          pickupAddress {
            addressLine1
            country
            zipCode
            addressLine2
            state
            city
            phone
          }
          estimatePrice
          estimateTime
        }
      }
    }
  }
`;
export const RAISE_OPEN_RFQ = gql`
  mutation CreateOpenRFQ($input: CreateOpenRFQInput!) {
    createOpenRFQ(input: $input) {
      message
      rfqId
      success
      isBankAdded
    }
  }
`;

export const GET_CHATS = gql`
  query SearchChats {
    searchChats {
      success
      message
      items {
        id
        sellerId
        ppdId
        transxId
        updatedAt
        chatMessageId
        muted {
          buyer
          seller
          ppd
          transx
        }
        unreadCount {
          buyer
          seller
          ppd
          transx
        }
        receiverUser {
          fullName
          image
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
            name
            type
          }
          readBy {
            buyer
            seller
            ppd
            transx
          }
          createdAt
          updatedAt
          sender
          mentionedRFQs {
            id
            type
          }
          mentionedPOs {
            id
            type
          }
        }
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
          name
          type
        }
        readBy {
          buyer
          seller
          ppd
          transx
        }
        createdAt
        updatedAt
        sender
        mentionedRFQs {
          id
          type
        }
        mentionedPOs {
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
  query MentionPO($chatId: String!, $limit: Int, $skip: Int) {
    mentionPO(chatId: $chatId, limit: $limit, skip: $skip) {
      items {
        id
        productImage
        productName
        quantity
        unit
        rfqType
        poType
        quoteId
      }
      message
      success
      pagination {
        lastEvaluatedKey
        totalCount
        hasMore
        skip
        limit
      }
    }
  }
`;
// Un-paginated. chat-message.tsx still needs the whole list to resolve a mentioned
// RFQ's quoteId on redirection, so this one must stay as-is - the modal uses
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
        quoteId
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
        quoteId
        poType
        rfqType
      }
      success
      message
      pagination {
        lastEvaluatedKey
        totalCount
        hasMore
        skip
        limit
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

export const GET_DASHBOARD_DATA = gql`
  query Data {
    getDashboard {
      data {
        invitedRFQs
        ongoingRFQs
        acceptedRFQs
        poRecived
        unreadMessages
        orders {
          id
          item {
            name
          }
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
          sellerPo {
            rfqId
            quoteId
            date
            poId
          }
          transportedBy
          total
          createdAt
          orderStatus
        }
      }
    }
  }
`;

export const GET_TRANSACTIONS = gql`
  query GetTransactions(
    $searchId: String
    $sortBy: String
    $transactionStatus: PaymentStatusKey
    $skip: Int
    $limit: Int
  ) {
    getTransactions(
      searchId: $searchId
      sortBy: $sortBy
      transactionStatus: $transactionStatus
      skip: $skip
      limit: $limit
    ) {
      success
      message
      items {
        orderId
        amount
        currency
        transactionStatus
        createdAt
        id
        referenceId
        image
        paymentBy
      }
      pagination {
        lastEvaluatedKey
        totalCount
        hasMore
      }
    }
  }
`;
export const GET_TRANSACTIONS_DETAIL = gql`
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
        paymentFlow
        paymentBy
        payoutStatus
        payOutData {
          payoutDate
          accountDetails
          fullName
          email
          payoutTransactionId
        }
        fees
        trackerFee
      }
    }
  }
`;
export const GET_NOTIFICATIONS = gql`
  query ListNotifications {
    listNotifications {
      message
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
      unreadCount
    }
  }
`;
export const READ_NOTIFICATION = gql`
  mutation MarkNotificationAsRead($index: String) {
    markNotificationAsRead(index: $index) {
      message
      success
    }
  }
`;
export const GET_UNREAD_COUNT = gql`
  query UnreadCount {
    unreadCount {
      message
      success
      total
    }
  }
`;
export const LOGOUTFCMTOEKN = gql`
  mutation DeleteUserDevice($deleteUserDeviceId: String!) {
    deleteUserDevice(id: $deleteUserDeviceId) {
      message
      success
    }
  }
`;
// ship engine
export const VIEW_RFQ_ORDER_HISTORY = gql`
  query ViewOrderHistory($viewOrderHistoryId: String!) {
    viewOrderHistory(id: $viewOrderHistoryId) {
      data {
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
      }
      message
      success
    }
  }
`;

export const GET_BUYER_TRACK_ORDER = gql`
  query Data($orderId: String!) {
    getOrderTracking(orderId: $orderId) {
      data {
        orderStatus
        estimatedDeliveryDate
        integrityTracker
        isPPD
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
          alert
        }
        alertCount
        maxTemp
        minTemp
      }
    }
  }
`;
export const SET_TEMPERATURE_ALERT = gql`
  mutation SetAlert($input: SetAlertInput!) {
    setAlert(input: $input) {
      message
      success
    }
  }
`;

export const GET_AIR_PRICE_COMPARISON_ALL_LISTS = gql`
  query GetAirPriceComparisonAllLists(
    $input: AirPriceComparisonAllListsInput!
  ) {
    getAirPriceComparisonAllLists(input: $input) {
      data {
        createdAt
        flightType
        frieghtType
        id
        pricePerWeight
        pricePerDistance
        packageName
        basePrice
        internationalSurgePercentage
        maxWeight
        minWeight
        packageDimensions {
          boxCount
          height
          length
          measurementUnit
          unit
          weight
          width
          dimensionUnit
        }
        ownerInfo {
          businessName
          city
          country
          state
          street
          zipcode
        }
        priority
        shipmentType
        weightUnit
        transitEstimatedDays
        fuelCharge
      }
      message
      success
    }
  }
`;

export const GET_RAIL_PRICE_COMPARISON_ALL_LISTS = gql`
  query GetRailPriceComparisonAllLists(
    $input: RailPriceComparisonAllListsInput!
  ) {
    getRailPriceComparisonAllLists(input: $input) {
      data {
        id
        carriageType
        pricePerDistance
        pricePerWeight
        packageName
        basePrice
        internationalSurgePercentage
        minWeight
        maxWeight
        weightUnit
        priority
        shipmentType
        frieghtType
        createdAt
        ownerInfo {
          businessName
          country
          city
          state
          street
          zipcode
        }
        transitEstimatedDays
        fuelCharge
      }
      message
      success
    }
  }
`;

export const GET_SEA_PRICE_COMPARISON_ALL_LISTS = gql`
  query GetSeaPriceComparisonAllLists(
    $input: SeaPriceComparisonAllListsInput!
  ) {
    getSeaPriceComparisonAllLists(input: $input) {
      success
      message
      data {
        id
        containerType
        containerSize
        pricePerDistance
        pricePerWeight
        internationalSurgePercentage
        packageName
        basePrice
        minWeight
        maxWeight
        weightUnit
        priority
        shipmentType
        frieghtType
        createdAt
        ownerInfo {
          businessName
          country
          city
          state
          street
          zipcode
        }
        transitEstimatedDays
        fuelCharge
      }
    }
  }
`;

export const GET_TRUCK_PRICE_COMPARISON_ALL_LISTS = gql`
  query GetTruckPriceComparisonAllLists(
    $input: TruckPriceComparisonAllListsInput!
  ) {
    getTruckPriceComparisonAllLists(input: $input) {
      message
      success
      data {
        id
        truckType
        pricePerDistance
        pricePerWeight
        internationalSurgePercentage
        packageName
        basePrice
        minWeight
        maxWeight
        weightUnit
        priority
        frieghtType
        createdAt
        ownerInfo {
          businessName
          country
          city
          state
          street
          zipcode
        }
        transitEstimatedDays
        fuelCharge
      }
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

export const SELLERS_BY_PRODUCT = gql`
  query SellersByProduct($input: SellersByProductInput!) {
    sellersByProduct(input: $input) {
      success
      message
      items {
        seller {
          id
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
          }
          businessName
          country
          createdAt
          documents {
            id
            desc
            name
            type
            url
          }
          email
          fullName
          images {
            id
            desc
            name
            type
            url
          }
          onboardedStatus
          phoneNo
          registeredEmail
          registrationInformation {
            businessName
            businessRegistrationNo
            city
            country
            state
            street
            zipcode
          }
          representativeInformation {
            email
            fullName
            identityDocumentNo
            position
          }
          taxInformation {
            vatGstApplicable
            vatGstRegistrationNo
          }
          usdaNumber
          userStatus
          image
          kyc {
            verification_url
            reference
            status
            retries
            event
            timestamp
          }
          step1Data {
            usdaNumber
            registeredBusinessName
            addressLine
            country
            provinceState
            city
            zipPostalCode
            addresses {
              addressLine
              city
              provinceState
              country
              zipPostalCode
              label
            }
            businessAssociationNumber
            serviceProvidedIn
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
              name
              desc
              type
            }
            additionalCertifications {
              url
              name
              desc
              type
            }
            companyLogo {
              url
              name
              desc
              type
            }
            companyImagesVideos {
              url
              name
              desc
              type
            }
            awardsRecognition {
              url
              name
              desc
              type
            }
          }
          isStoreFrontEnabled
          rating
          reviewCount
          wtxApprovedSeller
        }
        products {
          id
          code
          name
          description
          image
          images {
            url
            name
            desc
            type
          }
          documents {
            url
            name
            desc
            type
          }
          discountedPrice
          unitPrice
          minQuantity
          unitType
          taxCategoryId
          attributes
          active
          verified
          taxExempt
          keywords
          rating
          stock
          sellerId
          farmId
          productSubCategoryId
          productSubCategoryName
          productCategoryId
          productCategoryName
          createdAt
          updatedAt
          wtxApprovedFarm
          wtxApprovedSeller
          farmAddress {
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
        farms {
          id
          description
          farmName
          sellerId
          location {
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
          contactInfo {
            phone
            email
          }
          image
          wtxApprovedFarm
        }
      }
      total
      totalSellerCount
      totalProducts
      topCategories {
        id
        name
        count
      }
      pageInfo {
        startCursor
        endCursor
        hasNextPage
        hasPreviousPage
      }
    }
  }
`;

export const GET_SELLER_REVIEW = gql`
  query GetsellerReview($revieweeId: String!, $skip: Int, $limit: Int) {
    getsellerReview(revieweeId: $revieweeId, skip: $skip, limit: $limit) {
      success
      message
      items {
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
      totalCount
      averageRating
      totalReviewAverage
      ratingBreakdown {
        star
        count
      }
    }
  }
`;

export const GET_PPD_REVIEW = gql`
  query GetppdReview(
    $revieweeId: String!
    $skip: Int
    $limit: Int
    $filters: GetMyReviewsFiltersInput
  ) {
    getppdReview(
      revieweeId: $revieweeId
      skip: $skip
      limit: $limit
      filters: $filters
    ) {
      success
      message
      items {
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
      totalCount
      averageRating
      totalReviewAverage
      ratingBreakdown {
        star
        count
      }
    }
  }
`;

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

export const GENERATE_INVOICE_PDF = gql`
  mutation GenerateInvoicePDF($orderId: String!) {
    generateInvoicePDF(orderId: $orderId) {
      success
      message
      invoiceUrl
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
