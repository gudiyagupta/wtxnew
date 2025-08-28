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
  businessAssociationNumber: yup
    .string()
    .required('Business association number is required')
    .matches(/^\S.*$/, 'Business association number cannot start with a space')
    .min(4, 'Business association number must be at least 4 characters')
    .max(25, 'Business association number cannot exceed 25 characters'),
  business_name: yup.string().required('Buisness name is required'),
  serviceProvidedIn: yup
    .array()
    .min(1, 'Please select at least 1')
    .required('Service provided area is required'),
  country: yup.string().required(COUNTRY_REQUIRED),
  address_line: yup
    .string()
    .required(ADDRESS_REQUIRED)
    .matches(/^\S.*$/, 'Address Line cannot start with a space'),
  state: yup.string().required(STATE_REQUIRED),
  city: yup.string().required(CITY_REQUIRED),
  zipcode: yup
    .string()
    .required(PINCODE_REQUIRED)
    .matches(/^\S.*$/, 'Zipcode cannot start with a space')
    .min(3, 'Zipcode number must be at least 3 character')
    .max(10, 'Zipcode number cannot exceed 10 character'),
  reg_certificate: yup
    .array()
    .min(1, 'Please select at least 1')
    .required('Business registration certificate is required'),
  reg_number: yup.string(),
  gst_yes: yup.string(),
  gst_no: yup.string(),
  gst_number: yup.string(),
  gst_certificate: yup.array(),
  business_type: yup
    .string()
    .required('Business type is required')
    .matches(/^\S.*$/, 'Buisness Type cannot start with a space')
    .max(1000, 'Buisness Type cannot exceed 1000 character'),
  industry_type: yup
    .string()
    .required('Industry type is required')
    .matches(/^\S.*$/, 'Industry Type cannot start with a space')
    .max(150, 'Industry Type cannot exceed 150 character'),
  business_email: yup
    .string()
    .matches(
      /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
      EMAIL_VALID
    )
    .required('Business email is required'),
  business_phone: yup
    .string()
    .min(8, PHONE_VALID)
    .max(13, PHONE_VALID)
    .required('Business phone is required'),
  company_website: yup
    .string()
    .matches(
      /((https?):\/\/)?(www.)?[a-z0-9]+(\.[a-z]{2,}){1,3}(#?\/?[a-zA-Z0-9#]+)*\/?(\?[a-zA-Z0-9-_]+=[a-zA-Z0-9-%]+&?)?$/,
      'Enter correct url'
    ),
  company_description: yup
    .string()
    .required('Company description is required')
    .matches(/^\S.*$/, 'Industry Type cannot start with a space')
    .max(2000, 'About Company cannot exceed 2000 character'),
  // additional_certificate: yup.string().required("Please select any certificate"),
  // additional_certificate_document: yup.array().min(1, "Please select at least 1").required("Additional Certificate Document is required"),
  // certificate_number: yup.string().required("Certificate Number is required"),
  company_logo: yup.string().required('Company logo is required'),
  company_images_videos: yup.array(),
  awards_recognition: yup.array(),
  representative_yes: yup.string(),
  representative_no: yup.string(),
  full_name: yup
    .string()
    .required('Full name is required').max(150, 'Full Name cannot exceed 150 character')
    .matches(/^\S.*$/, 'Full name cannot start with a space')
    .matches(/^[A-Za-z\s]+$/, 'Full name can only contain letters and spaces'),
 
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
    .required('ID document number is required')
    .matches(/^\S.*$/, 'Identity Document Number cannot start with a space'),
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


export const step1validation = yup.object({
  businessAssociationNumber: yup
    .string()
    .required('Business association number is required')
    .matches(/^\S.*$/, 'Business association number cannot start with a space')
    .min(4, 'Business association number must be at least 4 characters')
    .max(25, 'Business association number cannot exceed 25 characters'),
  business_name: yup.string().required('Business name is required'),
  serviceProvidedIn: yup
    .array()
    .min(1, 'Please select at least 1')
    .required('Service provided area is required'),
  country: yup.string().required('Country is required'),
  address_line: yup.string().required('Address is required'),
  state: yup.string().required('State is required'),
  city: yup.string().required('City is required'),
  zipcode: yup.string().required('Pincode is required'),
  reg_certificate: yup
    .array()
    .min(1, 'Please select at least 1')
    .required('Business registration certificate is required'),
  reg_number: yup.string().required("Business Registration Number is required"),
  gst_yes: yup.string(),
  gst_no: yup.string(),
  gst_number: yup.string(),
  gst_certificate: yup.array(),
})

export const step2validation = yup.object({
  business_type: yup
    .string()
    .required('Business type is required')
    .matches(/^\S.*$/, 'Business type cannot start with a space')
    .max(1000, 'Business type cannot exceed 1000 characters'),
  industry_type: yup
    .string()
    .required('Industry type is required')
    .matches(/^\S.*$/, 'Industry type cannot start with a space')
    .max(150, 'Industry type cannot exceed 150 characters'),
  business_email: yup
    .string()
    .matches(
      /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
      'Enter a valid email'
    )
    .required('Business email is required'),
  business_phone: yup
    .string()
    .min(8, 'Enter a valid phone number')
    .max(13, 'Enter a valid phone number')
    .required('Business phone is required'),
  company_website: yup
    .string()
    .matches(
      /((https?):\/\/)?(www.)?[a-z0-9]+(\.[a-z]{2,}){1,3}(#?\/?[a-zA-Z0-9#]+)*\/?(\?[a-zA-Z0-9-_]+=[a-zA-Z0-9-%]+&?)?$/,
      'Enter correct url'
    )
    .nullable(),
  company_description: yup
    .string()
    .required('Company description is required')
    .max(2000, 'Company description cannot exceed 2000 characters'),
  company_logo: yup.string(),
  company_images_videos: yup.array(),
  awards_recognition: yup.array(),
  // Add additional_certificate, additional_certificate_document, certificate_number if needed
})

export const step3validation = yup.object({
  representative_yes: yup.string(),
  representative_no: yup.string(),
  full_name: yup
    .string()
    .required('Full name is required')
    .max(150, 'Full name cannot exceed 150 characters'),
  position: yup.string().required('Position is required'),
  email_address: yup
    .string()
    .matches(
      /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
      'Enter a valid email'
    )
    .required('Email is required'),
  id_document: yup
    .array()
    .min(1, 'Please upload at least 1 ID Document')
    .required('ID Document is required'),
  id_document_number: yup
    .string()
    .required('ID document number is required')
    .matches(/^\S.*$/, 'ID document number cannot start with a space'),
  applicant_full_name: yup.string(),
  applicant_position: yup.string(),
  applicant_email_address: yup
    .string()
    .matches(
      /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
      'Enter a valid email'
    ),
  applicant_id_document: yup.array(),
  applicant_id_document_number: yup.string(),
})