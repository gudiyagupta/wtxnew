import * as yup from 'yup';

import {
  EMAIL_VALID,
  EMAIL_REQUIRED,
  SUBJECT_REQUIRED,
  DESCRIPTION_REQUIRED,
} from '../constants/error_constants';
import { EMAIL_REGEX } from '../constants/regex';

const createRequestValidationSchema = yup.object({
  email: yup
    .string()
    .matches(EMAIL_REGEX, EMAIL_VALID)
    .required(EMAIL_REQUIRED),

  issueType: yup
    .string()
    .required(SUBJECT_REQUIRED)
    .oneOf(['Order related', 'Payment related', 'Generic'], 'Invalid issue type'),

  referenceId: yup.string().when('issueType', {
    is: 'Order related',
    then: (schema) => schema.required('Order ID is required'),
  }).when('issueType', {
    is: 'Payment related',
    then: (schema) => schema.required('Transaction ID is required'),
  }),

  description: yup
    .string()
    .required(DESCRIPTION_REQUIRED)
    .matches(/^\S/, 'Description should not start with spaces')
    .max(2000, 'Description should not exceed 2000 characters'),
});


export default createRequestValidationSchema;
