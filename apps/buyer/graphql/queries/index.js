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
query SearchProducts($input: SearchProductsInput!) {
  searchProducts(input: $input) {
    items {
      createdAt
      id
      image
      listPrice
      minQuantity
      name
      rating
      unitType
    }
    message
    success
  }
}
`;

export const TopRankings = gql`
query TopRankingProducts($categoryId: String) {
  topRankingProducts(categoryId: $categoryId) {
    items {
      products {
        createdAt
        id
        image
        listPrice
        minQuantity
        rating
        name
        unitType
      }
      subcategoryId
      subcategoryName
    }
    message
    success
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
        images {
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
      }
      message
      success
      total
    }
  }
`;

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
          listPrice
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
// Aman buyer RFQ
export const BUYER_GET_RFQ_LIST=gql`
query Items($input: SearchRFQInput!) {
  searchRFQ(input: $input) {
    items {
      active
      id
      quantity
      status
      productName
      openRFQ
      createdAt
      reason
      stage
      unit
      sellerName
      expiryDate
      productUnitPrice
      minOrderQuantity
      expiryDate
    }
    message
    success
  }
}
` ;
export const GET_RAISED_RFQ_DETAIL=gql`
query GetRFQDetails($input: GetRFQDetailsInput!) {
  getRFQDetails(input: $input) {
    data {
      HSNCode
      detailRequirements
      additionalNotes
      productName
      quantity
      unit
      attachments {
        name
        type
        url
      }
      estimateTime
      expiryDate
      productImage
      minOrderQuantity
      sellerName
      productUnitPrice
      quoteId
      categoryId
      createdAt
      id
    }
    message
    success
  }
}
`
export const GET_ONGOING_RFQ_DETAIL=gql`
query GetRFQDetails($input: GetRFQDetailsInput!) {
  getRFQDetails(input: $input) {
    data {
      HSNCode
      detailRequirements
      additionalNotes
      productName
      integrityTracker
      quantity
      unit
      attachments {
        name
        type
        url
      }
      estimateTime
      expiryDate
      productImage
      minOrderQuantity
      sellerName
      productUnitPrice
      quote {
        additionalNotes
        HSNCode
        id
        packageDimensions {
          length
          weigth
          height
          unit
          measurementUnit
          boxCount
          width
        }
        pickUpAddress {
          addressLine1
          addressLine2
          city
          country
          latitude
          longitude
          pincode
          state
          usda
        }
        overallPrice
        productName
        productQuotePrice
        subCategory {
          name
        }
        subCategoryId
        productId
        estimateTime
        categoryId
        category {
          name
        }
      }
      quoteId
      subCategory {
        name
      }
      category {
        name
      }
      categoryId
      createdAt
      id
      subCategoryId
    }
    message
    success
  }
}
`
export const GET_ONGOING_OPEN_RFQ_QUOTE=gql`
query GetQuotesRFQ($input: GetQuotesRFQInput!) {
  getQuotesRFQ(input: $input) {
    success
    message
    items {
      id
      sellerName
      productId
      productName
      integrityTracker
      productRating
      overallPrice
      createdAt
      sellerVerified
      newQuote
      quoteUpdated
      quoteStatus
    }
  }
}
`;