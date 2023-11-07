const axios = require('axios');
const moment = require('moment');

const API_URL = process.env.API_BACKEND_GRAPHQLAPIENDPOINTOUTPUT;
const API_KEY = process.env.API_BACKEND_GRAPHQLAPIKEYOUTPUT;

// update order
const updateOrder = async (data) => {
    const query = `mutation UpdateOrder($input: UpdateOrderInput!) {
      updateOrder(input: $input) {
        id
      }
    }`;

    const variables = {
        input: {
            id: data.orderId, payments: JSON.stringify(data.payments),
            paymentStatus: data.paymentStatus,
            orderStatus: data.orderStatus, changeLog: JSON.stringify(data.changeLog)
        }
    }
    const headers = { headers: { 'x-api-key': API_KEY } }

    try {
        const response = await axios.post(API_URL, JSON.stringify({ query, variables }), headers)
        console.log('response', response.data)
    } catch (error) {
        console.log('error', error)
    }
}

const getOrdersDataByPaymentIntentId = async (paymentIntentId) => {
    try {
        const query = `query searchOrders($paymentIntentId: String) {
        searchOrders(filter: { paymentIntentId: { eq: $paymentIntentId } }) {
          items {
            id
            sellerId
            paymentIntentId
            rating
            changeLog
            orderStatus
          }
        }
      }`;

        const variables = { paymentIntentId: paymentIntentId };
        const headers = { headers: { 'x-api-key': API_KEY } };

        const response = await axios.post(
            API_URL,
            JSON.stringify({ query, variables }),
            headers
        );
        console.log(response.data)
        if (response.data.data) {
            const { items } = response.data.data.searchOrders;
            return items
        }
    } catch (error) {
        console.log('getAllOrders', error);
    }
}

module.exports = async (req, res) => {
    console.log('webhook body', req.body);
    try {
        const body = req.body;
        const paymentIntentId = body.data.object.id;
        const paymentIntent = body.data.object
        const unixTimestamp = moment.unix(body.created).utc().format('YYYY-MM-DD[T]HH:mm:ss.SSS[Z]');

        const status = {
            created: 'PENDING',
            succeeded: 'SUCCEEDED',
            payment_failed: 'FAILED',
            processing: 'PROCESSING'
        }
        const orders = await getOrdersDataByPaymentIntentId(paymentIntentId)
        const intentStatus = body.type.split('.')[1];

        paymentStatus = status[intentStatus];

        if (paymentStatus !== 'PENDING') {
            const orderData = {
                paymentStatus: paymentStatus,
                payments: JSON.stringify(paymentIntent)
            };

            let data = {
                timestamp: unixTimestamp,
                paymentStatus: paymentStatus,
                user_id: 'payment_ref'
            }

            for (order of orders) {
                orderData.orderId = order.id;
                orderData.orderStatus = order.orderStatus;
                data.message = `${paymentStatus === 'SUCCEEDED' ?
                    'Payment Received' : paymentStatus === 'FAILED'
                        ? 'Payment Failed' : 'Payment Processing'}`;

                let changeLog = order.changeLog ? JSON.parse(order.changeLog) : [];
                data.orderStatus = orderData.orderStatus
                changeLog.push(data)
                orderData.changeLog = changeLog

                await updateOrder(orderData)
            }
        }
        return res.status(200).send({ 'response': 'success' })
    } catch (error) {
        console.error('Error', error)
        return res.status(500).send({ 'error': error })
    }
}