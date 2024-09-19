import { gql } from '@apollo/client';

export const GET_OPEN_RFQ_LIST = gql`
  query Query($filter: RFQFilter) {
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
    }
    message
    success
  }
}
`;

export const GET_ACCEPTED_RFQ_LIST = gql`
  query GetAcceptedRFQList($sellerId: ID!, $filter: RFQFilter) {
    getAcceptedRFQList(sellerId: $sellerId, filter: $filter) {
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
        buyerData {
          image
          name
          fullName
          businessName
          businessType
          createdAt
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
          phone
          registeredEmail
          userStatus
          updatedAt
          onboardedStatus
        }
        additionalNotes
        categoryName
        deleted
        estimateTime
        HSNCode
        integrityTracker
        minOrderQuantity
        productId
        productUnitPrice
        quoteId
        reason
        sellerId
        sellerName
        sellerPoId
        stage
        subCategoryName
        updateType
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
    }
  }
`;

// export const GET_REJECTED_RFQ_LIST = gql`
//   query GetRejectedRFQList($sellerId: ID!, $filter: RFQFilter) {
//     getRejectedRFQList(sellerId: $sellerId,filter: $filter) {
//       success
//       message
//       data {
//         id
//         buyerId
//         createdAt
//         detailRequirements
//         expiryDate
//         productImage
//         productName
//         quantity
//         status
//         unit
//         updatedAt
//         buyerName
//         buyerData {
//           name
//           fullName
//           businessName
//           businessType
//           createdAt
//           address {
//             address_line1
//             address_line2
//             city
//             country
//             country_code
//             label
//             latitude
//             location
//             longitude
//             postal_code
//             state
//             state_code
//           }
//           phone
//           registeredEmail
//           userStatus
//           updatedAt
//           onboardedStatus
//         }
//         additionalNotes
//         categoryName
//         deleted
//         estimateTime
//         HSNCode
//         integrityTracker
//         minOrderQuantity
//         productId
//         productUnitPrice
//         quoteId
//         reason
//         sellerId
//         sellerName
//         sellerPoId
//         stage
//         subCategoryName
//         updateType
//       }
//     }
//   }
// `;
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
    }
  }
}
`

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
    }
    message
    success
  }
}`;
