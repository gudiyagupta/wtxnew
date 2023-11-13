const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const axios = require('axios');

const API_URL = process.env.API_BACKEND_GRAPHQLAPIENDPOINTOUTPUT;
const API_KEY = process.env.API_BACKEND_GRAPHQLAPIKEYOUTPUT;

const getCartById = async (id) => {
    const query = `
        query MyQuery($id: ID!) {
            getCart(id: $id) { 
                id
                items
                subTotal
                deliveryTotal
                taxTotal
                total
                buyer {
                    id
                    name
                }
            }
        }
    `;

    const variables = { id: id }
    const headers = { headers: { 'x-api-key': API_KEY } }

    try {
        const response = await axios.post(API_URL, JSON.stringify({ query, variables }), headers)
        let cart = response.data.data.getCart;
        cart.items = JSON.parse(cart.items)
        return cart
    } catch (error) {
        console.log('error', error)
    }
}

const createOrder = async (data) => {
    const query = `
    mutation CreateOrder ($input: CreateOrderInput!) {
      createOrder(input: $input) {
        id
      }
    }`;

    const variables = { input: data }
    const headers = { headers: { 'x-api-key': API_KEY } }

    try {
        const response = await axios.post(API_URL, JSON.stringify({ query, variables }), headers)
        console.log('createOrder', response.data)
    } catch (error) {
        console.log('error', error)
    }
}

const createPayment = async (data) => {
    const query = `
    mutation CreatePayment ($input: CreatePaymentInput!) {
      createPayment(input: $input) {
        id
      }
    }`;

    const variables = { input: data }
    const headers = { headers: { 'x-api-key': API_KEY } }

    try {
        const response = await axios.post(API_URL, JSON.stringify({ query, variables }), headers)
        console.log('createPayment', response.data)
    } catch (error) {
        console.log('error', error)
    }
}

exports.handler = async (event) => {
    console.log(`EVENT: ${JSON.stringify(event)}`);

    const cart = await getCartById(event.arguments.id);
    console.log('cart', cart);

    let total = 0
    for (const item of cart.items) {
        total += (item.price * item.quantity)
    }
    console.log('total', total);

    //#region Create / Update Stripe Customer
    const stripeCustomers = await stripe.customers.search({ query: `metadata['userId']:'${cart.buyer.id}'` });
    let stripeCustomerId = '';

    if (stripeCustomers.data.length > 0) {
        const stripeCustomer = stripeCustomers.data[0]
        await stripe.customers.update(stripeCustomer.id, {
            name: cart.buyer.name,
            email: cart.buyer.email,
            metadata: { userId: cart.buyer.id }
        });
        stripeCustomerId = stripeCustomer.id;
        console.log('update stripe customer', stripeCustomer.id)
    } else {
        const stripeCustomer = await stripe.customers.create({
            name: cart.buyer.name,
            email: cart.buyer.email,
            metadata: { userId: cart.buyer.id }
        });
        stripeCustomerId = stripeCustomer.id;
        console.log('create stripe customer', stripeCustomer.id)
    }
    //#endregion

    const ephemeralKey = await stripe.ephemeralKeys.create(
        { customer: stripeCustomerId },
        { apiVersion: '2020-08-27' }
    );

    // Payment Intent
    const paymentIntent = await stripe.paymentIntents.create({
        amount: parseInt(total * 100),
        currency: 'usd',
        automatic_payment_methods: {
            enabled: true,
        },
    });

    console.log('paymentIntent', paymentIntent);
    
    let data={
        buyerId:event.arguments.id,
        userId:event.arguments.userId,
        amount:paymentIntent.amount,
        currency:paymentIntent.currency,
        status:"INITIATED",
        paymentIntentId:paymentIntent.id,
        paymentIntent: JSON.stringify(paymentIntent)
    }

    let payment =await createPayment(data)
    return {
        statusCode: 200, body: {
            customerId: stripeCustomerId,
            ephemeralKey: ephemeralKey.secret,
            clientSecret: paymentIntent.client_secret,
            publishableKey: process.env.STRIPE_PUBLISHABLE_KEY
        }
    };
};
