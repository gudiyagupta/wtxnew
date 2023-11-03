/* Amplify Params - DO NOT EDIT
	API_BACKEND_GRAPHQLAPIENDPOINTOUTPUT
	API_BACKEND_GRAPHQLAPIIDOUTPUT
	API_BACKEND_GRAPHQLAPIKEYOUTPUT
	ENV
	REGION
Amplify Params - DO NOT EDIT */

const Axios = require('axios');

const API_URL = process.env.API_BACKEND_GRAPHQLAPIENDPOINTOUTPUT;
const API_KEY = process.env.API_BACKEND_GRAPHQLAPIKEYOUTPUT;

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
          buyer{
            id
            name
          }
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

// get all buyers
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
          seller{
            id
            name
          }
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

const getChat = async (id) => {
  const query = `query GetChat($id:ID!){
    getChat(id:$id){
        id
        buyerId
        buyer{
          name
        }
        sellerId
        seller{
          name
        }
    }
  }`;

  const variables = { id: id };
  const headers = { headers: { 'x-api-key': API_KEY } };

  try {
    const response = await Axios.post(API_URL, JSON.stringify({ query, variables }), headers);
    return response.data.data.getChat;
  } catch (error) {
    console.log('getChatById error', error);
  }
}

exports.handler = async (event) => {
  console.log(`EVENT: ${JSON.stringify(event)}`);
  for (const record of event.Records) {
    if (record.eventName === 'INSERT') {
      console.log(record.eventID);
      console.log(record.eventName);
      console.log('DynamoDB Record: %j', record.dynamodb);

      try {
        const recordData = record.dynamodb.NewImage;
        const host = recordData.buyerId?.S ? 'BUYER' : 'SELLER';
        let [meta, notification] = [{}, {}];

       
        // recordData.buyerId?.S ? meta.buyerId = recordData.buyerId?.S : meta.sellerId = recordData.sellerId?.S;
        // notification.meta = JSON.stringify(meta);
        // console.log(meta)
        const chat = await getChat(recordData.chatId.S);
        console.log('chat', chat)

        host==='SELLER'?meta.buyerId=chat.buyerId:meta.sellerId=chat.sellerId
        notification.meta=JSON.stringify(meta)

        const hostId = host === 'BUYER' ? chat.sellerId : chat.buyerId;
        const users = await (host === 'BUYER' ? getAllSellerUsers : getAllBuyerUsers)(hostId);

        if (users) {
          const messageType = recordData.content.M.type.S;
          const messageContent = messageType === 'text' ? recordData.content.M.text.S :
            messageType === 'product' ? 'product Enquiry 🛍️' : 'New Message';

          for (const user of users) {
            const isBuyer = host === 'BUYER';

            notification.userId = user.userId;
            notification.senderId = '';
            notification.message = messageContent;
            notification.type = 'CHAT';
            notification.typeId = recordData.chatId.S;
            notification.sent = false;
            notification.read = false;
            notification.title = `${isBuyer ? chat.buyer.name : chat.seller.name} (${isBuyer ? chat.seller.name : chat.buyer.name})`;
            notification.app = `${isBuyer ? 'SELLER' : 'BUYER'}`;

            console.log('notification', notification);
            await createNotification(notification);
          }
        }
      } catch (error) {
        console.log('Missing some parameters', error);
      }
    }
  }
  return Promise.resolve('Successfully processed DynamoDB record');
};
