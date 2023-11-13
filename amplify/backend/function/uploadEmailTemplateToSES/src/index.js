// Seller Rejection Template
const sellerRejectionTemplate = `<!DOCTYPE html>
<html>
<head>
  <title>Seller Profile Rejected</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      line-height: 1.6;
    }
    
    .container {
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    
    h1 {
      color: #e60000;
      font-size: 24px;
      margin-bottom: 20px;
    }
    
    p {
      margin-bottom: 10px;
    }
    
    .reason {
      font-weight: bold;
      color: #e60000;
    }
    
    .footer {
      margin-top: 20px;
      text-align: center;
    }
    
    .footer p {
      color: #888888;
      font-size: 18px;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>Seller Profile Rejected</h1>
    
    <p>Dear Seller,</p>
    
    <p>We regret to inform you that your seller profile has been rejected for the following reason:</p>
    
    <p class="reason">Reason for rejection: <span>{{rejectionReason}}</span></p>
    
    <p>Please review the feedback provided and make the necessary updates to your profile. Once you have made the changes, you can resubmit your profile for review.</p>
    
    <p>Thank you for your understanding and cooperation.</p>
    
    <div class="footer">
      <p>Best regards,</p>
      <p>WorldTradeX</p>
    </div>
  </div>
</body>
</html>`;

// End

// Seller Approval Template

const sellerApprovalTemplate = `<!DOCTYPE html>
<html>
<head>
  <title>Seller Profile Approved</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      line-height: 1.6;
    }
    
    .container {
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    
    h1 {
      color: #008000;
      font-size: 24px;
      margin-bottom: 20px;
    }
    
    p {
      margin-bottom: 10px;
    }
    
    .footer {
      margin-top: 30px;
      text-align: center;
    }
    
    .footer p {
      color: #888888;
      font-size: 14px;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>Seller Profile Approved</h1>
    
    <p>Dear Seller,</p>
    
    <p>We are pleased to inform you that your seller profile has been approved. You can now start selling your products/services on our platform.</p>
    
    <p>Thank you for joining us as a seller. We look forward to a successful business relationship.</p>
    
    <div class="footer">
      <p>Best regards,</p>
      <p>WorldTradeX</p>
    </div>
  </div>
</body>
</html>`;

//  End

// Buyer Approval Template
const buyerApprovalTemplate = `<!DOCTYPE html>
<html>
<head>
  <title>Buyer Profile Approved</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      line-height: 1.6;
    }
    
    .container {
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    
    h1 {
      color: #008000;
      font-size: 24px;
      margin-bottom: 20px;
    }
    
    p {
      margin-bottom: 10px;
    }
    
    .footer {
      margin-top: 30px;
      text-align: center;
    }
    
    .footer p {
      color: #888888;
      font-size: 14px;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>Buyer Profile Approved</h1>
    
    <p>Dear Buyer,</p>
    
    <p>We are pleased to inform you that your buyer profile has been approved. You can now start buying your products/services on our platform.</p>
    
    <p>Thank you for joining us as a Buyer. We look forward to a successful business relationship.</p>
    
    <div class="footer">
      <p>Best regards,</p>
      <p>WorldTradeX</p>
    </div>
  </div>
</body>
</html>`;

// End

// Buyer Rejection Template

const buyerRejectionTemplate = `<!DOCTYPE html>
<html>
<head>
  <title>Buyer Profile Rejected</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      line-height: 1.6;
    }
    
    .container {
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    
    h1 {
      color: #e60000;
      font-size: 24px;
      margin-bottom: 20px;
    }
    
    p {
      margin-bottom: 10px;
    }
    
    .reason {
      font-weight: bold;
      color: #e60000;
    }
    
    .footer {
      margin-top: 20px;
      text-align: center;
    }
    
    .footer p {
      color: #888888;
      font-size: 15px;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>Buyer Profile Rejected</h1>
    
    <p>Dear Buyer,</p>
    
    <p>We regret to inform you that your Buyer profile has been rejected for the following reason:</p>
    
    <p class="reason">Reason for rejection: <span>{{rejectionReason}}</span></p>
    
    <p>Please review the feedback provided and make the necessary updates to your profile. Once you have made the changes, you can resubmit your profile for review.</p>
    
    <p>Thank you for your understanding and cooperation.</p>
    
    <div class="footer">
      <p>Best regards,</p>
      <p>WorldTradeX</p>
    </div>
  </div>
</body>
</html>`;

