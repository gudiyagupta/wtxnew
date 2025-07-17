/* eslint-disable no-useless-escape */
import * as yup from 'yup';

import {
  COUNTRY_REQUIRED,
  ADDRESS_REQUIRED,
  STATE_REQUIRED,
  CITY_REQUIRED,
  PINCODE_REQUIRED,
  EMAIL_REQUIRED,
  EMAIL_VALID,
  PHONE_VALID,
} from '../constants/error_constants';

const editValidationSchema = yup.object({
  country: yup.string().required(COUNTRY_REQUIRED),
  address_line: yup.string().required(ADDRESS_REQUIRED),
  state: yup.string().required(STATE_REQUIRED),
  city: yup.string().required(CITY_REQUIRED),
  zipcode: yup.string().required(PINCODE_REQUIRED),
  // additional_certificate: yup.string().required("Please select any certificate"),
  // additional_certificate_document: yup.array().min(1, "Please select at least 1").required("Additional Certificate Document is required"),
  // certificate_number: yup.string().required("Certificate Number is required"),
  full_name: yup.string().required('Full name is required'),
  email_address: yup
    .string()
    .matches(
      /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
      EMAIL_VALID
    )
    .required(EMAIL_REQUIRED),
});

export default editValidationSchema;
