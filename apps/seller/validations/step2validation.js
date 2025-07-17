import * as yup from 'yup';

import { EMAIL_VALID, PHONE_VALID } from '../constants/error_constants';

const registerValidationSchema = yup.object({
  business_type: yup.string().required('Business Type is required'),
  industry_type: yup.string().required('Industry Type is required'),
  business_email: yup
    .string()
    .email(EMAIL_VALID)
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
  company_description: yup.string().required('Company Description is required'),
  // additional_certificate: yup.string().required("Please select any certificate"),
  // additional_certificate_document: yup.array().min(1, "Please select at least 1").required("Additional Certificate Document is required"),
  // certificate_number: yup.string().required("Certificate Number is required"),
  company_logo: yup.object(),
  company_images_videos: yup.array(),
  awards_recognition: yup.array(),
});

export default registerValidationSchema;
