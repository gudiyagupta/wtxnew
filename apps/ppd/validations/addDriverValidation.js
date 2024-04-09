/* eslint-disable no-useless-escape */
import * as yup from 'yup';
import {
  EMAIL_VALID,
  EMAIL_REQUIRED,
  DATE_OF_BIRTH_REQUIRED,
  LASTNAME_REQUIRED,
  PHONE_VALID,
  PHONE_REQUIRED,
  COUNTRY_REQUIRED,
} from '../constants/error_constants';
const addDriverValidation = yup.object({
  full_name: yup
    .string()
    .max(256, 'Must be of maximum 256 letters')
    .trim()
    .required('Name is required'),
  last_name: yup
    .string()
    .max(256, 'Must be of maximum 256 letters')
    .trim()
    .required(LASTNAME_REQUIRED),
  email: yup
    .string()
    .matches(
      /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
      EMAIL_VALID
    )
    .required(EMAIL_REQUIRED),
  mobile_number: yup
    .string()
    .min(8, PHONE_VALID)
    .max(13, PHONE_VALID)
    .required(PHONE_REQUIRED),
  country: yup.string().required(COUNTRY_REQUIRED),
  date_of_birth: yup.string().required(DATE_OF_BIRTH_REQUIRED),
  license_number: yup
    .string()
    .max(256, 'Must be of maximum 256 letters')
    .trim()
    .required('License Number is required'),
  license: yup
    .array()
    .min(1, 'Please select at least 1 image')
    .required('License Images is required'),
  profile_photo: yup
    .array()
    .min(1, 'Please select at least 1 image')
    .required('Profile Photo is required'),
});

export default addDriverValidation;
