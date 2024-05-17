/* eslint-disable no-useless-escape */
import * as yup from 'yup';

const createProductValidation = yup.object({
    productName: yup
    .string()
    .max(256, 'Must be of maximum 256 letters')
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
    .min(0, 'Must be at least 0')
    .max(100, 'Must be at most 100')
    .required('Available Quantity is required'),
    actualPrice: yup
    .number()
    .required('Actual Price is required'),
    minimumQuantity: yup
    .number()
    .required('Minimum Quantity is required'),
    minDuration:yup
    .number()
    .required('Required'),
    maxDuration:yup
    .number()
    .required('Required'),
});


export default createProductValidation;
