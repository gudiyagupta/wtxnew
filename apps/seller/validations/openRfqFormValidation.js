/* eslint-disable no-useless-escape */
import * as yup from 'yup';

const openRfqFormValidation = yup.object({
    product: yup 
    .string()
    .required('Product is required'),
    category: yup 
    .string()
    .required('Catgeory is required'),
    subCategory: yup 
    .string()
    .required('Sub category is required'),
});

export default openRfqFormValidation;
