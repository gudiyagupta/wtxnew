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

// get all sellers
const getAllSellerUsers = async (sellerId) => {
  let nextToken = null;
  let sellerUsers = [];
  let count = 0;

  do {
    const query = `query sellerUsersBySellerId($sellerId: ID!,$nextToken: String) {
      sellerUsersBySellerId(sellerId:$sellerId,limit: 10, nextToken: $nextToken) {
        items {
          id
          userId
        }
        nextToken
      }
    }`;

    const variables = { sellerId: sellerId, nextToken };
    const headers = { headers: { 'x-api-key': API_KEY } };

    try {
      const response = await Axios.post(
        API_URL,
        JSON.stringify({ query, variables }),
        headers
      );
      console.log('response', response.data)
      if (response.data.data) {
        const { items, nextToken: newNextToken } = response.data.data.sellerUsersBySellerId;

        count = count + items.length;
        sellerUsers = sellerUsers.concat(items);
        nextToken = newNextToken;
      } else {
        nextToken = null;
      }
    } catch (error) {
      console.log('getAllSellerUsers', error);
      nextToken = null;
    }
  } while (nextToken);
  console.log('count', count)
  return sellerUsers;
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

    if (record.eventName === 'MODIFY' && record.dynamodb.NewImage.orderStatus.S === 'RETURNED' && record.dynamodb.NewImage.paymentStatus.S === 'SUCCEEDED') {

      try {
        const sellerId = record.dynamodb.NewImage.sellerId.S;
        console.log('sellerId', sellerId);
        const sellers = await getAllSellerUsers(sellerId);
        const orderId = record.dynamodb.NewImage.id.S;
        const order = await getOrder(orderId);

        let [meta, notification] = [{}, {}];
        meta.sellerId = sellerId
        notification.meta = JSON.stringify(meta);

        for (user of sellers) {

            notification.userId= user.userId,
            notification.senderId= '',
            notification.title= `Order Return Accepted: ${order.seller.name}`,
            notification.message= `#${order.code}: Returned By ${order.buyer.name} `,
            notification.type= 'ORDER',
            notification.typeId= record.dynamodb.NewImage.id['S'],
            notification.sent= false,
            notification.read= false,
            notification.app= 'SELLER'
          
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
