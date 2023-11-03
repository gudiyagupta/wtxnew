/* Amplify Params - DO NOT EDIT
	API_BACKEND_GRAPHQLAPIENDPOINTOUTPUT
	API_BACKEND_GRAPHQLAPIIDOUTPUT
	API_BACKEND_GRAPHQLAPIKEYOUTPUT
	ENV
	REGION
Amplify Params - DO NOT EDIT */
const axios = require('axios');

const API_KEY = process.env.API_BACKEND_GRAPHQLAPIKEYOUTPUT;
const API_URL = process.env.API_BACKEND_GRAPHQLAPIENDPOINTOUTPUT;

const getproductFeedbackByProductId = async (productId) => {

  let nextToken = null;
  let orders = [];
  let count = 0;
  let ratingSum = 0;

  do {
    try {
      const query = ` query ProductFeedbacksByProductId(
      $productId: ID!
      $limit: Int
      $nextToken: String
    ) {
      productFeedbacksByProductId(
        productId: $productId
        limit: $limit
        nextToken: $nextToken
      ) {
        items {
          id
          productId
          buyerUserId
          comment
          rating
          media
          createdAt
          updatedAt
          productFeedbackSellerId
          isVerified
        }
        nextToken
      }
    }`;

      const variables = { productId: productId, nextToken };
      const headers = { headers: { 'x-api-key': API_KEY } };

      const response = await axios.post(
        API_URL,
        JSON.stringify({ query, variables }),
        headers
      );

      if (response.data.data) {
        const { items, nextToken: newNextToken } = response.data.data.productFeedbacksByProductId;
        for (const item of items) {
          if (item.rating && item.isVerified===true) {
            ratingSum = ratingSum + item.rating;
            count++;
          }
        }

        orders = orders.concat(items);
        nextToken = newNextToken;
      } else {
        nextToken = null;
      }
    } catch (error) {
      console.log('getAllOrders', error);
      nextToken = null;
    }
  } while (nextToken);

  return {
    'count': count,
    'ratingsum': ratingSum
  };
}

const updateProduct = async (id, rating) => {
  const query = `mutation UpdateProduct($id: ID!, $rating: Float!) {
    updateProduct(input: {id: $id, rating: $rating}) {
      id
      rating
    }
  }`;
  const variables = { id: id, rating: rating }
  const headers = { headers: { 'x-api-key': API_KEY } }

  try {
    const response = await axios.post(API_URL, JSON.stringify({ query, variables }), headers)
    console.log('response', response.data)
  } catch (error) {
    console.log('error', error)
  }
}

exports.handler = async (event) => {
  console.log(`EVENT: ${JSON.stringify(event)}`);
  for (const record of event.Records) {
    console.log(record.eventID);
    console.log(record.eventName);
    console.log('DynamoDB Record: %j', record.dynamodb);

    try {
      console.log('rating', record.dynamodb.NewImage.rating.N)
      const productId = record.dynamodb.NewImage.productId.S;
      const data = await getproductFeedbackByProductId(productId);
      let avg;
      if(data.count===0){
        avg=0
      }else{
        avg = (data.ratingsum / data.count).toFixed(1);
      }
      await updateProduct(productId, avg)
    } catch (error) {
      console.log('Missing some parameters', error)
    }
  }
  return Promise.resolve('Successfully processed DynamoDB record');
};
