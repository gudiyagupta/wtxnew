/* tslint:disable */
/* eslint-disable */
// this is an auto generated file. This will be overwritten

export const searchProductCategories = /* GraphQL */ `
  query SearchProductCategories(
    $filter: SearchableProductCategoryFilterInput
    $sort: [SearchableProductCategorySortInput]
    $limit: Int
    $nextToken: String
    $from: Int
    $aggregates: [SearchableProductCategoryAggregationInput]
  ) {
    searchProductCategories(
      filter: $filter
      sort: $sort
      limit: $limit
      nextToken: $nextToken
      from: $from
      aggregates: $aggregates
    ) {
      items {
        id
        productType
        name
        image
        active
        createdAt
        updatedAt
      }
      nextToken
      total
      aggregateItems {
        name
        result {
          ... on SearchableAggregateScalarResult {
            value
          }
          ... on SearchableAggregateBucketResult {
            buckets {
              key
              doc_count
            }
          }
        }
      }
    }
  }
`;
export const searchProductSubCategories = /* GraphQL */ `
  query SearchProductSubCategories(
    $filter: SearchableProductSubCategoryFilterInput
    $sort: [SearchableProductSubCategorySortInput]
    $limit: Int
    $nextToken: String
    $from: Int
    $aggregates: [SearchableProductSubCategoryAggregationInput]
  ) {
    searchProductSubCategories(
      filter: $filter
      sort: $sort
      limit: $limit
      nextToken: $nextToken
      from: $from
      aggregates: $aggregates
    ) {
      items {
        id
        name
        image
        active
        productCategoryId
        createdAt
        updatedAt
      }
      nextToken
      total
      aggregateItems {
        name
        result {
          ... on SearchableAggregateScalarResult {
            value
          }
          ... on SearchableAggregateBucketResult {
            buckets {
              key
              doc_count
            }
          }
        }
      }
    }
  }
`;
export const searchOrders = /* GraphQL */ `
  query SearchOrders(
    $filter: SearchableOrderFilterInput
    $sort: [SearchableOrderSortInput]
    $limit: Int
    $nextToken: String
    $from: Int
    $aggregates: [SearchableOrderAggregationInput]
  ) {
    searchOrders(
      filter: $filter
      sort: $sort
      limit: $limit
      nextToken: $nextToken
      from: $from
      aggregates: $aggregates
    ) {
      items {
        id
        code
        items
        rating
        buyerId
        sellerId
        userId
        phone
        taxTotal
        deliveryTotal
        subTotal
        total
        reason
        pickupAddress
        billingAddress
        deliveryAddress
        orderStatus
        paymentStatus
        changeLog
        shipmentDetails
        payments
        orderDate
        paymentIntentId
        extCarrierId
        serviceCode
        extShipmentId
        rateId
        specialInstructions
        deliveryInstructions
        createdAt
        updatedAt
      }
      nextToken
      total
      aggregateItems {
        name
        result {
          ... on SearchableAggregateScalarResult {
            value
          }
          ... on SearchableAggregateBucketResult {
            buckets {
              key
              doc_count
            }
          }
        }
      }
    }
  }
`;
export const searchBuyers = /* GraphQL */ `
  query SearchBuyers(
    $filter: SearchableBuyerFilterInput
    $sort: [SearchableBuyerSortInput]
    $limit: Int
    $nextToken: String
    $from: Int
    $aggregates: [SearchableBuyerAggregationInput]
  ) {
    searchBuyers(
      filter: $filter
      sort: $sort
      limit: $limit
      nextToken: $nextToken
      from: $from
      aggregates: $aggregates
    ) {
      items {
        id
        buyerType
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
        categories
        rating
        age
        gender
        createdAt
        updatedAt
        buyerCartId
      }
      nextToken
      total
      aggregateItems {
        name
        result {
          ... on SearchableAggregateScalarResult {
            value
          }
          ... on SearchableAggregateBucketResult {
            buckets {
              key
              doc_count
            }
          }
        }
      }
    }
  }
`;
export const searchSellers = /* GraphQL */ `
  query SearchSellers(
    $filter: SearchableSellerFilterInput
    $sort: [SearchableSellerSortInput]
    $limit: Int
    $nextToken: String
    $from: Int
    $aggregates: [SearchableSellerAggregationInput]
  ) {
    searchSellers(
      filter: $filter
      sort: $sort
      limit: $limit
      nextToken: $nextToken
      from: $from
      aggregates: $aggregates
    ) {
      items {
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
        createdAt
        updatedAt
      }
      nextToken
      total
      aggregateItems {
        name
        result {
          ... on SearchableAggregateScalarResult {
            value
          }
          ... on SearchableAggregateBucketResult {
            buckets {
              key
              doc_count
            }
          }
        }
      }
    }
  }
`;
export const searchProducts = /* GraphQL */ `
  query SearchProducts(
    $filter: SearchableProductFilterInput
    $sort: [SearchableProductSortInput]
    $limit: Int
    $nextToken: String
    $from: Int
    $aggregates: [SearchableProductAggregationInput]
  ) {
    searchProducts(
      filter: $filter
      sort: $sort
      limit: $limit
      nextToken: $nextToken
      from: $from
      aggregates: $aggregates
    ) {
      items {
        id
        name
        description
        image
        images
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
      }
      nextToken
      total
      aggregateItems {
        name
        result {
          ... on SearchableAggregateScalarResult {
            value
          }
          ... on SearchableAggregateBucketResult {
            buckets {
              key
              doc_count
            }
          }
        }
      }
    }
  }
`;
export const searchProductFeedbacks = /* GraphQL */ `
  query SearchProductFeedbacks(
    $filter: SearchableProductFeedbackFilterInput
    $sort: [SearchableProductFeedbackSortInput]
    $limit: Int
    $nextToken: String
    $from: Int
    $aggregates: [SearchableProductFeedbackAggregationInput]
  ) {
    searchProductFeedbacks(
      filter: $filter
      sort: $sort
      limit: $limit
      nextToken: $nextToken
      from: $from
      aggregates: $aggregates
    ) {
      items {
        id
        productId
        buyerUserId
        comment
        isVerified
        rating
        media
        createdAt
        updatedAt
        productFeedbackSellerId
      }
      nextToken
      total
      aggregateItems {
        name
        result {
          ... on SearchableAggregateScalarResult {
            value
          }
          ... on SearchableAggregateBucketResult {
            buckets {
              key
              doc_count
            }
          }
        }
      }
    }
  }
`;
export const searchUsers = /* GraphQL */ `
  query SearchUsers(
    $filter: SearchableUserFilterInput
    $sort: [SearchableUserSortInput]
    $limit: Int
    $nextToken: String
    $from: Int
    $aggregates: [SearchableUserAggregationInput]
  ) {
    searchUsers(
      filter: $filter
      sort: $sort
      limit: $limit
      nextToken: $nextToken
      from: $from
      aggregates: $aggregates
    ) {
      items {
        id
        name
        photo
        phone
        email
        role
        deleted
        createdAt
        updatedAt
      }
      nextToken
      total
      aggregateItems {
        name
        result {
          ... on SearchableAggregateScalarResult {
            value
          }
          ... on SearchableAggregateBucketResult {
            buckets {
              key
              doc_count
            }
          }
        }
      }
    }
  }
`;
export const searchChats = /* GraphQL */ `
  query SearchChats(
    $filter: SearchableChatFilterInput
    $sort: [SearchableChatSortInput]
    $limit: Int
    $nextToken: String
    $from: Int
    $aggregates: [SearchableChatAggregationInput]
  ) {
    searchChats(
      filter: $filter
      sort: $sort
      limit: $limit
      nextToken: $nextToken
      from: $from
      aggregates: $aggregates
    ) {
      items {
        id
        buyerId
        sellerId
        createdAt
        updatedAt
        chatMessageId
      }
      nextToken
      total
      aggregateItems {
        name
        result {
          ... on SearchableAggregateScalarResult {
            value
          }
          ... on SearchableAggregateBucketResult {
            buckets {
              key
              doc_count
            }
          }
        }
      }
    }
  }
`;
export const searchMessages = /* GraphQL */ `
  query SearchMessages(
    $filter: SearchableMessageFilterInput
    $sort: [SearchableMessageSortInput]
    $limit: Int
    $nextToken: String
    $from: Int
    $aggregates: [SearchableMessageAggregationInput]
  ) {
    searchMessages(
      filter: $filter
      sort: $sort
      limit: $limit
      nextToken: $nextToken
      from: $from
      aggregates: $aggregates
    ) {
      items {
        id
        chatId
        sellerId
        buyerId
        content
        media
        readBy
        createdAt
        updatedAt
        messageParentMessageId
        messageSenderId
      }
      nextToken
      total
      aggregateItems {
        name
        result {
          ... on SearchableAggregateScalarResult {
            value
          }
          ... on SearchableAggregateBucketResult {
            buckets {
              key
              doc_count
            }
          }
        }
      }
    }
  }
`;
export const getProductCategory = /* GraphQL */ `
  query GetProductCategory($id: ID!) {
    getProductCategory(id: $id) {
      id
      productType
      name
      image
      active
      productSubCategories {
        nextToken
      }
      products {
        nextToken
      }
      createdAt
      updatedAt
    }
  }
`;
export const listProductCategories = /* GraphQL */ `
  query ListProductCategories(
    $filter: ModelProductCategoryFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listProductCategories(
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        productType
        name
        image
        active
        createdAt
        updatedAt
      }
      nextToken
    }
  }
`;
export const getProductSubCategory = /* GraphQL */ `
  query GetProductSubCategory($id: ID!) {
    getProductSubCategory(id: $id) {
      id
      name
      image
      active
      productCategoryId
      productCategory {
        id
        productType
        name
        image
        active
        createdAt
        updatedAt
      }
      products {
        nextToken
      }
      createdAt
      updatedAt
    }
  }
`;
export const listProductSubCategories = /* GraphQL */ `
  query ListProductSubCategories(
    $filter: ModelProductSubCategoryFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listProductSubCategories(
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        name
        image
        active
        productCategoryId
        createdAt
        updatedAt
      }
      nextToken
    }
  }
`;
export const getOrder = /* GraphQL */ `
  query GetOrder($id: ID!) {
    getOrder(id: $id) {
      id
      code
      items
      rating
      buyerId
      buyer {
        id
        buyerType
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
        categories
        rating
        age
        gender
        createdAt
        updatedAt
        buyerCartId
      }
      sellerId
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
        images
        documents
        rating
        bank
        age
        gender
        createdAt
        updatedAt
      }
      userId
      phone
      taxTotal
      deliveryTotal
      subTotal
      total
      reason
      pickupAddress
      billingAddress
      deliveryAddress
      orderStatus
      paymentStatus
      changeLog
      shipmentDetails
      payments
      orderDate
      paymentIntentId
      extCarrierId
      serviceCode
      extShipmentId
      rateId
      specialInstructions
      deliveryInstructions
      createdAt
      updatedAt
    }
  }
`;
export const listOrders = /* GraphQL */ `
  query ListOrders(
    $filter: ModelOrderFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listOrders(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        code
        items
        rating
        buyerId
        sellerId
        userId
        phone
        taxTotal
        deliveryTotal
        subTotal
        total
        reason
        pickupAddress
        billingAddress
        deliveryAddress
        orderStatus
        paymentStatus
        changeLog
        shipmentDetails
        payments
        orderDate
        paymentIntentId
        extCarrierId
        serviceCode
        extShipmentId
        rateId
        specialInstructions
        deliveryInstructions
        createdAt
        updatedAt
      }
      nextToken
    }
  }
`;
export const getCart = /* GraphQL */ `
  query GetCart($id: ID!) {
    getCart(id: $id) {
      id
      buyer {
        id
        buyerType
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
        categories
        rating
        age
        gender
        createdAt
        updatedAt
        buyerCartId
      }
      items
      subTotal
      taxTotal
      deliveryTotal
      total
      lock
      createdAt
      updatedAt
      cartBuyerId
    }
  }
`;
export const listCarts = /* GraphQL */ `
  query ListCarts(
    $filter: ModelCartFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listCarts(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        items
        subTotal
        taxTotal
        deliveryTotal
        total
        lock
        createdAt
        updatedAt
        cartBuyerId
      }
      nextToken
    }
  }
`;
export const getBuyer = /* GraphQL */ `
  query GetBuyer($id: ID!) {
    getBuyer(id: $id) {
      id
      buyerType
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
      categories
      cart {
        id
        items
        subTotal
        taxTotal
        deliveryTotal
        total
        lock
        createdAt
        updatedAt
        cartBuyerId
      }
      rating
      age
      gender
      orders {
        nextToken
      }
      users {
        nextToken
      }
      chats {
        nextToken
      }
      messages {
        nextToken
      }
      createdAt
      updatedAt
      buyerCartId
    }
  }
`;
export const listBuyers = /* GraphQL */ `
  query ListBuyers(
    $filter: ModelBuyerFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listBuyers(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        buyerType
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
        categories
        rating
        age
        gender
        createdAt
        updatedAt
        buyerCartId
      }
      nextToken
    }
  }
`;
export const getSeller = /* GraphQL */ `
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
      products {
        nextToken
      }
      orders {
        nextToken
      }
      users {
        nextToken
      }
      chats {
        nextToken
      }
      messages {
        nextToken
      }
      createdAt
      updatedAt
    }
  }
`;
export const listSellers = /* GraphQL */ `
  query ListSellers(
    $filter: ModelSellerFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listSellers(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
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
        createdAt
        updatedAt
      }
      nextToken
    }
  }
`;
export const getProduct = /* GraphQL */ `
  query GetProduct($id: ID!) {
    getProduct(id: $id) {
      id
      name
      description
      image
      images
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
        images
        documents
        rating
        bank
        age
        gender
        createdAt
        updatedAt
      }
      productCategoryId
      productCategory {
        id
        productType
        name
        image
        active
        createdAt
        updatedAt
      }
      productSubCategoryId
      productSubCategory {
        id
        name
        image
        active
        productCategoryId
        createdAt
        updatedAt
      }
      feedbacks {
        nextToken
      }
      createdAt
      updatedAt
    }
  }
`;
export const listProducts = /* GraphQL */ `
  query ListProducts(
    $filter: ModelProductFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listProducts(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        name
        description
        image
        images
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
      }
      nextToken
    }
  }
`;
export const getProductFeedback = /* GraphQL */ `
  query GetProductFeedback($id: ID!) {
    getProductFeedback(id: $id) {
      id
      productId
      product {
        id
        name
        description
        image
        images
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
      }
      buyerUserId
      buyerUser {
        id
        buyerId
        userId
        role
        createdAt
        updatedAt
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
        images
        documents
        rating
        bank
        age
        gender
        createdAt
        updatedAt
      }
      comment
      isVerified
      rating
      media
      createdAt
      updatedAt
      productFeedbackSellerId
    }
  }
`;
export const listProductFeedbacks = /* GraphQL */ `
  query ListProductFeedbacks(
    $filter: ModelProductFeedbackFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listProductFeedbacks(
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        productId
        buyerUserId
        comment
        isVerified
        rating
        media
        createdAt
        updatedAt
        productFeedbackSellerId
      }
      nextToken
    }
  }
`;
export const getUser = /* GraphQL */ `
  query GetUser($id: ID!) {
    getUser(id: $id) {
      id
      name
      photo
      phone
      email
      role
      deleted
      buyers {
        nextToken
      }
      sellers {
        nextToken
      }
      devices {
        nextToken
      }
      notifications {
        nextToken
      }
      createdAt
      updatedAt
    }
  }
`;
export const listUsers = /* GraphQL */ `
  query ListUsers(
    $filter: ModelUserFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listUsers(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        name
        photo
        phone
        email
        role
        deleted
        createdAt
        updatedAt
      }
      nextToken
    }
  }
`;
export const getSellerUser = /* GraphQL */ `
  query GetSellerUser($id: ID!) {
    getSellerUser(id: $id) {
      id
      sellerId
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
        images
        documents
        rating
        bank
        age
        gender
        createdAt
        updatedAt
      }
      userId
      user {
        id
        name
        photo
        phone
        email
        role
        deleted
        createdAt
        updatedAt
      }
      role
      createdAt
      updatedAt
    }
  }
`;
export const listSellerUsers = /* GraphQL */ `
  query ListSellerUsers(
    $filter: ModelSellerUserFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listSellerUsers(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        sellerId
        userId
        role
        createdAt
        updatedAt
      }
      nextToken
    }
  }
`;
export const getBuyerUser = /* GraphQL */ `
  query GetBuyerUser($id: ID!) {
    getBuyerUser(id: $id) {
      id
      buyerId
      buyer {
        id
        buyerType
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
        categories
        rating
        age
        gender
        createdAt
        updatedAt
        buyerCartId
      }
      userId
      user {
        id
        name
        photo
        phone
        email
        role
        deleted
        createdAt
        updatedAt
      }
      role
      productFeedbacks {
        nextToken
      }
      createdAt
      updatedAt
    }
  }
`;
export const listBuyerUsers = /* GraphQL */ `
  query ListBuyerUsers(
    $filter: ModelBuyerUserFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listBuyerUsers(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        buyerId
        userId
        role
        createdAt
        updatedAt
      }
      nextToken
    }
  }
`;
export const getUserDevice = /* GraphQL */ `
  query GetUserDevice($id: ID!) {
    getUserDevice(id: $id) {
      id
      userId
      type
      app
      name
      meta
      token
      arn
      createdAt
      updatedAt
    }
  }
`;
export const listUserDevices = /* GraphQL */ `
  query ListUserDevices(
    $filter: ModelUserDeviceFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listUserDevices(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        userId
        type
        app
        name
        meta
        token
        arn
        createdAt
        updatedAt
      }
      nextToken
    }
  }
`;
export const getNotification = /* GraphQL */ `
  query GetNotification($id: ID!) {
    getNotification(id: $id) {
      id
      userId
      type
      typeId
      app
      senderId
      sender {
        id
        name
        photo
        phone
        email
        role
        deleted
        createdAt
        updatedAt
      }
      title
      meta
      message
      sent
      read
      createdAt
      updatedAt
    }
  }
`;
export const listNotifications = /* GraphQL */ `
  query ListNotifications(
    $filter: ModelNotificationFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listNotifications(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        userId
        type
        typeId
        app
        senderId
        title
        meta
        message
        sent
        read
        createdAt
        updatedAt
      }
      nextToken
    }
  }
`;
export const getChat = /* GraphQL */ `
  query GetChat($id: ID!) {
    getChat(id: $id) {
      id
      buyerId
      buyer {
        id
        buyerType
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
        categories
        rating
        age
        gender
        createdAt
        updatedAt
        buyerCartId
      }
      sellerId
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
        images
        documents
        rating
        bank
        age
        gender
        createdAt
        updatedAt
      }
      message {
        id
        chatId
        sellerId
        buyerId
        content
        media
        readBy
        createdAt
        updatedAt
        messageParentMessageId
        messageSenderId
      }
      messages {
        nextToken
      }
      createdAt
      updatedAt
      chatMessageId
    }
  }
`;
export const listChats = /* GraphQL */ `
  query ListChats(
    $filter: ModelChatFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listChats(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        buyerId
        sellerId
        createdAt
        updatedAt
        chatMessageId
      }
      nextToken
    }
  }
`;
export const getMessage = /* GraphQL */ `
  query GetMessage($id: ID!) {
    getMessage(id: $id) {
      id
      chatId
      chat {
        id
        buyerId
        sellerId
        createdAt
        updatedAt
        chatMessageId
      }
      sellerId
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
        images
        documents
        rating
        bank
        age
        gender
        createdAt
        updatedAt
      }
      buyerId
      buyer {
        id
        buyerType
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
        categories
        rating
        age
        gender
        createdAt
        updatedAt
        buyerCartId
      }
      parentMessage {
        id
        chatId
        sellerId
        buyerId
        content
        media
        readBy
        createdAt
        updatedAt
        messageParentMessageId
        messageSenderId
      }
      sender {
        id
        name
        photo
        phone
        email
        role
        deleted
        createdAt
        updatedAt
      }
      content
      media
      readBy
      createdAt
      updatedAt
      messageParentMessageId
      messageSenderId
    }
  }
`;
export const listMessages = /* GraphQL */ `
  query ListMessages(
    $filter: ModelMessageFilterInput
    $limit: Int
    $nextToken: String
  ) {
    listMessages(filter: $filter, limit: $limit, nextToken: $nextToken) {
      items {
        id
        chatId
        sellerId
        buyerId
        content
        media
        readBy
        createdAt
        updatedAt
        messageParentMessageId
        messageSenderId
      }
      nextToken
    }
  }
`;
export const productSubCategoriesByProductCategoryId = /* GraphQL */ `
  query ProductSubCategoriesByProductCategoryId(
    $productCategoryId: ID!
    $sortDirection: ModelSortDirection
    $filter: ModelProductSubCategoryFilterInput
    $limit: Int
    $nextToken: String
  ) {
    productSubCategoriesByProductCategoryId(
      productCategoryId: $productCategoryId
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        name
        image
        active
        productCategoryId
        createdAt
        updatedAt
      }
      nextToken
    }
  }
`;
export const ordersByBuyerId = /* GraphQL */ `
  query OrdersByBuyerId(
    $buyerId: ID!
    $sortDirection: ModelSortDirection
    $filter: ModelOrderFilterInput
    $limit: Int
    $nextToken: String
  ) {
    ordersByBuyerId(
      buyerId: $buyerId
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        code
        items
        rating
        buyerId
        sellerId
        userId
        phone
        taxTotal
        deliveryTotal
        subTotal
        total
        reason
        pickupAddress
        billingAddress
        deliveryAddress
        orderStatus
        paymentStatus
        changeLog
        shipmentDetails
        payments
        orderDate
        paymentIntentId
        extCarrierId
        serviceCode
        extShipmentId
        rateId
        specialInstructions
        deliveryInstructions
        createdAt
        updatedAt
      }
      nextToken
    }
  }
`;
export const ordersBySellerId = /* GraphQL */ `
  query OrdersBySellerId(
    $sellerId: ID!
    $sortDirection: ModelSortDirection
    $filter: ModelOrderFilterInput
    $limit: Int
    $nextToken: String
  ) {
    ordersBySellerId(
      sellerId: $sellerId
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        code
        items
        rating
        buyerId
        sellerId
        userId
        phone
        taxTotal
        deliveryTotal
        subTotal
        total
        reason
        pickupAddress
        billingAddress
        deliveryAddress
        orderStatus
        paymentStatus
        changeLog
        shipmentDetails
        payments
        orderDate
        paymentIntentId
        extCarrierId
        serviceCode
        extShipmentId
        rateId
        specialInstructions
        deliveryInstructions
        createdAt
        updatedAt
      }
      nextToken
    }
  }
`;
export const productsBySellerId = /* GraphQL */ `
  query ProductsBySellerId(
    $sellerId: ID!
    $sortDirection: ModelSortDirection
    $filter: ModelProductFilterInput
    $limit: Int
    $nextToken: String
  ) {
    productsBySellerId(
      sellerId: $sellerId
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        name
        description
        image
        images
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
      }
      nextToken
    }
  }
`;
export const productsByProductCategoryId = /* GraphQL */ `
  query ProductsByProductCategoryId(
    $productCategoryId: ID!
    $sortDirection: ModelSortDirection
    $filter: ModelProductFilterInput
    $limit: Int
    $nextToken: String
  ) {
    productsByProductCategoryId(
      productCategoryId: $productCategoryId
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        name
        description
        image
        images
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
      }
      nextToken
    }
  }
`;
export const productsByProductSubCategoryId = /* GraphQL */ `
  query ProductsByProductSubCategoryId(
    $productSubCategoryId: ID!
    $sortDirection: ModelSortDirection
    $filter: ModelProductFilterInput
    $limit: Int
    $nextToken: String
  ) {
    productsByProductSubCategoryId(
      productSubCategoryId: $productSubCategoryId
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        name
        description
        image
        images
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
      }
      nextToken
    }
  }
`;
export const productFeedbacksByProductId = /* GraphQL */ `
  query ProductFeedbacksByProductId(
    $productId: ID!
    $sortDirection: ModelSortDirection
    $filter: ModelProductFeedbackFilterInput
    $limit: Int
    $nextToken: String
  ) {
    productFeedbacksByProductId(
      productId: $productId
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        productId
        buyerUserId
        comment
        isVerified
        rating
        media
        createdAt
        updatedAt
        productFeedbackSellerId
      }
      nextToken
    }
  }
`;
export const productFeedbacksByBuyerUserId = /* GraphQL */ `
  query ProductFeedbacksByBuyerUserId(
    $buyerUserId: ID!
    $sortDirection: ModelSortDirection
    $filter: ModelProductFeedbackFilterInput
    $limit: Int
    $nextToken: String
  ) {
    productFeedbacksByBuyerUserId(
      buyerUserId: $buyerUserId
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        productId
        buyerUserId
        comment
        isVerified
        rating
        media
        createdAt
        updatedAt
        productFeedbackSellerId
      }
      nextToken
    }
  }
`;
export const sellerUsersBySellerId = /* GraphQL */ `
  query SellerUsersBySellerId(
    $sellerId: ID!
    $sortDirection: ModelSortDirection
    $filter: ModelSellerUserFilterInput
    $limit: Int
    $nextToken: String
  ) {
    sellerUsersBySellerId(
      sellerId: $sellerId
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        sellerId
        userId
        role
        createdAt
        updatedAt
      }
      nextToken
    }
  }
`;
export const sellerUsersByUserId = /* GraphQL */ `
  query SellerUsersByUserId(
    $userId: ID!
    $sortDirection: ModelSortDirection
    $filter: ModelSellerUserFilterInput
    $limit: Int
    $nextToken: String
  ) {
    sellerUsersByUserId(
      userId: $userId
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        sellerId
        userId
        role
        createdAt
        updatedAt
      }
      nextToken
    }
  }
`;
export const buyerUsersByBuyerId = /* GraphQL */ `
  query BuyerUsersByBuyerId(
    $buyerId: ID!
    $sortDirection: ModelSortDirection
    $filter: ModelBuyerUserFilterInput
    $limit: Int
    $nextToken: String
  ) {
    buyerUsersByBuyerId(
      buyerId: $buyerId
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        buyerId
        userId
        role
        createdAt
        updatedAt
      }
      nextToken
    }
  }
`;
export const buyerUsersByUserId = /* GraphQL */ `
  query BuyerUsersByUserId(
    $userId: ID!
    $sortDirection: ModelSortDirection
    $filter: ModelBuyerUserFilterInput
    $limit: Int
    $nextToken: String
  ) {
    buyerUsersByUserId(
      userId: $userId
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        buyerId
        userId
        role
        createdAt
        updatedAt
      }
      nextToken
    }
  }
`;
export const userDevicesByUserId = /* GraphQL */ `
  query UserDevicesByUserId(
    $userId: ID!
    $sortDirection: ModelSortDirection
    $filter: ModelUserDeviceFilterInput
    $limit: Int
    $nextToken: String
  ) {
    userDevicesByUserId(
      userId: $userId
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        userId
        type
        app
        name
        meta
        token
        arn
        createdAt
        updatedAt
      }
      nextToken
    }
  }
`;
export const notificationsByDate = /* GraphQL */ `
  query NotificationsByDate(
    $userId: ID!
    $createdAt: ModelStringKeyConditionInput
    $sortDirection: ModelSortDirection
    $filter: ModelNotificationFilterInput
    $limit: Int
    $nextToken: String
  ) {
    notificationsByDate(
      userId: $userId
      createdAt: $createdAt
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        userId
        type
        typeId
        app
        senderId
        title
        meta
        message
        sent
        read
        createdAt
        updatedAt
      }
      nextToken
    }
  }
`;
export const chatsByBuyerId = /* GraphQL */ `
  query ChatsByBuyerId(
    $buyerId: ID!
    $sortDirection: ModelSortDirection
    $filter: ModelChatFilterInput
    $limit: Int
    $nextToken: String
  ) {
    chatsByBuyerId(
      buyerId: $buyerId
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        buyerId
        sellerId
        createdAt
        updatedAt
        chatMessageId
      }
      nextToken
    }
  }
`;
export const chatsBySellerId = /* GraphQL */ `
  query ChatsBySellerId(
    $sellerId: ID!
    $sortDirection: ModelSortDirection
    $filter: ModelChatFilterInput
    $limit: Int
    $nextToken: String
  ) {
    chatsBySellerId(
      sellerId: $sellerId
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        buyerId
        sellerId
        createdAt
        updatedAt
        chatMessageId
      }
      nextToken
    }
  }
`;
export const messagesByChatId = /* GraphQL */ `
  query MessagesByChatId(
    $chatId: ID!
    $sortDirection: ModelSortDirection
    $filter: ModelMessageFilterInput
    $limit: Int
    $nextToken: String
  ) {
    messagesByChatId(
      chatId: $chatId
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        chatId
        sellerId
        buyerId
        content
        media
        readBy
        createdAt
        updatedAt
        messageParentMessageId
        messageSenderId
      }
      nextToken
    }
  }
`;
export const messagesBySellerId = /* GraphQL */ `
  query MessagesBySellerId(
    $sellerId: ID!
    $sortDirection: ModelSortDirection
    $filter: ModelMessageFilterInput
    $limit: Int
    $nextToken: String
  ) {
    messagesBySellerId(
      sellerId: $sellerId
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        chatId
        sellerId
        buyerId
        content
        media
        readBy
        createdAt
        updatedAt
        messageParentMessageId
        messageSenderId
      }
      nextToken
    }
  }
`;
export const messagesByBuyerId = /* GraphQL */ `
  query MessagesByBuyerId(
    $buyerId: ID!
    $sortDirection: ModelSortDirection
    $filter: ModelMessageFilterInput
    $limit: Int
    $nextToken: String
  ) {
    messagesByBuyerId(
      buyerId: $buyerId
      sortDirection: $sortDirection
      filter: $filter
      limit: $limit
      nextToken: $nextToken
    ) {
      items {
        id
        chatId
        sellerId
        buyerId
        content
        media
        readBy
        createdAt
        updatedAt
        messageParentMessageId
        messageSenderId
      }
      nextToken
    }
  }
`;
