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
  TC_REQUIRED,
  PHONE_NOT_VERIFIED,
  ENTITY_ADDRESS_REQUIRED,
  ENTITY_NAME_REQUIRED,
} from '../constants/error_constants';
import { EMAIL_REGEX, PASSWORD_REGEX } from '../constants/regex';

const usdaValidationSchema = yup.object({
  country: yup.string().required(COUNTRY_REQUIRED),
  email: yup
    .string()
    .matches(EMAIL_REGEX, EMAIL_VALID)
    .required(EMAIL_REQUIRED),
  password: yup
    .string()
    .matches(PASSWORD_REGEX, PASSWORD_VALIDATION)
    .max(30, 'Must be of maximum 30 letters')
    .required(PASSWORD_REQUIRED),
  confirm_password: yup
    .string()
    .oneOf([yup.ref('password'), null], SET_PASSWORDS_NOT_MATCH)
    .required(CONFIRM_PASSWORD_REQUIRED),
  entityName: yup
    .string()
    .max(256, 'Must be of maximum 256 letters')
    .trim()
    .required(ENTITY_NAME_REQUIRED),
  entityAddress: yup.string().required(ENTITY_ADDRESS_REQUIRED),
  mobileNumber: yup
    .string()
    .min(8, PHONE_VALID)
    .max(13, PHONE_VALID)
    .required(PHONE_REQUIRED),
  tc: yup.bool().oneOf([true], TC_REQUIRED),
  isMobileVerified: yup.bool().oneOf([true], PHONE_NOT_VERIFIED),
});

export default usdaValidationSchema;
