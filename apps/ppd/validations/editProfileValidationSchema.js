/* eslint-disable no-useless-escape */
import * as yup from 'yup';

import {
  COUNTRY_REQUIRED,
  EMAIL_VALID,
  FULL_NAME_REQUIRED,
  EMAIL_REQUIRED,
  PHONE_REQUIRED,
  PHONE_VALID,
  NAME_REQUIRED,
} from '../constants/error_constants';

const EditProfileValidationSchema = yup.object({
  country: yup.string().required(COUNTRY_REQUIRED),
  name: yup
    .string()
    .max(256, 'Must be of maximum 256 letters')
    .trim()
    .required(FULL_NAME_REQUIRED),
  email: yup
    .string()
    .matches(
      /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
      EMAIL_VALID
    )
    .required(EMAIL_REQUIRED),
  mobileNumber: yup
    .string()
    .min(8, PHONE_VALID)
    .max(13, PHONE_VALID)
    .required(PHONE_REQUIRED),
});

export default EditProfileValidationSchema;
