import * as yup from 'yup';
import {
  DESCRIPTION_REQUIRED,
  EMAIL_REQUIRED,
  EMAIL_VALID,
  SUBJECT_REQUIRED,
} from '../constants/error_constants';
import { EMAIL_REGEX } from '../constants/regex';

const createRequestValidationSchema = yup.object({
  email: yup
    .string()
    .matches(EMAIL_REGEX, EMAIL_VALID)
    .required(EMAIL_REQUIRED),
  subject: yup
    .string()
    .required(SUBJECT_REQUIRED)
    .matches(/^\S/, 'Subject should not start with spaces')
    .max(150, 'Subject should not exceed 150 characters'),
  description: yup
    .string()
    .required(DESCRIPTION_REQUIRED)
    .matches(/^\S/, 'Description should not start with spaces')
    .max(2000, 'Description should not exceed 2000 characters'),
});

export default createRequestValidationSchema;
