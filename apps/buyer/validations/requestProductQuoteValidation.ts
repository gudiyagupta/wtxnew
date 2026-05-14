import * as yup from 'yup';

const requestProductQuoteValidationSchema = yup.object({
  details: yup
    .string()
    .required('Requirement Details is required')
    .max(250, 'Must be of maximum 250 letters'),
  expectedDeliveryDate: yup
    .date()
    .required('Expected Delivery Date is required')
    .nullable()
    .typeError('Expected Delivery Date is required'),
  date: yup.date().required('RFQ Expiry Date is required').nullable(),
});

export default requestProductQuoteValidationSchema;
