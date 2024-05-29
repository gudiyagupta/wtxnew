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
  FIRSTNAME_REQUIRED,
  PASSWORD_REQUIRED,
  STATE_REQUIRED,
  CITY_REQUIRED,
} from '../constants/error_constants';
const addDriverValidation = yup.object({
  first_name: yup
    .string()
    .max(256, 'Must be of maximum 256 letters')
    .trim()
    .required(FIRSTNAME_REQUIRED),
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
  state: yup.string().required(STATE_REQUIRED),
  city: yup.string().required(CITY_REQUIRED),
  date_of_birth: yup.string().required(DATE_OF_BIRTH_REQUIRED),
  VehicleType: yup
    .array()
    .min(1, 'Please select at least 1 vehicle type')
    .required('Vehicle type is required'),
  password: yup
    .string()
    .required(PASSWORD_REQUIRED)
    .min(8, 'Must be of minimum 8 letters')
    .matches(
      /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+])[A-Za-z\d!@#$%^&*()_+]{8,}$/,
      'Password must contain at least 1 uppercase letter, 1 number, and 1 special character'
    ),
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
