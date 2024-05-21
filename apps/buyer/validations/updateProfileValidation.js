import * as yup from 'yup';

import {
  NAME_REQUIRED,
  BUSINESS_TYPE_REQUIRED,
  PHONE_REQUIRED,
  PHONE_VALID,
  COUNTRY_REQUIRED,
} from '../constants/error_constants';

const updateProfileSchema = yup.object({
  full_name: yup
    .string()
    .max(256, 'Must be of maximum 256 letters')
    .trim()
    .required(NAME_REQUIRED),
  mobileNumber: yup
    .string()
    .min(8, PHONE_VALID)
    .max(13, PHONE_VALID)
    .required(PHONE_REQUIRED),
  country: yup.string().required(COUNTRY_REQUIRED),

  name: yup
    .string()
    .max(256, 'Must be of maximum 256 letters')
    .trim()
    .required(NAME_REQUIRED),
  business_type: yup.string().required(BUSINESS_TYPE_REQUIRED),
  description: yup.string().max(1000, 'Must be of maximum 256 letters'),
  markets: yup.array().min(1, 'Please select at least 1').required('required'),
  categories: yup.array(),
});

export default updateProfileSchema;
