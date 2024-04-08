/* eslint-disable no-useless-escape */
import * as yup from 'yup';

const changeRequestValidation = yup.object({
  product: yup
    .string()
    .max(256, 'Must be of maximum 10 letters')
    .trim()
    .required('Enter the product'),
  product_name: yup
    .string()
    .max(256, 'Must be of maximum 10 letters')
    .trim()
    .required('Product Name is required'),
  hsn_code: yup
    .string()
    .max(256, 'Must be of maximum 10 letters')
    .trim()
    .required('Enter the hsn code'),
  quantity: yup.string().trim().required('Quantity  is required'),
  quantity_type: yup.string().trim().required('Quantity Type  is required'),
  payment_terms: yup.string().trim().required('Payment Terms is required'),
  advancePayment: yup.string().trim().required('Advance Payment  is required'),
  pickup_date: yup.string().trim().required('Pickup Date is required'),
  delivery_date: yup.string().trim().required('Pickup Date is required'),
  start_date: yup.string().trim().required('Start Date is required'),
  unit_price: yup.string().trim().required('Unit Price is required'),
  packaging_processing_charges: yup
    .string()
    .trim()
    .required('Packaging  and Processing Charges is required'),
  distribution_charges: yup
    .string()
    .trim()
    .required('Distribution Charges is required'),
  pickup_address: yup.string().trim().required('Pickup Address is required'),
  delivery_address: yup
    .string()
    .trim()
    .required('Delivery Address is required'),
});

export default changeRequestValidation;
