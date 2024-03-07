/* eslint-disable no-useless-escape */
import * as yup from "yup";

import {
  ADDRESS_REQUIRED,
  STATE_REQUIRED,
  CITY_REQUIRED,
  PINCODE_REQUIRED,
  PHONE_VALID,
  EMAIL_VALID,
} from "../constants/error_constants";

const registerValidationSchema = yup.object({
  business_name: yup.string().required("Buisness Name is required"),
  address_line: yup.string().required(ADDRESS_REQUIRED),
  state: yup.string().required(STATE_REQUIRED),
  city: yup.string().required(CITY_REQUIRED),
  zipcode: yup.string().required(PINCODE_REQUIRED),
  reg_certificate: yup.array().min(1, "Please select at least 1").required("Business Registration Certificate is required"),
  reg_number: yup.string(),
  business_email: yup.string().matches(/^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/, EMAIL_VALID).required("Business Email is required"),
  business_phone: yup.string().min(8, PHONE_VALID).max(13, PHONE_VALID).required("Business Phone is required"),
  company_website: yup.string().matches(
    /((https?):\/\/)?(www.)?[a-z0-9]+(\.[a-z]{2,}){1,3}(#?\/?[a-zA-Z0-9#]+)*\/?(\?[a-zA-Z0-9-_]+=[a-zA-Z0-9-%]+&?)?$/,
    'Enter correct url'
),
  company_description: yup.string().required("Company Description is required"),
  company_logo: yup.string(),
});

export default registerValidationSchema;

