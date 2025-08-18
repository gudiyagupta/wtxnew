import * as yup from 'yup';

import {
  BUSINESS_TYPE_REQUIRED,
  PHONE_VALID,
} from '../constants/error_constants';

const registerValidationSchema = yup.object({
  name: yup
    .string()
    .max(50, 'Business name must not exceed 50 characters')
    .trim()
    .required('Business name is required'),
  mobileNumber: yup.string().min(8, PHONE_VALID).max(13, PHONE_VALID),
  business_type: yup.string().required(BUSINESS_TYPE_REQUIRED),
  description: yup.string(),
  markets: yup
  .array()
  .of(yup.string().required('Markets are required'))
  .min(1, 'Please select at least 1'), 
  categories: yup.array(),
  address: yup.object({
    addressLine1: yup.string().required('Address Line 1 is required'),
    addressLine2: yup.string().optional(),
    country: yup.string().required('Country is required'),
    state: yup.string().required('State is required'),
    city: yup.string().required('City is required'),
    zipCode: yup
      .string()
      .min(3, 'Zipcode number must be at least 3 character')
      .max(10, 'Zipcode number cannot exceed 10 character')
      .matches(
        /^[^\s\W]/,
        'Zip Code cannot start with a space or special character'
      )
      .required('Zip Code is required'),
  }),
});

export default registerValidationSchema;
