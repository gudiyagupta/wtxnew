const API_URL = process.env.API_BACKEND_GRAPHQLAPIENDPOINTOUTPUT;
const API_KEY = process.env.API_BACKEND_GRAPHQLAPIKEYOUTPUT;

const ALGOLIA = require('algoliasearch')(process.env.ALGOLIA_APP_ID, process.env.ALGOLIA_API_KEY)
const AXIOS = require('axios');
const moment = require('moment');

//#region Product

const getProduct = async (id) => {
  const query = `
        query GetProduct($id: ID!) {
            getProduct(id: $id) { 
              id
              code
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
      data.createdAt = moment(data.createdAt).unix();
      data.updatedAt = moment(data.updatedAt).unix();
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
              sort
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
    await ALGOLIA.initIndex('product-category').saveObject(item)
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
              name
              image
              active
              sort
              productCategoryId
              productCategory {
                id
                name
                image
              }
            }
        }
    `;

  const variables = { id: id }
  const headers = { headers: { 'x-api-key': API_KEY } }

  try {
    const response = await AXIOS.post(API_URL, JSON.stringify({ query, variables }), headers)
    if (response.data.data) {
      let data = response.data.data.getProductSubCategory;
      data.objectID = data.id
      return data
    } else {
      return null
    }
  } catch (error) {
    console.log('getProduct-SubCategory', error)
  }
}

const updateProductSubCategory = async (id) => {
  console.log('updateProductSubCategory', id)
  const item = await getProductSubCategory(id)
  if (item) {
    console.log('productSubCategory', item)
    await ALGOLIA.initIndex('product-subcategory').saveObject(item)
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
        if (record.eventSourceARN.includes('ProductCategory-')) await updateProductCategory(id)
        if (record.eventSourceARN.includes('ProductSubCategory-')) await updateProductSubCategory(id)
        break;
      case 'REMOVE':
        let event = '';
        if (record.eventSourceARN.includes('Product-')) event = 'product';
        if (record.eventSourceARN.includes('ProductCategory-')) event = 'product-category';
        if (record.eventSourceARN.includes('ProductSubCategory-')) event = 'product-subcategory'
        await ALGOLIA.initIndex(event).deleteObject(id);
        break;
      default:
        console.log(`Unsupported event type: ${eventName}`);
    }
  }
};