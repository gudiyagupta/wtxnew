import * as yup from 'yup';

const requestProductQuoteValidationSchema = yup.object({
  details: yup
    .string()
    .required('Requirement Details is required')
    .max(250, 'Must be of maximum 250 letters'),
  pickupDays: yup
    .mixed()
    .required('Expected Delivery Date is required')
    .test('not-empty', 'Expected Delivery Date is required', (value) => value !== '' && value !== null && value !== undefined),
  integrity_tracker: yup
    .string()
    .required('Integrity Tracker selection is required')
    .oneOf(['Yes', 'No'], 'Please select Yes or No for Integrity Tracker'),
  date: yup.date().required('RFQ Expiry Date is required').nullable(),
});

export default requestProductQuoteValidationSchema;
