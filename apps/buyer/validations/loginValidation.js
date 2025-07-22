/* eslint-disable no-useless-escape */
import * as yup from 'yup';

import {
  EMAIL_VALID,
  EMAIL_REQUIRED,
  PASSWORD_REQUIRED,
} from '../constants/error_constants';

const registerValidationSchema = yup.object({
  email: yup
    .string()
    .matches(
      /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
      EMAIL_VALID
    )
    .required(EMAIL_REQUIRED),
  password: yup.string().required(PASSWORD_REQUIRED),
});

export default registerValidationSchema;
