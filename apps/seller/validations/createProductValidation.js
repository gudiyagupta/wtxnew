/* eslint-disable no-useless-escape */
import * as yup from 'yup';

const createProductValidation = yup.object({
    productName: yup
    .string()
    .max(50, 'Must be of maximum 50 letters')
    .matches(/^(?=.*[a-zA-Z])[a-zA-Z0-9 ]*$/, 'Product name can only contain alphanumeric characters')
    .trim()
    .required('Product Name is required'),
    category: yup
    .string(),
    // .required('Category is required'),
    subCategory: yup
    .string(),
    // .required('Sub Category is required'),
    farmName: yup
    .string()
    .required('Farm Name is required'),
    description: yup
    .string()
    .max(256, 'Must be of maximum 256 letters')
    .trim()
    .required('Description is required'),
    productImage: yup.mixed().required('Image is required'),
    unitType: yup
    .string()
    .required('Unit is required'),
    availableQuantity: yup
    .number()
    .min(1, 'Available quantity must be at least 1')
    .required('Available quantity is required'),
    actualPrice: yup
    .number()
    .min(0.1, 'Actual price cannot be zero')
    .required('Actual price is required'),
    minQuantity: yup
    .number()
    .min(0.1, 'Minimum quantity cannot be zero')
    .required('Minimum quantity is required'),
    minDuration:yup
    .number()
    .required('Required')
    .min(1, 'The hours should be at least 1')
    .max(999, 'The hours should be below 999'),
    maxDuration:yup
    .number()
    .required('Required')
    .min(1, 'The hours should be at least 1')
    .max(999, 'The hours should be below 999'),
});


export default createProductValidation;
