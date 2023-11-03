/* tslint:disable */
/* eslint-disable */
// this is an auto generated file. This will be overwritten

export const createProductCategory = /* GraphQL */ `
  mutation CreateProductCategory(
    $input: CreateProductCategoryInput!
    $condition: ModelProductCategoryConditionInput
  ) {
    createProductCategory(input: $input, condition: $condition) {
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
export const updateProductCategory = /* GraphQL */ `
  mutation UpdateProductCategory(
    $input: UpdateProductCategoryInput!
    $condition: ModelProductCategoryConditionInput
  ) {
    updateProductCategory(input: $input, condition: $condition) {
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
export const deleteProductCategory = /* GraphQL */ `
  mutation DeleteProductCategory(
    $input: DeleteProductCategoryInput!
    $condition: ModelProductCategoryConditionInput
  ) {
    deleteProductCategory(input: $input, condition: $condition) {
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
export const createProductSubCategory = /* GraphQL */ `
  mutation CreateProductSubCategory(
    $input: CreateProductSubCategoryInput!
    $condition: ModelProductSubCategoryConditionInput
  ) {
    createProductSubCategory(input: $input, condition: $condition) {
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
export const updateProductSubCategory = /* GraphQL */ `
  mutation UpdateProductSubCategory(
    $input: UpdateProductSubCategoryInput!
    $condition: ModelProductSubCategoryConditionInput
  ) {
    updateProductSubCategory(input: $input, condition: $condition) {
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
export const deleteProductSubCategory = /* GraphQL */ `
  mutation DeleteProductSubCategory(
    $input: DeleteProductSubCategoryInput!
    $condition: ModelProductSubCategoryConditionInput
  ) {
    deleteProductSubCategory(input: $input, condition: $condition) {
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
export const createOrder = /* GraphQL */ `
  mutation CreateOrder(
    $input: CreateOrderInput!
    $condition: ModelOrderConditionInput
  ) {
    createOrder(input: $input, condition: $condition) {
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
export const updateOrder = /* GraphQL */ `
  mutation UpdateOrder(
    $input: UpdateOrderInput!
    $condition: ModelOrderConditionInput
  ) {
    updateOrder(input: $input, condition: $condition) {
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
export const deleteOrder = /* GraphQL */ `
  mutation DeleteOrder(
    $input: DeleteOrderInput!
    $condition: ModelOrderConditionInput
  ) {
    deleteOrder(input: $input, condition: $condition) {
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
export const createCart = /* GraphQL */ `
  mutation CreateCart(
    $input: CreateCartInput!
    $condition: ModelCartConditionInput
  ) {
    createCart(input: $input, condition: $condition) {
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
export const updateCart = /* GraphQL */ `
  mutation UpdateCart(
    $input: UpdateCartInput!
    $condition: ModelCartConditionInput
  ) {
    updateCart(input: $input, condition: $condition) {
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
export const deleteCart = /* GraphQL */ `
  mutation DeleteCart(
    $input: DeleteCartInput!
    $condition: ModelCartConditionInput
  ) {
    deleteCart(input: $input, condition: $condition) {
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
export const createBuyer = /* GraphQL */ `
  mutation CreateBuyer(
    $input: CreateBuyerInput!
    $condition: ModelBuyerConditionInput
  ) {
    createBuyer(input: $input, condition: $condition) {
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
export const updateBuyer = /* GraphQL */ `
  mutation UpdateBuyer(
    $input: UpdateBuyerInput!
    $condition: ModelBuyerConditionInput
  ) {
    updateBuyer(input: $input, condition: $condition) {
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
export const deleteBuyer = /* GraphQL */ `
  mutation DeleteBuyer(
    $input: DeleteBuyerInput!
    $condition: ModelBuyerConditionInput
  ) {
    deleteBuyer(input: $input, condition: $condition) {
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
export const createSeller = /* GraphQL */ `
  mutation CreateSeller(
    $input: CreateSellerInput!
    $condition: ModelSellerConditionInput
  ) {
    createSeller(input: $input, condition: $condition) {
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
export const updateSeller = /* GraphQL */ `
  mutation UpdateSeller(
    $input: UpdateSellerInput!
    $condition: ModelSellerConditionInput
  ) {
    updateSeller(input: $input, condition: $condition) {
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
export const deleteSeller = /* GraphQL */ `
  mutation DeleteSeller(
    $input: DeleteSellerInput!
    $condition: ModelSellerConditionInput
  ) {
    deleteSeller(input: $input, condition: $condition) {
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
export const createProduct = /* GraphQL */ `
  mutation CreateProduct(
    $input: CreateProductInput!
    $condition: ModelProductConditionInput
  ) {
    createProduct(input: $input, condition: $condition) {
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
export const updateProduct = /* GraphQL */ `
  mutation UpdateProduct(
    $input: UpdateProductInput!
    $condition: ModelProductConditionInput
  ) {
    updateProduct(input: $input, condition: $condition) {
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
export const deleteProduct = /* GraphQL */ `
  mutation DeleteProduct(
    $input: DeleteProductInput!
    $condition: ModelProductConditionInput
  ) {
    deleteProduct(input: $input, condition: $condition) {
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
export const createProductFeedback = /* GraphQL */ `
  mutation CreateProductFeedback(
    $input: CreateProductFeedbackInput!
    $condition: ModelProductFeedbackConditionInput
  ) {
    createProductFeedback(input: $input, condition: $condition) {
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
export const updateProductFeedback = /* GraphQL */ `
  mutation UpdateProductFeedback(
    $input: UpdateProductFeedbackInput!
    $condition: ModelProductFeedbackConditionInput
  ) {
    updateProductFeedback(input: $input, condition: $condition) {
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
export const deleteProductFeedback = /* GraphQL */ `
  mutation DeleteProductFeedback(
    $input: DeleteProductFeedbackInput!
    $condition: ModelProductFeedbackConditionInput
  ) {
    deleteProductFeedback(input: $input, condition: $condition) {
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
export const createUser = /* GraphQL */ `
  mutation CreateUser(
    $input: CreateUserInput!
    $condition: ModelUserConditionInput
  ) {
    createUser(input: $input, condition: $condition) {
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
export const updateUser = /* GraphQL */ `
  mutation UpdateUser(
    $input: UpdateUserInput!
    $condition: ModelUserConditionInput
  ) {
    updateUser(input: $input, condition: $condition) {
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
export const deleteUser = /* GraphQL */ `
  mutation DeleteUser(
    $input: DeleteUserInput!
    $condition: ModelUserConditionInput
  ) {
    deleteUser(input: $input, condition: $condition) {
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
export const createSellerUser = /* GraphQL */ `
  mutation CreateSellerUser(
    $input: CreateSellerUserInput!
    $condition: ModelSellerUserConditionInput
  ) {
    createSellerUser(input: $input, condition: $condition) {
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
export const updateSellerUser = /* GraphQL */ `
  mutation UpdateSellerUser(
    $input: UpdateSellerUserInput!
    $condition: ModelSellerUserConditionInput
  ) {
    updateSellerUser(input: $input, condition: $condition) {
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
export const deleteSellerUser = /* GraphQL */ `
  mutation DeleteSellerUser(
    $input: DeleteSellerUserInput!
    $condition: ModelSellerUserConditionInput
  ) {
    deleteSellerUser(input: $input, condition: $condition) {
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
export const createBuyerUser = /* GraphQL */ `
  mutation CreateBuyerUser(
    $input: CreateBuyerUserInput!
    $condition: ModelBuyerUserConditionInput
  ) {
    createBuyerUser(input: $input, condition: $condition) {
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
export const updateBuyerUser = /* GraphQL */ `
  mutation UpdateBuyerUser(
    $input: UpdateBuyerUserInput!
    $condition: ModelBuyerUserConditionInput
  ) {
    updateBuyerUser(input: $input, condition: $condition) {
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
export const deleteBuyerUser = /* GraphQL */ `
  mutation DeleteBuyerUser(
    $input: DeleteBuyerUserInput!
    $condition: ModelBuyerUserConditionInput
  ) {
    deleteBuyerUser(input: $input, condition: $condition) {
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
export const createUserDevice = /* GraphQL */ `
  mutation CreateUserDevice(
    $input: CreateUserDeviceInput!
    $condition: ModelUserDeviceConditionInput
  ) {
    createUserDevice(input: $input, condition: $condition) {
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
export const updateUserDevice = /* GraphQL */ `
  mutation UpdateUserDevice(
    $input: UpdateUserDeviceInput!
    $condition: ModelUserDeviceConditionInput
  ) {
    updateUserDevice(input: $input, condition: $condition) {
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
export const deleteUserDevice = /* GraphQL */ `
  mutation DeleteUserDevice(
    $input: DeleteUserDeviceInput!
    $condition: ModelUserDeviceConditionInput
  ) {
    deleteUserDevice(input: $input, condition: $condition) {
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
export const createNotification = /* GraphQL */ `
  mutation CreateNotification(
    $input: CreateNotificationInput!
    $condition: ModelNotificationConditionInput
  ) {
    createNotification(input: $input, condition: $condition) {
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
export const updateNotification = /* GraphQL */ `
  mutation UpdateNotification(
    $input: UpdateNotificationInput!
    $condition: ModelNotificationConditionInput
  ) {
    updateNotification(input: $input, condition: $condition) {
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
export const deleteNotification = /* GraphQL */ `
  mutation DeleteNotification(
    $input: DeleteNotificationInput!
    $condition: ModelNotificationConditionInput
  ) {
    deleteNotification(input: $input, condition: $condition) {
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
export const createChat = /* GraphQL */ `
  mutation CreateChat(
    $input: CreateChatInput!
    $condition: ModelChatConditionInput
  ) {
    createChat(input: $input, condition: $condition) {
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
export const updateChat = /* GraphQL */ `
  mutation UpdateChat(
    $input: UpdateChatInput!
    $condition: ModelChatConditionInput
  ) {
    updateChat(input: $input, condition: $condition) {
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
export const deleteChat = /* GraphQL */ `
  mutation DeleteChat(
    $input: DeleteChatInput!
    $condition: ModelChatConditionInput
  ) {
    deleteChat(input: $input, condition: $condition) {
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
export const createMessage = /* GraphQL */ `
  mutation CreateMessage(
    $input: CreateMessageInput!
    $condition: ModelMessageConditionInput
  ) {
    createMessage(input: $input, condition: $condition) {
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
export const updateMessage = /* GraphQL */ `
  mutation UpdateMessage(
    $input: UpdateMessageInput!
    $condition: ModelMessageConditionInput
  ) {
    updateMessage(input: $input, condition: $condition) {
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
export const deleteMessage = /* GraphQL */ `
  mutation DeleteMessage(
    $input: DeleteMessageInput!
    $condition: ModelMessageConditionInput
  ) {
    deleteMessage(input: $input, condition: $condition) {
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
