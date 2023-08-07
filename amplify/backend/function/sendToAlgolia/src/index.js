/* Amplify Params - DO NOT EDIT
  API_BACKEND_GRAPHQLAPIENDPOINTOUTPUT
  API_BACKEND_GRAPHQLAPIIDOUTPUT
  API_BACKEND_GRAPHQLAPIKEYOUTPUT
  ENV
  REGION
Amplify Params - DO NOT EDIT */

const API_URL = process.env.API_BACKEND_GRAPHQLAPIENDPOINTOUTPUT;
const API_KEY = process.env.API_BACKEND_GRAPHQLAPIKEYOUTPUT;
const ALGOLIA = require('algoliasearch')(process.env.ALGOLIA_APP_ID, process.env.ALGOLIA_API_KEY)
const AXIOS = require('axios');
const moment = require('moment');

//#region User

const getUser = async (id) => {
  const query = `
        query GetUser($id: ID!) {
            getUser(id: $id) { 
              id
              name
              phone
              email
              role
            }
        }
    `;

  const variables = { id: id }
  const headers = { headers: { 'x-api-key': API_KEY } }

  try {
    const response = await AXIOS.post(API_URL, JSON.stringify({ query, variables }), headers)
    if (response.data.data) {
      console.log(response.data.data)
      let data = response.data.data.getUser;
      data.objectID = data.id
      if (data.address) data.address = JSON.parse(data.address)
      return data
    } else {
      return null
    }
  } catch (error) {
    console.log('getUser', error)
  }
}

const updateUser = async (id) => {
  console.log('updateUser', id)
  const item = await getUser(id)
  if (item) {
    console.log('user', item)
    await ALGOLIA.initIndex('user').saveObject(item)
    console.log('user saved in algolia')
  } else {
    console.log('user not found', id)
  }
}

//#endregion

//#region Product

const getProduct = async (id) => {
  const query = `
        query GetProduct($id: ID!) {
            getProduct(id: $id) { 
              id
              name
              rating
              active
              verified
              listPrice
              unitPrice
              tierPrice
              unitType
              image
              leadTime
              stock
              sellerId
              seller {
                id
                name
                active
                verified
              }
              productCategoryId
              productCategory {
                id
                name
                active
              }
              productSubCategoryId
              productSubCategory {
                id
                name
                active
                productCategoryId
              }
              createdAt
              updatedAt
            }
        }
    `;

  const variables = { id: id }
  const headers = { headers: { 'x-api-key': API_KEY } }

  try {
    const response = await AXIOS.post(API_URL, JSON.stringify({ query, variables }), headers)
    if (response.data.data) {
      console.log(response.data.data)
      let data = response.data.data.getProduct;
      const createdAt = data.createdAt;
      const unixTimestamp = moment(createdAt).unix();
      data.modified_createdAt = unixTimestamp;
      data.objectID = data.id
      return data
    } else {
      return null
    }
  } catch (error) {
    console.log('getProduct', error)
  }
}

const updateProduct = async (id) => {
  console.log('updateProduct', id)
  const item = await getProduct(id)
  if (item) {
    console.log('product', item)
    await ALGOLIA.initIndex('product').saveObject(item)
    console.log('product saved in algolia')
  } else {
    console.log('product not found', id)
  }
}

//#endregion

//#region Seller

const getSeller = async (id) => {
  const query = `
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
              rating
              products {
                nextToken
              }
              orders {
                nextToken
              }
              users {
                nextToken
              }
            }
        }
    `;

  const variables = { id: id }
  const headers = { headers: { 'x-api-key': API_KEY } }

  try {
    const response = await AXIOS.post(API_URL, JSON.stringify({ query, variables }), headers)
    if (response.data.data) {
      console.log(response.data.data)
      let data = response.data.data.getSeller;
      data.objectID = data.id
      return data
    } else {
      return null
    }
  } catch (error) {
    console.log('getSeller', error)
  }
}

const updateSeller = async (id) => {
  console.log('updateSeller', id)
  const item = await getSeller(id)
  if (item) {
    console.log('seller', item)
    await ALGOLIA.initIndex('seller').saveObject(item)
    console.log('seller saved in algolia')
  } else {
    console.log('seller not found', id)
  }
}

//#endregion

//#region Buyer

const getBuyer = async (id) => {
  const query = `
        query GetBuyer($id: ID!) {
            getBuyer(id: $id) { 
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
              cart {
                id
                subTotal
                taxTotal
                deliveryTotal
                total
                createdAt
                updatedAt
                cartBuyerId
              }
              rating
              orders {
                nextToken
              }
              users {
                nextToken
              }
              buyerCartId
            }
        }
    `;

  const variables = { id: id }
  const headers = { headers: { 'x-api-key': API_KEY } }

  try {
    const response = await AXIOS.post(API_URL, JSON.stringify({ query, variables }), headers)
    if (response.data.data) {
      console.log(response.data.data)
      let data = response.data.data.getBuyer;
      data.objectID = data.id
      return data
    } else {
      return null
    }
  } catch (error) {
    console.log('getBuyer', error)
  }
}

