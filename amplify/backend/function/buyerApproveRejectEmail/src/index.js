/* Amplify Params - DO NOT EDIT
  API_BACKEND_GRAPHQLAPIENDPOINTOUTPUT
  API_BACKEND_GRAPHQLAPIIDOUTPUT
  API_BACKEND_GRAPHQLAPIKEYOUTPUT
  ENV
  REGION
Amplify Params - DO NOT EDIT */

const { SESClient, SendTemplatedEmailCommand } = require("@aws-sdk/client-ses");
const sesClient = new SESClient({
  region: process.env.REGION
});

exports.handler = async (event) => {
  try {
    console.log(`EVENT: ${JSON.stringify(event)}`);
    for (const record of event.Records) {
      console.log(record.eventID);
      console.log(record.eventName);
      console.log('DynamoDB Record: %j', record.dynamodb);

      const { OldImage, NewImage } = record.dynamodb;
      const email = NewImage.email.S;
      const isApproved = OldImage.verified ? false : true;

      const params = {
        Destination: {
          ToAddresses: [email],
        },
        Source: 'noreply@worldtradex.com',
      };
      if (record.eventName === 'MODIFY' && isApproved) {
        if (NewImage.verified.BOOL) {
          params.Template = "Buyer_Approval_Template";
          params.TemplateData = JSON.stringify({});
        } else {
          const rejectionReason = '{Reason}'; // Replace with actual reason
          params.Template = "Buyer_Rejection_Template",
            params.TemplateData = JSON.stringify({
              "rejectionReason": rejectionReason
            })
        }
        // Send the email using Amazon SES
        const result = await sesClient.send(new SendTemplatedEmailCommand(params));
        console.log(`Email sent to ${email}: ${JSON.stringify(result)}`);
      }
    }
    return 'Successfully processed DynamoDB record';
  } catch (error) {
    console.log('Missing parameters', error);
    return 'Error processing DynamoDB record';
  }
};