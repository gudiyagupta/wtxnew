import * as yup from 'yup';

import {
  EMAIL_VALID,
  EMAIL_REQUIRED,
  SUBJECT_REQUIRED,
  DESCRIPTION_REQUIRED,
} from '../constants/error_constants';

const createRequestValidationSchema = yup.object({
  email: yup
    .string()
    .matches(
      /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
      EMAIL_VALID
    )
    .required(EMAIL_REQUIRED),
  subject: yup.string().required(SUBJECT_REQUIRED),
  description: yup.string().required(DESCRIPTION_REQUIRED),
});

export default createRequestValidationSchema;
