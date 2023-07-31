/* Amplify Params - DO NOT EDIT
  API_BACKEND_GRAPHQLAPIENDPOINTOUTPUT
  API_BACKEND_GRAPHQLAPIIDOUTPUT
  API_BACKEND_GRAPHQLAPIKEYOUTPUT
  ENV
  REGION
Amplify Params - DO NOT EDIT */

const Axios = require('axios');
const { SESClient, SendTemplatedEmailCommand } = require("@aws-sdk/client-ses");
const sesClient = new SESClient({
  region: process.env.REGION
});

const GRAPHQL_ENDPOINT = process.env.API_BACKEND_GRAPHQLAPIENDPOINTOUTPUT;
const GRAPHQL_API_KEY = process.env.API_BACKEND_GRAPHQLAPIKEYOUTPUT;

const getUser = async (id) => {
  const query = `query GetUser($id:ID!){
    getUser(id:$id){
        id
        role
        name
        email
        phone
    }
  }`;

  const variables = { id: id };
  const headers = { headers: { 'x-api-key': GRAPHQL_API_KEY } };

  try {
    const response = await Axios.post(GRAPHQL_ENDPOINT, JSON.stringify({ query, variables }), headers);
    return response.data.data.getUser;
  } catch (error) {
    console.log('getUserById error', error);
  }

}

const getSeller = async (id) => {
  const query = `query GetSeller($id:ID!){
    getSeller(id:$id){
        id
        name
    }
  }`;

  const variables = { id: id };
  const headers = { headers: { 'x-api-key': GRAPHQL_API_KEY } };

  try {
    const response = await Axios.post(GRAPHQL_ENDPOINT, JSON.stringify({ query, variables }), headers);
    return response.data.data.getSeller;
  } catch (error) {
    console.log('getSellerById error', error);
  }

}

const getBuyer = async (id) => {
  const query = `query GetBuyer($id:ID!){
    getBuyer(id:$id){
        id
        name
    }
  }`;

  const variables = { id: id };
  const headers = { headers: { 'x-api-key': GRAPHQL_API_KEY } };

  try {
    const response = await Axios.post(GRAPHQL_ENDPOINT, JSON.stringify({ query, variables }), headers);
    return response.data.data.getBuyer;
  } catch (error) {
    console.log('getBuyerById error', error);
  }

}

exports.handler = async (event) => {
  console.log(`EVENT: ${JSON.stringify(event)}`);
  for (const record of event.Records) {
    console.log(record.eventID);
    console.log(record.eventName);
    console.log('DynamoDB Record: %j', record.dynamodb);

    try {
      if (record.eventName === 'INSERT') {
        const userId = record.dynamodb.NewImage.userId?record.dynamodb.NewImage.userId.S:record.dynamodb.NewImage.id.S;
        const user = await getUser(userId);
        const params = {
          Destination: {
            ToAddresses: [user.email],
          },
          Source: 'noreply@worldtradex.com',
        };

        if (record.eventSourceARN.includes('SellerUser-')) {
          const sellerId = record.dynamodb.NewImage.sellerId['S'];
          const seller = await getSeller(sellerId);

          params.Template = "Seller_User_Invite";
          params.TemplateData = JSON.stringify({
            "sellerUser":user.name,
            "sellerAppStoreLink":process.env.SELLER_APP_STORE_URI,
            "sellerPlayStoreLink":process.env.SELLER_PLAY_STORE_URI
          });
        }
        else if (record.eventSourceARN.includes('BuyerUser-')) {
          const buyerId = record.dynamodb.NewImage.buyerId['S'];
          const buyer = await getBuyer(buyerId);

          params.Template = "Buyer_User_Invite";
          params.TemplateData = JSON.stringify({
            "buyerUser":user.name,
            "buyerAppStoreLink":process.env.BUYER_APP_STORE_URI,
            "buyerPlayStoreLink":process.env.BUYER_PLAY_STORE_URI
          });
        }
        else if (record.eventSourceARN.includes('User-')) {
          const role = record.dynamodb.NewImage.role['S'];

          params.Template = "Admin_User_Invite";
          params.TemplateData = JSON.stringify({
            "role":role,
            "adminUser":user.name
          });
        }
        const result = await sesClient.send(new SendTemplatedEmailCommand(params));
        console.log(`Email sent : ${JSON.stringify(result)}`);
      }
      return 'Successfully processed DynamoDB record';
    } catch (error) {
      console.log('Missing parameters/Error', error)
      return 'Error processing DynamoDB record';
    }
  }
};
