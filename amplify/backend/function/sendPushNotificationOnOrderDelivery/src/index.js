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

const getOrdersDataBySellerId = async (sellerId) => {

  let nextToken = null;
  let orders = [];
  let count = 0;
  let ratingSum = 0;

  do {
    try {
      const query = `query searchOrders($sellerId: ID, $nextToken: String) {
      searchOrders(filter: { sellerId: { eq: $sellerId } },limit: 10, nextToken: $nextToken) {
        items {
          id
          sellerId
          rating
        }
        nextToken
      }
    }`;

      const variables = { sellerId: sellerId, nextToken };
      const headers = { headers: { 'x-api-key': API_KEY } };

      const response = await axios.post(
        API_URL,
        JSON.stringify({ query, variables }),
        headers
      );

      if (response.data.data) {
        const { items, nextToken: newNextToken } = response.data.data.searchOrders;
        for (const item of items) {
          if (item.rating) {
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

const updateSeller = async (id, rating) => {
  const query = `mutation UpdateSeller($id: ID!, $rating: Float!) {
    updateSeller(input: {id: $id, rating: $rating}) {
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

    if (record.eventName === 'MODIFY' && record.dynamodb.NewImage.orderStatus.S === 'DELIVERED') {
      const sellerId = record.dynamodb.NewImage.sellerId.S;
      const data = await getOrdersDataBySellerId(sellerId);
      const avgRating = (data.ratingsum / data.count).toFixed(1);
      console.log(avgRating)
      await updateSeller(sellerId, avgRating);


    }

  }
  return Promise.resolve('Successfully processed DynamoDB record');
};
