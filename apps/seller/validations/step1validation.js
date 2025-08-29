import * as yup from "yup";

import {
  COUNTRY_REQUIRED,
  ADDRESS_REQUIRED,
  STATE_REQUIRED,
  CITY_REQUIRED,
  PINCODE_REQUIRED,
} from "../constants/error_constants";

const registerValidationSchema = yup.object({

  farm_number: yup.number(),
  // .required("Farm Number is required"),
  business_name: yup.string().required("Buisness Name is required"),
  country: yup.string().required(COUNTRY_REQUIRED),
  address_line: yup.string().required(ADDRESS_REQUIRED),
  state: yup.string().required(STATE_REQUIRED),
  city: yup.string().required(CITY_REQUIRED),
  zipcode: yup.string().required(PINCODE_REQUIRED),
  reg_certificate: yup.array().min(1, "Please select at least 1").required("Business Registration Certificate is required"),
  reg_number: yup.string().required("Business Registration Number is required"),
  gst_yes: yup.string(),
  gst_no: yup.string(),
  gst_number: yup.string(),
  gst_certificate: yup.array(),
});

export default registerValidationSchema;