const updateBuyer = async (id) => {
  console.log('updateBuyer', id)
  const item = await getBuyer(id)
  if (item) {
    console.log('buyer', item)
    await ALGOLIA.initIndex('buyer').saveObject(item)
    console.log('buyer saved in algolia')
  } else {
    console.log('buyer not found', id)
  }
}

//#endregion

//#region Order

const getOrder = async (id) => {
  const query = `
        query GetOrder($id: ID!) {
            getOrder(id: $id) { 
              id
              code
              buyerId
              buyer {
                id
                buyerType
                name
                active
                verified
                buyerCartId
              }
              sellerId
              seller {
                id
                name
                active
                verified
                rating
              }
              userId
              taxTotal
              deliveryTotal
              subTotal
              total
              orderStatus
              paymentStatus
              createdAt
              updatedAt
            }
        }
    `;

  const variables = { id: id }
  const headers = { headers: { 'x-api-key': API_KEY } }

  try {
    const response = await AXIOS.post(API_URL, JSON.stringify({ query, variables }), headers)
    if (response.data.data) {
      console.log(response.data.data)
      let data = response.data.data.getOrder;
      const createdAt = data.createdAt;
      const unixTimestamp = moment(createdAt).unix();
      data.modified_createdAt = unixTimestamp;
      data.objectID = data.id
      return data
    } else {
      return null
    }
  } catch (error) {
    console.log('getOrder', error)
  }
}

const updateOrder = async (id) => {
  console.log('updateOrder', id)
  const item = await getOrder(id)
  if (item) {
    console.log('order', item)
    await ALGOLIA.initIndex('order').saveObject(item)
    console.log('order saved in algolia')
  } else {
    console.log('order not found', id)
  }
}

//#endregion

//#region ProductCategory

const getProductCategory = async (id) => {
  const query = `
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
            }
        }
    `;

  const variables = { id: id }
  const headers = { headers: { 'x-api-key': API_KEY } }

  try {
    const response = await AXIOS.post(API_URL, JSON.stringify({ query, variables }), headers)
    if (response.data.data) {
      console.log(response.data.data)
      let data = response.data.data.getProductCategory;
      data.objectID = data.id
      return data
    } else {
      return null
    }
  } catch (error) {
    console.log('getProductCategory', error)
  }
}

const updateProductCategory = async (id) => {
  console.log('updateProductCategory', id)
  const item = await getProductCategory(id)
  if (item) {
    console.log('productCategory', item)
    await ALGOLIA.initIndex('productCategory').saveObject(item)
    console.log('productCategory saved in algolia')
  } else {
    console.log('productCategory not found', id)
  }
}

//#endregion

//#region ProductSubCategory

const getProductSubCategory = async (id) => {
  const query = `
        query GetProductSubCategory($id: ID!) {
            getProductSubCategory(id: $id) { 
              id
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
            }
        }
    `;

  const variables = { id: id }
  const headers = { headers: { 'x-api-key': API_KEY } }

  try {
    const response = await AXIOS.post(API_URL, JSON.stringify({ query, variables }), headers)
    if (response.data.data) {
      console.log(response.data.data)
      let data = response.data.data.getProductSubCategory;
      data.objectID = data.id
      return data
    } else {
      return null
    }
  } catch (error) {
    console.log('getProductSubCategory', error)
  }
}

const updateProductSubCategory = async (id) => {
  console.log('updateProductSubCategory', id)
  const item = await getProductSubCategory(id)
  if (item) {
    console.log('productSubCategory', item)
    await ALGOLIA.initIndex('productSubCategory').saveObject(item)
    console.log('productSubCategory saved in algolia')
  } else {
    console.log('productSubCategory not found', id)
  }
}

//#endregion

exports.handler = async (event) => {
  console.log(`EVENT: ${JSON.stringify(event)}`);

  for (const record of event.Records) {
    const id = record.dynamodb.Keys.id.S
    const eventName = record.eventName;

    switch (eventName) {
      case 'INSERT':
      case 'MODIFY':
        if (record.eventSourceARN.includes('Product-')) await updateProduct(id)
        if (record.eventSourceARN.includes('User-')) await updateUser(id)
        if (record.eventSourceARN.includes('Seller-')) await updateSeller(id)
        if (record.eventSourceARN.includes('Buyer-')) await updateBuyer(id)
        if (record.eventSourceARN.includes('Order-')) await updateOrder(id)
        if (record.eventSourceARN.includes('ProductCategory-')) await updateProductCategory(id)
        if (record.eventSourceARN.includes('ProductSubCategory-')) await updateProductSubCategory(id)
        break;
      case 'REMOVE':
        let event = '';
        if (record.eventSourceARN.includes('Product-')) event = 'product';
        if (record.eventSourceARN.includes('User-')) event = 'user';
        if (record.eventSourceARN.includes('Seller-')) event = 'seller';
        if (record.eventSourceARN.includes('Buyer-')) event = 'buyer';
        if (record.eventSourceARN.includes('Order-')) event = 'order';
        if (record.eventSourceARN.includes('ProductCategory-')) event = 'productCategory';
        if (record.eventSourceARN.includes('ProductSubCategory-')) event = 'productSubCategory'
        await ALGOLIA.initIndex(event).deleteObject(id);
        break;
      default:
        console.log(`Unsupported event type: ${eventName}`);
    }
  }
};

