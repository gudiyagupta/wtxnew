/* Amplify Params - DO NOT EDIT
	API_BACKEND_GRAPHQLAPIENDPOINTOUTPUT
	API_BACKEND_GRAPHQLAPIIDOUTPUT
	API_BACKEND_GRAPHQLAPIKEYOUTPUT
	ENV
	REGION
Amplify Params - DO NOT EDIT */

const axios = require('axios');

const GRAPHQL_API_KEY = process.env.API_BACKEND_GRAPHQLAPIKEYOUTPUT;
const GRAPHQL_ENDPOINT = process.env.API_BACKEND_GRAPHQLAPIENDPOINTOUTPUT;

const getAllSellerUsersBySellerId = async (id) => {
  const query = `query SellerUsersBySellerId($sellerId: ID!) {
    sellerUsersBySellerId(sellerId: $sellerId) {
      items {
        id
        sellerId
        userId
        role
        createdAt
        updatedAt
      }
    }
  }`;

  const variables = { sellerId: id };
  const headers = { headers: { 'x-api-key': GRAPHQL_API_KEY } };

  try {
    const response = await axios.post(GRAPHQL_ENDPOINT, JSON.stringify({ query, variables }), headers);
    return response.data.data.sellerUsersBySellerId.items;
  } catch (error) {
    console.log('getSellerUserBySellerId error', error);
  }

}

const createNotification = async (notification) => {
  const query = `mutation CreateNotification($input: CreateNotificationInput!) {
    createNotification(input: $input) {
      id
    }
  }`;

  const variables = { input: notification }
  const headers = { headers: { 'x-api-key': GRAPHQL_API_KEY } }

  try {
    const response = await axios.post(GRAPHQL_ENDPOINT, JSON.stringify({ query, variables }), headers)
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

    //Notify AllSellerUsersOwner
    try {
      if (record.eventName == 'MODIFY' && record.dynamodb.NewImage.paymentStatus['S'] == 'SUCCEEDED' && record.dynamodb.OldImage.paymentStatus['S'] == 'PENDING') {

        const sellerId = record.dynamodb.NewImage.sellerId['S'];
        const sellerUsers = await getAllSellerUsersBySellerId(sellerId);
        const sellerOwnerUsers = sellerUsers.filter(user => user.role === 'OWNER'|| 'EDITOR');

        let [meta, notification] = [{}, {}];
        meta.sellerId = sellerId
        notification.meta = JSON.stringify(meta);

        if (sellerOwnerUsers.length > 0) {
          for (user of sellerOwnerUsers) {
            
              notification.userId= user.userId,
              notification.senderId= '',
              notification.title= "Order Notification",
              notification.message= `Accept or Reject the Order`,
              notification.type= 'ORDER',
              notification.typeId= record.dynamodb.NewImage.id['S'],
              notification.sent= false,
              notification.read= false,
              notification.app= 'SELLER'
            
            console.log('notification', notification);

            await createNotification(notification)
          }
        } else {
          console.log('No SellerOwnerUsers Exist for Seller')
        }
      }
    } catch (error) {
      console.log('Parameters are Missing', error);
    }
  }
  return Promise.resolve('Successfully processed DynamoDB record');
};
