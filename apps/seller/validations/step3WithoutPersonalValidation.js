/* eslint-disable no-useless-escape */
import * as yup from 'yup';

import { EMAIL_VALID } from '../constants/error_constants';

const registerValidationSchema = yup.object({
  representative_yes: yup.string(),
  representative_no: yup.string(),
  full_name: yup.string().required('Full Name is required'),
  position: yup.string().required('Position is required'),
  email_address: yup
    .string()
    .matches(
      /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
      EMAIL_VALID
    )
    .required('Email is required'),
  id_document: yup
    .array()
    .min(1, 'Please upload at least 1 ID Document')
    .required('ID Document is required'),
  id_document_number: yup
    .string()
    .matches(/^[a-zA-Z0-9]*$/, 'Only alphanumeric characters are allowed')
    .max(30, 'Maximum 30 characters are allowed')
    .required('ID Document Number is requiredddddddddd'),
  applicant_full_name: yup.string().required('Applicant Full Name is required'),
  applicant_position: yup.string().required('Applicant Position is required'),
  applicant_email_address: yup
    .string()
    .matches(
      /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
      EMAIL_VALID
    )
    .required('Applicant email is required'),
  applicant_id_document: yup
    .array()
    .min(1, 'Please upload at least 1 ID Document')
    .required('Applicant ID Document is required'),
  applicant_id_document_number: yup
    .string()
    .required('Applicant ID Document Number is required'),
});

export default registerValidationSchema;
