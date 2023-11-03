/* Amplify Params - DO NOT EDIT
	API_BACKEND_GRAPHQLAPIENDPOINTOUTPUT
	API_BACKEND_GRAPHQLAPIIDOUTPUT
	API_BACKEND_GRAPHQLAPIKEYOUTPUT
	ENV
	REGION
Amplify Params - DO NOT EDIT */

const Axios = require('axios');

const API_KEY = process.env.API_BACKEND_GRAPHQLAPIKEYOUTPUT;
const API_URL = process.env.API_BACKEND_GRAPHQLAPIENDPOINTOUTPUT;

const getOrder = async (id) => {
  const query = `query GetOrder($id:ID!){
    getOrder(id:$id){
        id
        code
        seller{
          id
          name
        }
        buyer{
          id 
          name
        }
    }
  }`;

  const variables = { id: id };
  const headers = { headers: { 'x-api-key': API_KEY } };

  try {
    const response = await Axios.post(API_URL, JSON.stringify({ query, variables }), headers);
    console.log(response)
    return response.data.data.getOrder;
  } catch (error) {
    console.log('getOrderById error', error);
  }
}

// get all buyers
const getAllBuyerUsers = async (buyerId) => {
  let nextToken = null;
  let buyerUsers = [];
  let count = 0;

  do {
    const query = `query buyerUsersByBuyerId($buyerId: ID!,$nextToken: String) {
      buyerUsersByBuyerId(buyerId:$buyerId,limit: 10, nextToken: $nextToken) {
        items {
          id
          userId
        }
        nextToken
      }
    }`;

    const variables = { buyerId: buyerId, nextToken };
    const headers = { headers: { 'x-api-key': API_KEY } };

    try {
      const response = await Axios.post(
        API_URL,
        JSON.stringify({ query, variables }),
        headers
      );
      console.log('response', response.data)
      if (response.data.data) {
        const { items, nextToken: newNextToken } = response.data.data.buyerUsersByBuyerId;

        count = count + items.length;
        buyerUsers = buyerUsers.concat(items);
        nextToken = newNextToken;
      } else {
        nextToken = null;
      }
    } catch (error) {
      console.log('getAllBuyerUsers', error);
      nextToken = null;
    }
  } while (nextToken);
  console.log('count', count)
  return buyerUsers;
}

const createNotification = async (notification) => {
  const query = `mutation CreateNotification($input: CreateNotificationInput!) {
    createNotification(input: $input) {
      id
    }
  }`;

  const variables = { input: notification }
  const headers = { headers: { 'x-api-key': API_KEY } }

  try {
    const response = await Axios.post(API_URL, JSON.stringify({ query, variables }), headers)
    console.log('createNotification', response.data)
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

    if (record.eventName === 'MODIFY' && record.dynamodb.NewImage.orderStatus.S === 'CLOSED' && record.dynamodb.NewImage.paymentStatus.S === 'SUCCEEDED') {

      try {
        const buyerId = record.dynamodb.NewImage.buyerId.S;
        console.log('buyerId', buyerId);
        const buyers = await getAllBuyerUsers(buyerId);
        const orderId = record.dynamodb.NewImage.id.S;
        const order = await getOrder(orderId);

        let [meta, notification] = [{}, {}];
        meta.buyerId = buyerId
        notification.meta = JSON.stringify(meta);

        for (user of buyers) {

          notification.userId = user.userId,
            notification.senderId = '',
            notification.title = `Order Cancelled: ${order.buyer.name}`,
            notification.message= `#${order.code}: Cancelled By ${order.seller.name} `,
            notification.type = 'ORDER',
            notification.typeId = record.dynamodb.NewImage.id['S'],
            notification.sent = false,
            notification.read = false,
            notification.app = 'BUYER'
          console.log('notification', notification);

          await createNotification(notification)
        }
      } catch (error) {
        console.log('Missing some parameters', error);
      }
    }
  }
  return Promise.resolve('Successfully processed DynamoDB record');
};