// End

// BuyerUserInvite

const buyerUserInvite = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Welcome to WTX as a Valued Buyer!</title>
  <style>
    body {
      font-family: Arial, sans-serif;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    h1 {
      color: #333333;
    }
    p {
      margin-bottom: 10px;
    }
    .app-links {
      margin-top: 20px;
    }
    .app-links a {
      display: inline-block;
      margin-right: 10px;
      color: #ffffff;
      background-color: #007bff;
      padding: 10px 20px;
      text-decoration: none;
      border-radius: 5px;
    }
    .contact-info {
      margin-top: 20px;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>Welcome to WTX as a Valued Buyer!</h1>
    <p>Dear {{buyerUser}},</p>
    <p>Welcome to WTX! We're delighted to have you as a valued buyer. Our team is here to provide you with an exceptional buying experience and support your buyer activities.</p>
    <p>Access our user-friendly web application: <a href="https://buy.dev.worldtradex.com/">https://buy.dev.worldtradex.com/</a></p>
    <p>Your temporary password is <span class="bold-text">X@5d#9qM</span>.</p>
    <p>Reset your password? Reset it <a href="https://buy.dev.worldtradex.com/login">here</a>.</p>
    <div class="app-links">
      <p>Download our mobile app:</p>
      <p><a href="{{buyerAppStoreLink}}">App Store</a> | <a href="{{buyerPlayStoreLink}}">Google Play Store</a></p>
    </div>
    <p>Our platforms allow you to explore our catalog, place orders, track orders, and manage your account effortlessly.</p>
    <p>If you need any assistance, our dedicated customer support team is ready to help. Reach out to us at <a href="mailto:support@worldtradex.com">support@worldtradex.com</a> or call 8888888888.</p>
    <div class="contact-info">
      <p>We're excited to serve you as our valued buyer at WTX.</p>
      <p>Best regards,</p>
      <p>WTX</p>
    </div>
  </div>
</body>
</html>`;

// End

//SellerUser

const sellerUserInvite = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Welcome to WTX as a Valued Seller!</title>
  <style>
    body {
      font-family: Arial, sans-serif;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    h1 {
      color: #333333;
    }
    p {
      margin-bottom: 10px;
    }
    .app-links {
      margin-top: 20px;
    }
    .app-links a {
      display: inline-block;
      margin-right: 10px;
      color: #ffffff;
      background-color: #007bff;
      padding: 10px 20px;
      text-decoration: none;
      border-radius: 5px;
    }
    .contact-info {
      margin-top: 20px;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>Welcome to WTX as a Valued Seller!</h1>
    <p>Dear {{sellerUser}},</p>
    <p>Welcome to WTX! We're thrilled to have you as a valued seller. Our team is excited to support you in your selling activities and provide you with a seamless experience.</p>
    <p>Access our user-friendly web application:<a href="https://app.dev.worldtradex.com">https://app.dev.worldtradex.com</a></p></p>
    <p>Your temporary password is <span class="bold-text">X@5d#9qM</span>.</p>
    <p>Reset your password? Reset it <a href="https://app.dev.worldtradex.com/login">here</a>.</p>
    <div class="app-links">
    <p>Download our mobile app:</p>
    <p><a href="{{sellerAppStoreLink}}">App Store</a> | <a href="{{sellerPlayStoreLink}}">Google Play Store</a></p>
  </div>
    <p>Our platforms offer you the tools to manage your inventory, process orders efficiently, and communicate with your buyers effortlessly.</p>
    <p>If you have any questions or need assistance, please don't hesitate to contact our seller support team at <a href="mailto:support@worldtradex.com">support@worldtradex.com</a> or call XXXXXXXXXX. We're here to help you succeed.</p>
    <div class="contact-info">
      <p>Thank you for choosing WTX as your selling platform.</p>
      <p>Best regards,</p>
      <p>WTX</p>
    </div>
  </div>
</body>
</html>
`

//End

//AdminUser Invite Email

const adminUserInvite = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Welcome to WTX as an Admin!</title>
  <style>
    body {
      font-family: Arial, sans-serif;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    h1 {
      color: #333333;
    }
    p {
      margin-bottom: 10px;
    }
    .contact-info {
      margin-top: 20px;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>Welcome to WTX as a {{role}}!</h1>
    <p>Dear {{adminUser}},</p>
    <p>Welcome to WTX! We're delighted to have you as an admin user. As an admin, you have the power to manage and oversee the operations of our platform.</p>
    <p>Access our user-friendly web application: <a href="https://admin.dev.worldtradex.com/login">https://admin.dev.worldtradex.com/login</a></p>
    <p>Our platform provides you with advanced features to efficiently handle user management, content moderation, and system configuration. Your expertise and contributions will help shape the success of our community.</p>
    <p>If you have any questions or need assistance, please don't hesitate to contact our support team at <a href="mailto:support@worldtradex.com">support@worldtradex.com</a> or call XXXXXXXXXX. We're here to support you in every way possible.</p>
    <div class="contact-info">
      <p>Thank you for joining WTX as an admin. We look forward to working together!</p>
      <p>Best regards,</p>
      <p>WTX</p>
    </div>
  </div>
</body>
</html>
`
//End

// Order Payment success
const orderPaymentSuccess = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Order Payment Successful - Tracking Information Enclosed</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      line-height: 1.5;
    }
    
    .container {
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
      background-color: #f7f7f7;
    }
    
    h1 {
      color: #333333;
      font-size: 24px;
      margin-bottom: 20px;
    }
    
    p {
      color: #666666;
      font-size: 16px;
    }
    
    a {
      color: #007bff;
      text-decoration: none;
    }
    
    .tracking-link {
      font-weight: bold;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>Order Payment Successful - Tracking Information Enclosed</h1>
    <p>Dear {{customerName}},</p>
    
    <p>We are delighted to inform you that your recent order payment has been successfully processed. Your order is now being processed and prepared for shipment.</p>
    
    <h2>Order Details:</h2>
    <ul>
      <li>Order Number: {{orderNumber}}</li>
      <li>Order Date: {{orderDate}}</li>
      <li>Total Amount Paid: {{orderAmount}}</li>
    </ul>
    
    <p>To track the progress of your order, please use the following tracking link: <a class="tracking-link" href="{{URI}}">Tracking Link</a>. This link will provide you with real-time updates on the whereabouts of your package.</p>
    
    <h2>Shipping Information:</h2>
    <ul>
      <li>Shipping Address: {{shippingAddress}}</li>
    </ul>
    
    <p>If you have any questions or concerns, feel free to reach out to our customer support team at support@worldTradex.com. We're here to assist you.</p>
    
    <p>Thank you for choosing worldTradex. We appreciate your business and look forward to delivering your order to you soon.</p>
    
    <p>Best regards,<br>
     worldTradex<br>
  </div>
</body>
</html>`

//End

// Order Payment success
const orderPaymentFailed = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Order Payment Failed</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      line-height: 1.5;
    }
    
    .container {
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
      background-color: #f7f7f7;
    }
    
    h1 {
      color: #333333;
      font-size: 24px;
      margin-bottom: 20px;
      text-align: center; /* Center the header */
    }
    
    p {
      color: #666666;
      font-size: 16px;
    }
    
    a {
      color: #007bff;
      text-decoration: none;
    }
    
    .tracking-link {
      font-weight: bold;
    }
    
    .order-details {
      text-align: center;
      margin: 20px 0;
    }
    
    .order-details li {
      list-style: none;
      margin: 10px 0;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>Order Payment Failed</h1>
    <p>Dear {{customerName}},</p>
    
    <p>We regret to inform you that there was an issue processing your recent order payment. As a result, your order could not be successfully placed at this time.</p>
    
    <div class="order-details">
      <h2>Order Details:</h2>
      <ul>
        <li>Order Number: {{orderNumber}}</li>
        <li>Order Date: {{orderDate}}</li>
        <li>Total Amount: {{orderAmount}}</li>
      </ul>
    </div>
    
    <p>If you believe this is an error or if you have any questions, please don't hesitate to contact our customer support team at support@worldTradex.com. We're here to assist you.</p>
    
    <p>We apologize for any inconvenience this may have caused and appreciate your understanding.</p>
    
    <p>Best regards,<br>
     worldTradex<br>
    </p>
  </div>
</body>
</html>`

//End
const orderRefundProcessing=`<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Refund Processing</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      line-height: 1.5;
    }
    
    .container {
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
      background-color: #f7f7f7;
    }
    
    h1 {
      color: #333333;
      font-size: 24px;
      margin-bottom: 20px;
      text-align: center; /* Center the header */
    }
    
    p {
      color: #666666;
      font-size: 16px;
    }
    
    a {
      color: #007bff;
      text-decoration: none;
    }
    
    .tracking-link {
      font-weight: bold;
    }
    
    .refund-details {
      text-align: center;
      margin: 20px 0;
    }
    
    .refund-details li {
      list-style: none;
      margin: 10px 0;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>Refund Processing</h1>
    <p>Dear {{customerName}},</p>
    
    <p>We would like to inform you that your refund is currently being processed. We apologize for any inconvenience you may have experienced and appreciate your patience.</p>
    
    <div class="refund-details">
      <h2>Refund Details:</h2>
      <ul>
        <li>Refund Amount: {{refundAmount}}</li>
        <li>Transaction Date: {{transactionDate}}</li>
      </ul>
    </div>
    
    <p>To track the progress of your refund, please use the following tracking link: <a class="tracking-link" href="{{refundTrackingLink}}">Refund Tracking Link</a>. This link will provide you with real-time updates on the status of your refund.</p>
    
    <p>You will receive an email confirmation once the refund has been successfully processed. If you have any questions or concerns, please contact our customer support team at support@worldTradex.com.</p>
    
    <p>We value your business and thank you for choosing worldTradex.</p>
    
    <p>Best regards,<br>
     worldTradex<br>
    </p>
  </div>
</body>
</html>
` 
const orderAmountRefund=`<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Order Amount Refunded</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      line-height: 1.5;
    }
    
    .container {
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
      background-color: #f7f7f7;
    }
    
    h1 {
      color: #333333;
      font-size: 24px;
      margin-bottom: 20px;
      text-align: center; /* Center the header */
    }
    
    p {
      color: #666666;
      font-size: 16px;
    }
    
    a {
      color: #007bff;
      text-decoration: none;
    }
    
    .tracking-link {
      font-weight: bold;
    }
    
    .refund-details {
      text-align: center;
      margin: 20px 0;
    }
    
    .refund-details li {
      list-style: none;
      margin: 10px 0;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>Order Amount Refunded</h1>
    <p>Dear {{customerName}},</p>
    
    <p>We are writing to inform you that the order amount for your recent purchase has been successfully refunded. We apologize for any inconvenience you may have experienced and appreciate your understanding.</p>
    
    <div class="refund-details">
      <h2>Refund Details:</h2>
      <ul>
        <li>Refund Amount: {{refundAmount}}</li>
        <li>Transaction Date: {{transactionDate}}</li>
        <li>Order Number: {{orderNumber}}</li>
      </ul>
    </div>
    
    <p>To track the progress of your refund, please use the following tracking link: <a class="tracking-link" href="{{refundTrackingLink}}">Refund Tracking Link</a>. This link will provide you with real-time updates on the status of your refund.</p>
    
    <p>If you have any questions or concerns regarding the refund, please don't hesitate to contact our customer support team at support@worldTradex.com.</p>
    
    <p>We value your business and thank you for choosing worldTradex.</p>
    
    <p>Best regards,<br>
     worldTradex<br>
    </p>
  </div>
</body>
</html>`;

const orderReadyForPickup=`<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Ready for Pickup</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      line-height: 1.5;
    }
    
    .container {
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
      background-color: #f7f7f7;
    }
    
    h1 {
      color: #333333;
      font-size: 24px;
      margin-bottom: 20px;
      text-align: center; /* Center the header */
    }
    
    p {
      color: #666666;
      font-size: 16px;
    }
    
    a {
      color: #007bff;
      text-decoration: none;
    }
    
    .tracking-link {
      font-weight: bold;
    }
    
    .center-text {
      text-align: center;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>Your Order is Ready for Pickup</h1>
    <p>Dear {{customerName}},</p>
    
    <p>We are pleased to inform you that your order is now ready for pickup.</p>
    
    <p>To track the progress of your order, please use the following tracking link: <a class="tracking-link" href="{{trackingLink}}">Tracking Link</a>. This link will provide you with real-time updates on the status of your order.</p>
    
    <p>If you have any questions or need assistance, please contact our store team at support@worldTradex.com. We look forward to serving you!</p>
    
    <p class="center-text">Thank you for choosing worldTradex for your shopping needs.</p>
    
    <p class="center-text">Best regards,<br>
     worldTradex<br>
    </p>
  </div>
</body>
</html>`;

const orderDelivered=`<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Order Delivered</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      line-height: 1.5;
    }
    
    .container {
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
      background-color: #f7f7f7;
    }
    
    h1 {
      color: #333333;
      font-size: 24px;
      margin-bottom: 20px;
      text-align: center; /* Center the header */
    }
    
    p {
      color: #666666;
      font-size: 16px;
    }
    
    a {
      color: #007bff;
      text-decoration: none;
    }
    
    .tracking-link {
      font-weight: bold;
    }
    
    .center-text {
      text-align: center;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>Order Delivered</h1>
    <p>Dear {{customerName}},</p>
    
    <p>We are thrilled to inform you that your order has been successfully delivered to your specified address. We hope you enjoy your new items!</p>
    
    <p>To track the progress of your order, please use the following tracking link: <a class="tracking-link" href="{{trackingLink}}">Tracking Link</a>. This link will provide you with real-time updates on the status of your order.</p>
    
    <p>If you have any questions or need assistance, please don't hesitate to contact our customer support team at support@worldTradex.com.</p>
    
    <p class="center-text">Thank you for choosing worldTradex for your shopping needs.</p>
    
    <p class="center-text">Best regards,<br>
     worldTradex<br>
    </p>
  </div>
</body>
</html>
`;

const { SESClient, CreateTemplateCommand, DeleteTemplateCommand } = require('@aws-sdk/client-ses');

const sesClient = new SESClient({ region: 'ap-south-1' });

const createCreateTemplateCommand = () => {
  return new CreateTemplateCommand({
    Template: {
      TemplateName: "Order_Delivered",
      HtmlPart: orderDelivered,
      SubjectPart: `Order Delivered`,
    },
  });
};

const run = async () => {
  const createTemplateCommand = createCreateTemplateCommand();

  try {
    return await sesClient.send(createTemplateCommand);
  } catch (err) {
    console.log("Failed to create template.", err);
    return err;
  }
};

exports.handler = async (event) => {
  console.log(`EVENT: ${JSON.stringify(event)}`);

  // const command = new DeleteTemplateCommand({
  //   TemplateName: "Order_Amount_Refund",
  // });

  // const response = await sesClient.send(command);
  // console.log(`Template deleted successfully: ${response}`);

  await run();
  return Promise.resolve('Successfully processed DynamoDB record');
}