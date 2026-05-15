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
  integrity_tracker: yup
    .string()
    .required('Integrity Tracker selection is required')
    .oneOf(['Yes', 'No'], 'Please select Yes or No for Integrity Tracker'),
  date: yup.date().required('RFQ Expiry Date is required').nullable(),
});

export default requestProductQuoteValidationSchema;
