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

const registerValidationSchema = yup.object({
  farm_number: yup.string(),
  // .required("Farm Number is required"),
  business_name: yup.string().required('Buisness Name is required'),
  country: yup.string().required(COUNTRY_REQUIRED),
  address_line: yup.string().required(ADDRESS_REQUIRED),
  state: yup.string().required(STATE_REQUIRED),
  city: yup.string().required(CITY_REQUIRED),
  zipcode: yup.string().required(PINCODE_REQUIRED),
  reg_certificate: yup
    .array()
    .min(1, 'Please select at least 1')
    .required('Business Registration Certificate is required'),
  reg_number: yup.string(),
  gst_yes: yup.string(),
  gst_no: yup.string(),
  gst_number: yup.string(),
  gst_certificate: yup.array(),
  business_type: yup
    .string()
    .required('Business Type is required')
    .matches(/^\S.*$/, 'Business type cannot start with a space')
    .max(1000, 'Business type cannot exceed 1000 characters'),
  industry_type: yup
    .string()
    .required('Industry Type is required')
    .matches(/^\S.*$/, 'Industry type cannot start with a space')
    .max(150, 'Industry type cannot exceed 150 characters'),
  business_email: yup
    .string()
    .matches(
      /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
      EMAIL_VALID
    )
    .required('Business Email is required'),
  business_phone: yup
    .string()
    .min(8, PHONE_VALID)
    .max(13, PHONE_VALID)
    .required('Business Phone is required'),
  company_website: yup
    .string()
    .matches(
      /((https?):\/\/)?(www.)?[a-z0-9]+(\.[a-z]{2,}){1,3}(#?\/?[a-zA-Z0-9#]+)*\/?(\?[a-zA-Z0-9-_]+=[a-zA-Z0-9-%]+&?)?$/,
      'Enter correct url'
    ),
  company_description: yup
    .string()
    .required('Company Description is required')
    .max(2000, 'Company description cannot exceed 2000 characters'),
  // additional_certificate: yup.string().required("Please select any certificate"),
  // additional_certificate_document: yup.array().min(1, "Please select at least 1").required("Additional Certificate Document is required"),
  // certificate_number: yup.string().required("Certificate Number is required"),
  company_logo: yup.object(),
  company_images_videos: yup.array(),
  awards_recognition: yup.array(),
  representative_yes: yup.string(),
  representative_no: yup.string(),
  full_name: yup
    .string()
    .required('Full Name is required')
    .max(150, 'Full name cannot exceed 150 characters'),
  position: yup.string().required('Position is required'),
  email_address: yup
    .string()
    .matches(
      /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
      EMAIL_VALID
    )
    .required(EMAIL_REQUIRED),
  id_document: yup
    .array()
    .min(1, 'Please upload at least 1 ID Document')
    .required('ID Document is required'),
  id_document_number: yup
    .string()
    .matches(/^[a-zA-Z0-9]*$/, 'Only alphanumeric characters are allowed')
    .max(30, 'Maximum 30 characters are allowed')
    .required('ID Document Number is required'),
  applicant_full_name: yup.string(),
  applicant_position: yup.string(),
  applicant_email_address: yup
    .string()
    .matches(
      /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
      EMAIL_VALID
    ),
  applicant_id_document: yup.array(),
  applicant_id_document_number: yup.string(),
});

export default registerValidationSchema;
