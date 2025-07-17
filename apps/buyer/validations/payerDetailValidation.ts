import * as yup from 'yup';
import {
  ADDRESS_LINE1_REQUIRED,
  CITY_REQUIRED,
  COMPANY_NAME_REQUIRED,
  COUNTRY_REQUIRED,
  EMAIL_REQUIRED,
  MAX_TIN_NUMBER,
  MAX_TIN_TYPE,
  NAME_REQUIRED,
  PHONE_REQUIRED,
  STATE_REQUIRED,
  TIN_NUMBER_ERROR,
  TINS_NUMBER_REQUIRED,
  TINS_TYPE_REQUIRED,
  VALID_TIN_TYPE,
  ZIPCODE_REQUIRED,
} from '../constants/error_constants';
import { ALPHANUMERIC_REGEX } from '../constants/regex';

const payerDetailValidationSchemaSchema = yup.object({
  personName: yup.string().required(NAME_REQUIRED),
  emailAddress: yup.string().required(EMAIL_REQUIRED),
  phoneNumber: yup.string().required(PHONE_REQUIRED),
  phoneExtension: yup.string(),
  payerAddressLine1: yup.string().required(ADDRESS_LINE1_REQUIRED),
  payerAddressLine2: yup.string(),
  payerCountry: yup.string().required(COUNTRY_REQUIRED),
  payerState: yup.string().required(STATE_REQUIRED),
  payerCity: yup.string().required(CITY_REQUIRED),
  payerZipCode: yup.string().required(ZIPCODE_REQUIRED),
  companyName: yup.string().required(COMPANY_NAME_REQUIRED),
  accountNumber: yup.string(),
  tinsNumber: yup
    .string()
    .matches(/^\d+$/, TIN_NUMBER_ERROR)
    .max(18, MAX_TIN_NUMBER)
    .required(TINS_NUMBER_REQUIRED),
  tinsType: yup
    .string()
    .max(18, MAX_TIN_TYPE)
    .matches(ALPHANUMERIC_REGEX, VALID_TIN_TYPE)
    .required(TINS_TYPE_REQUIRED),
});

export default payerDetailValidationSchemaSchema;
