import { gql } from '@apollo/client';
export const GET_ORDER_LIST = gql`
  query GetOrderListBySellerId(
    $sellerId: String!
    $orderNumber: String
    $filter: OrderFilterInput
    $page: Int
    $limit: Int
  ) {
    getOrderListBySellerId(
      sellerId: $sellerId
      orderNumber: $orderNumber
      filter: $filter
      page: $page
      limit: $limit
    ) {
      success
      message
      data {
        id
        buyer {
          name
          lastName
          firstName
        }
        orderStatus
        products {
          productname
          name
        }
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
        total
        createdAt
      }
    }
  }
`;

export const GET_ORDER_DETAIL = gql`
  query GetOrderDetailsById($orderId: String!) {
    getOrderDetailsById(orderId: $orderId) {
      success
      message
      data {
        updatedAt
        total
        transportedBy
        taxTotal
        shipmentDetails {
          packages {
            weight {
              unit
              value
            }
            trackingNumber
            sequence
            packageId
            packageCode
          }
        }
        products {
          productname
          quantity
          unit
          weight
          price
          name
          image
          total
        }
        pickupDate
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
        orderStatus
        buyer {
          email
          firstName
          lastName
          phone
          id
          name
        }
        orderAcceptance
        createdAt
        deliveryDate
        deliveryTotal
        id
        seller {
          businessName
          email
          phone
          id
          aboutCompany
          companyLogo
          farmsDetails
          bankDetails
        }
        sellerId
        subTotal
        rfqType
      }
    }
  }
`;
