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

// get all buyers
const getAllBuyers = async () => {
    let nextToken = null;
    let buyers = [];
    let count = 0;

    do {
        const query = `query listBuyer($nextToken: String) {
        listBuyers(limit: 10, nextToken: $nextToken) {
          items {
            id
          }
          nextToken
        }
      }`;

        const variables = { nextToken };
        const headers = { headers: { 'x-api-key': GRAPHQL_API_KEY } };

        try {
            const response = await axios.post(
                GRAPHQL_ENDPOINT,
                JSON.stringify({ query, variables }),
                headers
            );

            if (response.data.data) {
                const { items, nextToken: newNextToken } = response.data.data.listBuyers;
                count = count + items.length;
                buyers = buyers.concat(items);
                nextToken = newNextToken;
            } else {
                nextToken = null;
            }
        } catch (error) {
            console.log('getAllBuyers', error);
            nextToken = null;
        }
    } while (nextToken);
    console.log('count', count)
    return buyers;
}


// update product
const updateBuyer = async (id, name) => {
    const query = `
    mutation UpdateBuyer(
      $input: UpdateBuyerInput!
    ) {
      updateBuyer(input: $input) {
        id
        name
      }
    }`;
    const variables = { input:{id: id,name:name}}
    const headers = { headers: { 'x-api-key': GRAPHQL_API_KEY } }

    try {
        const response = await axios.post(GRAPHQL_ENDPOINT, JSON.stringify({ query, variables }), headers)
        console.log('response', response.data)
    } catch (error) {
        console.log('error', error)
    }
}

// update all buyers
const updateAllBuyers = async () => {
    const buyers = await getAllBuyers();
    console.log(buyers);
    console.log(buyers.length);
    for (let i in buyers) {
        console.log(i);
        await updateBuyer(buyers[i].id, buyers[i].name);
    }
}

exports.handler = async (event) => {
    console.log(`EVENT: ${JSON.stringify(event)}`);
    
    await updateAllBuyers();
    return {
        statusCode: 200,
        body: JSON.stringify('Updated All Buyers!'),
    };
};