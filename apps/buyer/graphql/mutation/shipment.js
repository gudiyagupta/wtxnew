import { gql } from '@apollo/client';

// save shipment details entered
export const SAVE_SHIPMENT_API = gql`
  mutation SaveShipment($input: SaveShipmentInput!) {
    saveShipment(input: $input) {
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
            dimensionUnit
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
        createdAt
      }
    }
  }
`;

// confirm shipment booking
export const SHIPMENT_BOOKING_API = gql`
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
          aboutCompany
          businessEmailId
          companyWebsite
        }
      }
      success
      message
    }
  }
`;
