/* eslint-disable no-useless-escape */
import * as yup from 'yup';

const createProductValidation = yup.object({
    productName: yup
    .string()
    .max(256, 'Must be of maximum 256 letters')
    .matches(/^(?=.*[a-zA-Z])[a-zA-Z0-9 ]*$/, 'Product name can only contain alphanumeric characters')
    .trim()
    .required('Product Name is required'),
    category: yup
    .string()
    .required('Category is required'),
    subCategory: yup
    .string()
    .required('Sub Category is required'),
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
    .min(10, 'Must be at least 10')
    .required('Available Quantity is required'),
    actualPrice: yup
    .number()
    .required('Actual Price is required'),
    minQuantity: yup
    .number()
    .required('Minimum Quantity is required'),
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
