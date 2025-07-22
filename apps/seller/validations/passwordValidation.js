import * as yup from 'yup';

import {
  PASSWORD_REQUIRED,
  PASSWORD_VALIDATION,
  SET_PASSWORDS_NOT_MATCH,
  CONFIRM_PASSWORD_REQUIRED,
} from '../constants/error_constants';

const registerValidationSchema = yup.object({
  code: yup.string().required('Verification Code is required'),
  password: yup
    .string()
    .matches(
      /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+[\]{};':"\\|,.<>/?`~])[A-Za-z\d!@#$%^&*()_+[\]{};':"\\|,.<>/?`~]{8,}$/,
      PASSWORD_VALIDATION
    )
    .max(30, 'Must be of maximum 30 letters')
    .required(PASSWORD_REQUIRED),
  confirm_password: yup
    .string()
    .oneOf([yup.ref('password'), null], SET_PASSWORDS_NOT_MATCH)
    .required(CONFIRM_PASSWORD_REQUIRED),
});

export default registerValidationSchema;
