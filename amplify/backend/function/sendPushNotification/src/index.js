/* Amplify Params - DO NOT EDIT
  API_BACKEND_GRAPHQLAPIENDPOINTOUTPUT
  API_BACKEND_GRAPHQLAPIIDOUTPUT
  API_BACKEND_GRAPHQLAPIKEYOUTPUT
  ENV
  REGION
Amplify Params - DO NOT EDIT */

const GRAPHQL_ENDPOINT = process.env.API_BACKEND_GRAPHQLAPIENDPOINTOUTPUT;
const GRAPHQL_API_KEY = process.env.API_BACKEND_GRAPHQLAPIKEYOUTPUT;

const axios = require("axios");
const { SNSClient, PublishCommand, DeleteEndpointCommand } = require("@aws-sdk/client-sns");

const getUserDevices = async (userId) => {
  const query = `
    query GetUserDevicesByUserId($userId: ID!) {
      userDevicesByUserId(userId: $userId) {
        items {
          id
          arn
        }
      }
    }  
  `;

  const variables = { userId: userId };
  const headers = { headers: { 'x-api-key': GRAPHQL_API_KEY } };

  try {
    const response = await axios.post(GRAPHQL_ENDPOINT, JSON.stringify({ query, variables }), headers);
    return response.data.data.userDevicesByUserId.items;
  } catch (error) {
    console.log('getUserById error', error);
    throw error;
  }
}

const deleteUserDevice = async (id) => {
  const query = `mutation deleteUserDevice($id: ID!) {
    deleteUserDevice(input: {id: $id}) {
      id
    }
  }`;

  const variables = { id: id }
  const headers = { headers: { 'x-api-key': GRAPHQL_API_KEY } }

  try {
    const response = await axios.post(GRAPHQL_ENDPOINT, JSON.stringify({ query, variables }), headers)
    console.log('response', response.data)
  } catch (error) {
    console.log('error', error)
  }
}

const deleteUserDeviceArnSNS = async (endpointArn) => {

  try {
    const command = new DeleteEndpointCommand({
      EndpointArn: endpointArn,
    });

    const client = new SNSClient({ region: process.env.REGION });
    const response = await client.send(command);

    console.log("Endpoint deleted successfully", response);
  } catch (error) {
    console.error("Error deleting endpoint:", error);
  }
}

const sendPushNotification = async (deviceArn, senderId, title, message, type, typeId, deviceId) => {
  var params = {
    TargetArn: deviceArn,
    MessageStructure: 'json',
    Message: JSON.stringify({
      "GCM": JSON.stringify({
        "notification": {
          "title": title,
          "body": message,
          "sound": "default"
        }, "priority": "high",
        "content_available": true,
        "data": {
          "senderId": senderId,
          "type": type,
          "id": typeId
        }
      })
    })
  };

  try {
    const client = new SNSClient({ region: process.env.REGION });
    const command = new PublishCommand(params);
    const response = await client.send(command);

    return response;
  } catch (error) {
    console.log('error', error)
    if (error.name === 'EndpointDisabledException') {
      await deleteUserDevice(deviceId)
      await deleteUserDeviceArnSNS(deviceArn)
    }
  }
}

exports.handler = async (event) => {
  console.log(`EVENT: ${JSON.stringify(event)}`);

  try {
    for (const record of event.Records) {
      console.log(record.eventID);
      console.log(record.eventName);
      console.log('DynamoDB Record: %j', record.dynamodb);

      if (record.eventName === 'INSERT') {
        const userId = record.dynamodb.NewImage.userId['S'];
        const title = record.dynamodb.NewImage.title ? record.dynamodb.NewImage.title['S'] : 'Buckler App';
        const message = record.dynamodb.NewImage.message['S'];
        const type = record.dynamodb.NewImage.type['S'];
        const typeId = record.dynamodb.NewImage.typeId['S'];
        const senderId = record.dynamodb.NewImage.senderId['S'];

        const userDevices = await getUserDevices(userId);

        for (let i in userDevices) {
          const device = userDevices[i]
          const deviceArn = device.arn;
          const deviceId = device.id;

          if (deviceArn) await sendPushNotification(deviceArn, senderId, title, message, type, typeId, deviceId)
          else console.log('invalid arn', device)
        }
      }
    }
    return Promise.resolve('complete');
  } catch (error) {
    console.log('handler error', error);
    return Promise.resolve('error');
  }
};
