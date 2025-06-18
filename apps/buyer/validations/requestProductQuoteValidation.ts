import * as yup from 'yup';

const requestProductQuoteValidationSchema = yup.object({
  details: yup.string().max(250, 'Must be of maximum 250 letters'),
  pickupDays: yup.string(),
  date: yup.string().required("RFQ Expiry Date is required")
});

export default requestProductQuoteValidationSchema;
