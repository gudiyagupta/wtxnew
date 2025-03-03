import * as yup from 'yup';

import {
  NAME_REQUIRED,
  BUSINESS_TYPE_REQUIRED,
} from '../constants/error_constants';

const registerValidationSchema = yup.object({
  name: yup
    .string()
    .max(256, 'Must be of maximum 256 letters')
    .trim()
    .required(NAME_REQUIRED),
  business_type: yup.string().required(BUSINESS_TYPE_REQUIRED),
  description: yup.string().max(1000, 'Must be of maximum 256 letters'),
  markets: yup.array().min(1, 'Please select at least 1').required('required'),
  categories: yup.array(),
  address: yup.object({
    addressLine1: yup.string().required('Address Line 1 is required'),
    addressLine2: yup.string().optional(),
    country: yup.string().required('Country is required'),
    state: yup.string().required('State is required'),
    city: yup.string().required('City is required'),
    zipCode: yup.string()
     .min(3, 'Zipcode number must be at least 3 character')
     .max(10, 'Zipcode number cannot exceed 10 character')
     .matches(/^[^\s\W]/, "Zip Code cannot start with a space or special character")
     .required('Zip Code is required'),
  }),
});


export default registerValidationSchema;
