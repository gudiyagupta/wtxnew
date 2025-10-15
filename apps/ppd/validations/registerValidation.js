/* eslint-disable no-useless-escape */
import * as yup from 'yup';

import {
  EMAIL_VALID,
  EMAIL_REQUIRED,
  PHONE_REQUIRED,
  PHONE_VALID,
  PASSWORD_REQUIRED,
  PASSWORD_VALIDATION,
  SET_PASSWORDS_NOT_MATCH,
  CONFIRM_PASSWORD_REQUIRED,
  COUNTRY_REQUIRED,
  // USERNAME_LENGTH,
  TC_REQUIRED,
  // PHONE_NOT_VERIFIED,
  NAME_REQUIRED,
} from '../constants/error_constants';

const registerValidationSchema = yup.object({
  // business_name: yup.string().max(256, "Must be of maximum 256 letters").trim().required("Business Name is required"),
  country: yup.string().required(COUNTRY_REQUIRED),
  email: yup
    .string()
    .matches(
      /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
      EMAIL_VALID
    )
    .required(EMAIL_REQUIRED),
  password: yup
    .string()
    .matches(
      /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+[\]{};':"\\|,.<>/?`~])[A-Za-z\d!@#$%^&*()_+[\]{};':"\\|,.<>/?`~]{8,}$/,
      PASSWORD_VALIDATION
    )
    .max(30, 'Must be of maximum 30 letters')
    .required(PASSWORD_REQUIRED),
  confirm_password: yup
    .string()
    .oneOf([yup.ref('password'), null], SET_PASSWORDS_NOT_MATCH)
    .required(CONFIRM_PASSWORD_REQUIRED),
//   website_url: yup.string()
//   .matches(
//     /((https?):\/\/)?(www.)?[a-z0-9]+(\.[a-z]{2,}){1,3}(#?\/?[a-zA-Z0-9#]+)*\/?(\?[a-zA-Z0-9-_]+=[a-zA-Z0-9-%]+&?)?$/,
//     'Enter correct url'
// ),
  country: yup.string().required(COUNTRY_REQUIRED),
  // isMobileVerified: yup.bool().oneOf([true], 'Phone number is not required.'),
  tc: yup.bool().oneOf([true], TC_REQUIRED),
  // website_url: yup.string()
  // .matches(
  //   /((https?):\/\/)?(www.)?[a-z0-9]+(\.[a-z]{2,}){1,3}(#?\/?[a-zA-Z0-9#]+)*\/?(\?[a-zA-Z0-9-_]+=[a-zA-Z0-9-%]+&?)?$/,
  //   'Enter correct url'
  // ),
  // isMobileVerified: yup.bool().oneOf([true], PHONE_NOT_VERIFIED),
});

export default registerValidationSchema;

// Other conditions for mobile numbers

// mobileNumber: yup.string().matches(
//       /^((\\+[1-9]{1,4}[ \\-]*)|(\\([0-9]{2,3}\\)[ \\-]*)|([0-9]{2,4})[ \\-]*)*?[0-9]{3,4}?[ \\-]*[0-9]{3,4}?$/,
//       PHONE_VALID
//     ).required(PHONE_REQUIRED)
