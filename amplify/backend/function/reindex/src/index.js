/* Amplify Params - DO NOT EDIT
    API_BACKEND_GRAPHQLAPIENDPOINTOUTPUT
    API_BACKEND_GRAPHQLAPIIDOUTPUT
    API_BACKEND_GRAPHQLAPIKEYOUTPUT
    ENV
    REGION
Amplify Params - DO NOT EDIT */

const axios = require('axios');

const API_URL = process.env.API_BACKEND_GRAPHQLAPIENDPOINTOUTPUT;
const API_KEY = process.env.API_BACKEND_GRAPHQLAPIKEYOUTPUT;

const indexEntity = async (name, names) => {
    const items = await getEntityItems(names);
    console.log(name, 'count', items.length);

    let tasks = []
    for (const item of items) {
        console.log(name, item.id);
        tasks.push(updateEntity(name, item));

        if (tasks.length === 300) {
            await Promise.all(tasks);
            tasks = []
        }
    }
    // console.log(tasks)
    await Promise.all(tasks);
}

const getEntityItems = async (names) => {
    const query = `
    query MyQuery($nextToken: String) {
        list${names} (limit: 1000, nextToken: $nextToken) {
            items {
              id
            }
            nextToken
        }
    }
`;

    const headers = { headers: { 'x-api-key': API_KEY } }
    let nextToken = null;
    let items = [];

    do {
        try {
            const response = await axios.post(API_URL, JSON.stringify({ query, variables: { nextToken: nextToken } }), headers);
            items = items.concat(response.data.data[`list${names}`].items)
            nextToken = response.data.data[`list${names}`].nextToken
        } catch (error) {
            console.log('error', error)
        }
    } while (nextToken)

    return items;
}

const updateEntity = async (name, item) => {
    const query = `
    mutation update${name}($input: Update${name}Input!) {
        update${name}(input: $input) { id }
    }
`;

    const variables = { input: item }
    const headers = { headers: { 'x-api-key': API_KEY } }

    try {
        await axios.post(API_URL, JSON.stringify({ query, variables }), headers)
    } catch (error) {
        console.log('error', error)
    }
}

exports.handler = async (event) => {
    console.log(`EVENT: ${JSON.stringify(event)}`);

    // await indexEntity('Product', 'Products')
    // await indexEntity('Buyer', 'Buyers')
    // await indexEntity('Order', 'Orders')
    // await indexEntity('Seller', 'Sellers')

    // await indexEntity('User', 'Users')
    await indexEntity('ProductCategory', 'ProductCategories')
    // await indexEntity('ProductFeedback', 'ProductFeedbacks')
    await indexEntity('ProductSubCategory', 'ProductSubCategories')

    return {
        statusCode: 200,
        //  Uncomment below to enable CORS requests
        //  headers: {
        //      "Access-Control-Allow-Origin": "*",
        //      "Access-Control-Allow-Headers": "*"
        //  },
        body: JSON.stringify('Hello from Lambda!'),
    };
};
