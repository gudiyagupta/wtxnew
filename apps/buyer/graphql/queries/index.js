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

export const TopRankings = gql`
  query Products($categoryId: String) {
    topRankingProducts(categoryId: $categoryId) {
      items {
        products {
          id
          image
          rating
        }
        subcategoryId
        subcategoryName
      }
    }
  }
`;

// AKSHAY QUERIES STARTS HERE
export const GET_PRODUCT_CATEGORY = gql`
  query getProduct($getProductId: String!) {
    getProduct(id: $getProductId) {
      data {
        id
        code
        name
        description
        image
        documents
        listPrice
        unitPrice
        tierPrice
        unitType
        taxCategoryId
        attributes
        weight
        active
        verified
        taxExempt
        keywords
        leadTime
        rating
        stock
        sellerId
        productSubCategoryId
        productCategoryId
        createdAt
        updatedAt
      }
      message
      success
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
  query GetSeller($id: ID!) {
    getSeller(id: $id) {
      id
      name
      profile
      image
      taxId
      active
      verified
      phone
      email
      website
      address
      attributes
      images
      documents
      rating
      bank
      age
      gender
      details
      productDetails
      industryId
      industry {
        id
        name
        createdAt
        updatedAt
        __typename
      }
      businessId
      business {
        id
        name
        createdAt
        updatedAt
        __typename
      }
      products {
        __typename
      }
      orders {
        __typename
      }
      users {
        __typename
      }
      chats {
        __typename
      }
      messages {
        __typename
      }
      quotes {
        __typename
      }
      createdAt
      updatedAt
      __typename
    }
  }
`;

export const GET_PRODUCT_SUBCATEGORY = gql`
  query GetProductSubCategory($getProductSubCategoryId: String!) {
    getProductSubCategory(id: $getProductSubCategoryId) {
      active
      createdAt
      id
      image
      name
      updatedAt
      sort
      __typename
      productCategoryId
      productCategory {
        id
        productType
        name
        image
        active
        sort
        createdAt
        updatedAt
        __typename
      }
      products {
        nextToken
        __typename
      }
      createdAt
      updatedAt
      __typename
    }
  }
`;


export const LIST_PRODUCT_CATEGORIES = gql`
  query ListProductCategories($input: ProductCategoriesListInput!) {
    listProductCategories(input: $input) {
      success
      message
      items {
        id
        productType
        name
        image
        active
        sort
        createdAt
        updatedAt
        __typename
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
        code
        name
        description
        image
        documents
        listPrice
        unitPrice
        tierPrice
        unitType
        taxCategoryId
        attributes
        weight
        active
        verified
        taxExempt
        keywords
        leadTime
        rating
        stock
        productCategory {
          createdAt
          updatedAt
          name
          sort
          productType
          image
          updatedAt
          __typename
          id
          active
        }
        productSubCategory {
          createdAt
          updatedAt
          name
          sort
          image
          updatedAt
          __typename
          productCategoryId
          id
          active
        }
        seller {
          id
          name
          profile
          image
          taxId
          active
          verified
          phone
          email
          website
          address
          attributes
          images {
            name
            url
            __typename
          }
          documents
          rating
          bank
          age
          gender
          createdAt
          updatedAt
          __typename
        }
        feedbacks {
          comment
          isVerified
          media
          productFeebackSellerId
          rating
          productId
          __typename
          buyerUserId
          createdAt
          id
          updatedAt
          buyerUser {
            buyer {
              image
              name
            }
            buyerId
          }
        }
        sellerId
        productCategoryId
        productSubCategoryId
        images {
          url
          name
        }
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

export const PRODUCTS_BY_SELLER_ID = gql`
query ProductsBySellerId($input: ProductBySellerIdInput!) {
  productsBySellerId(input: $input) {
    items {
      id
        code
        name
        description
        image
        images{
          name
          url
        }
        documents
        listPrice
        unitPrice
        tierPrice
        unitType
        taxCategoryId
        attributes
        weight
        active
        verified
        taxExempt
        keywords
        leadTime
        rating
        stock
        sellerId
        productCategoryId
        productSubCategoryId
        createdAt
        updatedAt
        __typename
    }
    success
    message
  }
}`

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
}`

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
}`;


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
}`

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
    }
    message
    success
    total
  }
}
`

// AKSHAY QUERIES ENDS HERE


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
