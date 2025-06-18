/* eslint-disable no-useless-escape */
import * as yup from 'yup';

const openRfqFormValidation = yup.object().shape({
  product: yup.string().required('Product is required'),
  category: yup.string().required('Category is required'),
  subCategory: yup.string().required('Sub category is required'),
  productQuotePrice: yup
    .number()
    .min(0.1, 'Product quote price can not be zero')
    .max(9999999, 'Product quote price cannot exceed 7 digits')
    .required('Product quote price is required')
    .typeError('Product quote price must be a number'),
  estimatedPreparationTime: yup
    .number()
    .required('Estimation preparation time is required'),
  hsnCode: yup
    .number()
    // .required('HSN Code is required')
    .typeError('HS code must be a number'),
  estimatedInvoiceAmount: yup
    .number()
    .min(0.1, 'Estimation amount can not be zero')
    .max(9999999, 'Overall Estimated Invoice amount cannot exceed 7 digits')
    .required('Estimation amount is required')
    .typeError('Estimation amount must be a number'),
  addressLine1: yup.string().required('AddressLine 1  is required'),
  addressLine2: yup.string(),
  country: yup.string().required('Country is required'),
  city: yup.string().required('City is required'),
  state: yup.string().required('State is required'),
  zipCode: yup
    .string()
    .required('Zip Code is required'),
  additionalNotes: yup
    .string()
    .required('Additional Notes are required')
    .max(2000, 'Must not exceed 2000 characters')
    .matches(
      /^[^\s\W\d]/,
      'Additional Notes must not start with a space, special character, or number'
    ),
  furtherNegotiationPossible: yup
    .string()
    .required('Further negotiation is required'),
});

export default openRfqFormValidation;
