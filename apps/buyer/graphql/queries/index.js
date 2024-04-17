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

export const SEARCH_PRODUCTS = gql`
  query SearchProducts($sort: SortInput) {
    searchProducts(sort: $sort) {
      items {
        id
        image
        listPrice
        name
        unitType
        createdAt
        rating
      }
      message
      success
    }
  }
`;

export const GET_USER = gql`
  query GetBuyer($getBuyerId: String!) {
    getBuyer(id: $getBuyerId) {
      success
      message
      data {
        id
        name
        profile
        image
        active
        phone
        email
        gender
        createdAt
        updatedAt
        images {
          url
          name
        }
        address
        age
      }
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
      createdAt
      items
    }
  }
}`

export const GET_ORDER = gql`
query GetOrder($getOrderId: String!) {
  getOrder(id: $getOrderId) {
    success
    message
    data {
      userId
      total
      subTotal
      sellerId
      id
      orderStatus
      deliveryAddress
      createdAt
      billingAddress
      taxTotal
      items
    }
  }
}`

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
}`