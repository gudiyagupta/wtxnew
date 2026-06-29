import { gql } from '@apollo/client';

export const AUTOCOMPLETE_PRODUCTS = gql`
  query AutocompleteProducts($prefix: String!) {
    autocompleteProducts(prefix: $prefix) {
      suggestions {
        text
        score
        id
      }
    }
  }
`;

export const SEARCH_PRODUCTS_ELASTIC = gql`
  query SearchProductsElastic($input: ProductSearchInput!) {
    searchProductsElastic(input: $input) {
      products
      totalHits
      spellCorrection
      suggestions {
        text
        score
        freq
      }
    }
  }
`;

export const GET_CHAT_ORDERS = gql`
  query GetChatOrders($input: GetChatOrdersInput!) {
    getChatOrders(input: $input) {
      items {
        id
        productName
        title
        orderStatus
        total
        createdAt
        sellerId
        ppdId
        transxId
        poType
        serviceType
        transportedBy
      }
      totalHits
    }
  }
`;

export const GET_CHAT_RFQS = gql`
  query GetChatRFQs($input: GetChatRFQsInput!) {
    getChatRFQs(input: $input) {
      items {
        id
        productName
        title
        status
        openRFQ
        sellerId
        ppdId
        transxId
        quantity
        unit
        createdAt
        updatedAt
      }
      totalHits
    }
  }
`;
