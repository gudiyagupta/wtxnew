import { gql } from '@apollo/client';

// get shipment details entered previously by ID
export const GET_SHIPMENT_BY_ID = gql`
  query GetShipment($input: GetShipmentById) {
    getShipment(input: $input) {
      success
      message
      data {
        productName
        expiryDate
        estimateTime
        ppdPoId
        exceptedAmount
        deliveryData {
          deliveryAddress {
            addressLine1
            addressLine2
            city
            state
            country
            zipCode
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
          buyer {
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
        pickupAddress {
          addressLine1
          country
          zipCode
          addressLine2
          state
          city
          phone
        }
        createdAt
      }
    }
  }
`;

// get shipment rates per order
export const GET_RATES_API = gql`
  query GetRates($input: GetRatesInput!) {
    getRates(input: $input) {
      success
      message
      data {
        orderId
        sellerPoId
        index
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
        serviceType
        fedexRates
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
        }
      }
    }
  }
`;

// get compliance for shipment order
export const LIST_COMPLIANCE_API = gql`
  query ListComplianceForOrder($input: GetComplianceInput!) {
    listComplianceForOrder(input: $input) {
      success
      message
      data {
        fedexCompliance
        upsCompliance
        dhlCompliance
      }
    }
  }
`;
