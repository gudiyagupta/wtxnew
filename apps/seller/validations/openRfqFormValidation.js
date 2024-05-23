/* eslint-disable no-useless-escape */
import * as yup from 'yup';

const validNumber = yup
  .number()
  .typeError('Must be a valid number')
  .test('is-decimal', 'Invalid number, please enter a valid number', (value) => value === undefined || value === null || (!isNaN(value) && !/e/i.test(value)));

const openRfqFormValidation = yup.object().shape({
    productQuotePrice:validNumber
    .required('Product quote price is required')
    .typeError('Product quote price must be a number'),
    estimatedPreparationTime:yup.number()
    .required('Estimation Preparation Time is required'),
    hsnCode:yup.number()
    .required('Hsn Code is required')
    .typeError('HSN code must be a number'),
    estimatedInvoiceAmount:yup.number()
    .required('Estimation Amount is required')
    .typeError('Estimation Amount be a number'),
    addressLine1: yup 
    .string()
    .required('AddressLine 1  is required'),
    addressLine2: yup 
    .string()
    .required('AddressLine 2 is required'),
    country: yup 
    .string()
    .required('Country is required'),
    city: yup 
    .string()
    .required('City is required'),
    state: yup 
    .string()
    .required('Hsn Code is required'),
    zipCode:yup.number()
    .required('Hsn Code is required')
    .typeError('HSN code must be a number'),
    additionalNotes:yup
    .string()
    .required("Additonal Notes are required")
    .max(256, 'Must be of maximum 256 letters'),
    furtherNegotiationPossible:yup
    .string()
    .required("Further negotiation possible or not is required")
});

export default openRfqFormValidation;
