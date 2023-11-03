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

const API_URL = process.env.API_BACKEND_GRAPHQLAPIENDPOINTOUTPUT;
const API_KEY = process.env.API_BACKEND_GRAPHQLAPIKEYOUTPUT;

const getBuyer = async (id) => {
  const query = `query GetBuyer($id:ID!){
    getBuyer(id:$id){
        id
        name
        email
        phone
    }
  }`;

  const variables = { id: id };
  const headers = { headers: { 'x-api-key': API_KEY } };

  try {
    const response = await Axios.post(API_URL, JSON.stringify({ query, variables }), headers);
    return response.data.data.getBuyer;
  } catch (error) {
    console.log('getBuyerById error', error);
  }
}

const getOrder = async (id) => {
  const query = `query GetOrder($id:ID!){
    getOrder(id:$id){
        id
        deliveryAddress
        code
        orderDate
        total
    }
  }`;

  const variables = { id: id };
  const headers = { headers: { 'x-api-key': API_KEY } };

  try {
    const response = await Axios.post(API_URL, JSON.stringify({ query, variables }), headers);
    console.log('ff', response.data)
    return response.data.data.getOrder;
  } catch (error) {
    console.log('getOrderById error', error);
  }
}

exports.handler = async (event) => {
  console.log(`EVENT: ${JSON.stringify(event)}`);
  for (const record of event.Records) {
    console.log(record.eventID);
    console.log(record.eventName);
    console.log('DynamoDB Record: %j', record.dynamodb);
    try {

      if (record.eventName == 'MODIFY' &&
        record.dynamodb.NewImage.paymentStatus.S !== record.dynamodb.OldImage.paymentStatus.S &&
        record.dynamodb.NewImage.orderStatus.S !== record.dynamodb.OldImage.orderStatus.S) {

        const buyerId = record.dynamodb.NewImage.buyerId.S;
        const buyer = await getBuyer(buyerId);
        const orderId = record.dynamodb.NewImage.id.S;
        const order = await getOrder(orderId);

        let paymentStatus = record.dynamodb.NewImage.paymentStatus.S;
        let orderStatus = record.dynamodb.NewImage.orderStatus.S;

        console.log('by', buyer, orderId)

        const params = {
          Destination: {
            ToAddresses: [buyer.email],
          },
          Source: 'noreply@worldtradex.com',
        };

        console.log(JSON.parse(order.deliveryAddress));
        const address = Object.values(JSON.parse(order.deliveryAddress)).join(', ');

        if (orderStatus === 'READY_FOR_PICKUP') {

          params.Template = "Order_Ready_For_Pickup";

          params.TemplateData = JSON.stringify({
            "customerName": buyer.name,
            "trackingLink": `${process.env.CUSTOMER_PORTAL_URI}/orders/${record.dynamodb.NewImage.id.S}`
          });
        } else if (orderStatus === 'DELIVERED') {

          params.Template = "Order_Delivered"

          params.TemplateData = JSON.stringify({
            "customerName": buyer.name,
            "trackingLink": `${process.env.CUSTOMER_PORTAL_URI}/orders/${record.dynamodb.NewImage.id.S}`
          });
        }
        else if (paymentStatus === 'SUCCEEDED') {
          params.Template = "Order_Payment_Success";
          const localDateTimeString = new Date(order.orderDate).toLocaleString();

          params.TemplateData = JSON.stringify({
            "customerName": buyer.name,
            "orderNumber": order.code,
            "orderDate": localDateTimeString,
            "orderAmount": `${order.total}$`,
            "URI": `${process.env.CUSTOMER_PORTAL_URI}/orders/${record.dynamodb.NewImage.id.S}`,
            "shippingAddress": address
          });
        }
        else if (paymentStatus === 'FAILED') {

          params.Template = "Order_Payment_Failed";
          const localDateTimeString = new Date(order.orderDate).toLocaleString();

          params.TemplateData = JSON.stringify({
            "customerName": buyer.name,
            "orderNumber": order.code,
            "orderDate": localDateTimeString,
            "orderAmount": `${order.total}$`
          });
        }else if (paymentStatus === 'REFUND_PROCESSING') {

          params.Template = "Order_Refund_Processing";
          const localDateTimeString = new Date(order.orderDate).toLocaleString();

          params.TemplateData = JSON.stringify({
            "customerName": buyer.name,
            "refundTrackingLink": `${process.env.CUSTOMER_PORTAL_URI}/orders/${record.dynamodb.NewImage.id.S}`,
            "transactionDate": localDateTimeString,
            "refundAmount": `${order.total}$`
          });
        }else if (paymentStatus === 'REFUNDED') {

          params.Template = "Order_Amount_Refund";
          const localDateTimeString = new Date(order.orderDate).toLocaleString();

          params.TemplateData = JSON.stringify({
            "customerName": buyer.name,
            "refundTrackingLink": `${process.env.CUSTOMER_PORTAL_URI}/orders/${record.dynamodb.NewImage.id.S}`,
            "transactionDate": localDateTimeString,
            "refundAmount": `${order.total}$`,
            "orderNumber": `${order.code}`
          });
        }

        const result = await sesClient.send(new SendTemplatedEmailCommand(params));
        console.log(`Email sent : ${JSON.stringify(result)}`);
      }
    } catch (error) {
      console.log('Error Missing some parameters', error)
    }
  }
  return Promise.resolve('Successfully processed DynamoDB record');
};
