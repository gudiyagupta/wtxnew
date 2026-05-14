import { gql } from '@apollo/client';

export const SECONDARY_PO_LIST = gql`
  query SearchOrders($input: OrdersListInput!) {
    searchOrders(input: $input) {
      success
      message
      items {
        id
        fedexChildOrderMeta
        item {
          id
          farmId
          categoryName
          subcategoryName
          image
          name
          price
          quantity
          unit
          weight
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
      }
    }
  }
`;

export const CREATE_SECONDARY_ORDER = gql`
  mutation CreateSecondaryOrder($input: CreateProductInput!) {
    createSecondaryOrder(input: $input) {
      success
      message
    }
  }
`;
