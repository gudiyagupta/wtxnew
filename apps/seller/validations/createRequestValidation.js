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
    .matches(
      EMAIL_REGEX,
      EMAIL_VALID
    )
    .required(EMAIL_REQUIRED),
  subject: yup.string().required(SUBJECT_REQUIRED)
  .matches(/^\S/, "Subject should not start with spaces"),
  description: yup.string().required(DESCRIPTION_REQUIRED)
  .matches(/^\S/, "Description should not start with spaces"),

});

export default createRequestValidationSchema;
