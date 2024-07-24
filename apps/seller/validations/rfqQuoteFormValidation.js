/* eslint-disable no-useless-escape */
import * as yup from 'yup';

const rfqQuoteFormValidation = yup.object().shape({
    productQuotePrice:yup.number()
    .min(0, 'Product quote price must be a non-negative number')
    .required('Product quote price is required'),
    estimatedInvoiceAmount:yup.number()
    .min(0, 'Estimation Amount must be a non-negative number')
    .required('Estimation Amount is required'),
    estimatedPreparationTime:yup.number()
    .required('Estimation Preparation Time is required'),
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
    .required('State is required'),
    zipCode:yup.number()
    .required('Zip Code is required'),
    additionalNotes:yup
    .string()
    .required("Additonal Notes are required")
    .max(256, 'Must be of maximum 256 letters'),
    furtherNegotiationPossible:yup
    .string()
    .required("Further negotiation possible or not is required")
});

export default rfqQuoteFormValidation;
