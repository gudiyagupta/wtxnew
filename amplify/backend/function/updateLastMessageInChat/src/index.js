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

// update chat
const updateChat = async (id, chatMessageId) => {
  const query = `
    mutation UpdateChat(
      $input: UpdateChatInput!
    ) {
      updateChat(input: $input) {
        id
        chatMessageId
      }
    }`;

  const variables = { input: { id: id, chatMessageId: chatMessageId } }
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
      if (record.eventName === 'INSERT') {
        const messageId = record.dynamodb.Keys.id.S;
        const chatId = record.dynamodb.NewImage.chatId.S;
        await updateChat(chatId, messageId);
      }
    } catch (error) {
      console.log('Missing some parmaters', error)
    }
  }
  return Promise.resolve('Successfully processed DynamoDB record');
};
