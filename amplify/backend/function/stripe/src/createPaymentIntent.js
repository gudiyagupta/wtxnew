const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const axios = require('axios');

const API_URL = process.env.API_BACKEND_GRAPHQLAPIENDPOINTOUTPUT;
const API_KEY = process.env.API_BACKEND_GRAPHQLAPIKEYOUTPUT;

const getUserById = async (id) => {
    const query = `
        query MyQuery($id: ID!) {
            getUser(id: $id) { 
                id 
                name
                email
            }
        }
    `;

    const variables = { id: id }
    const headers = { headers: { 'x-api-key': API_KEY } }

    try {
        const response = await axios.post(API_URL, JSON.stringify({ query, variables }), headers)
        console.log('response', response.data)
        return response.data.data.getUser
    } catch (error) {
        console.log('error', error)
    }
}

const getOrderById = async (id) => {
    const query = `
        query MyQuery($id: ID!) {
            getOrder(id: $id) { 
                id 
                code
                total
            }
        }
    `;

    const variables = { id: id }
    const headers = { headers: { 'x-api-key': API_KEY } }

    try {
        const response = await axios.post(API_URL, JSON.stringify({ query, variables }), headers)
        console.log('response', response.data)
        return response.data.data.getOrder
    } catch (error) {
        console.log('error', error)
    }
}

// update order
const updateOrder = async (data) => {
    const query = `
    mutation UpdateOrder(
      $input: UpdateOrderInput!
    ) {
      updateOrder(input: $input) {
        id
      }
    }`;
    const variables = { input: { id: data.orderId, payments: JSON.stringify(data.payments), paymentIntentId: data.paymentIntentId } }
    const headers = { headers: { 'x-api-key': API_KEY } }

    try {
        const response = await axios.post(API_URL, JSON.stringify({ query, variables }), headers)
        console.log('response', response.data)
    } catch (error) {
        console.log('error', error)
    }
}

module.exports = async (req, res) => {
    console.log('stripe-invoice body', req.body);
    try {
        let { userId, orders } = req.body;
        let data = {};

        if (!userId) return res.status(400).send({ 'error': 'userId is required' })
        if (orders.length === 0) return res.status(400).send({ 'error': 'orders are required' })

        const user = await getUserById(userId)
        let finalTotal = 0
        for (orderId of orders) {
            let order = await getOrderById(orderId)
            finalTotal = finalTotal + order.total
        }

        finalTotal = parseFloat(finalTotal.toFixed(2));

        if (user) {
            const stripeCustomers = await stripe.customers.search({ query: `metadata['userId']:'${user.id}'` });
            let stripeCustomerId = '';
            if (stripeCustomers.data.length > 0) {
                const stripeCustomer = stripeCustomers.data[0]
                await stripe.customers.update(stripeCustomer.id, {
                    name: user.name,
                    email: user.email,
                    metadata: { userId: user.id }
                });
                stripeCustomerId = stripeCustomer.id;
                console.log('update stripe customer', stripeCustomer.id)
            } else {
                const stripeCustomer = await stripe.customers.create({
                    name: user.name,
                    email: user.email || '',
                    metadata: { userId: user.id }
                });
                stripeCustomerId = stripeCustomer.id;
                console.log('create stripe customer', stripeCustomer.id)
            }

            const ephemeralKey = await stripe.ephemeralKeys.create(
                { customer: stripeCustomerId },
                { apiVersion: '2020-08-27' }
            );

            // Payment Intent
            const amount = finalTotal;
            const paymentIntent = await stripe.paymentIntents.create({
                amount: amount * 100,
                currency: 'usd',
                automatic_payment_methods: {
                    enabled: true,
                },
            });

            for (orderId of orders) {
                data = {
                    orderId: orderId,
                    payments: JSON.stringify(paymentIntent),
                    paymentIntentId: paymentIntent.id
                }
                await updateOrder(data);
            }

            res.send({
                customerId: stripeCustomerId,
                ephemeralKey: ephemeralKey.secret,
                clientSecret: paymentIntent.client_secret,
                publishableKey: process.env.STRIPE_PUBLISHABLE_KEY
            })
        } else {
            console.error('user not found', userId)
            return res.status(400).send({ 'error': 'User not found' })
        }
    } catch (error) {
        console.error('Error', error)
        return res.status(500).send({ 'error': error })
    }
}