import * as yup from 'yup';

import {
  PASSWORD_VALIDATION,
  CONFIRM_PASSWORD_REQUIRED,
  PASSWORDS_MATCH_ERROR,
  OLD_PASSWORD_REQUIRED,
  NEW_PASSWORD_REQUIRED,
} from '../constants/error_constants';

const changePasswordValidationSchema = yup.object({
  oldPassword: yup.string().required(OLD_PASSWORD_REQUIRED),
  newPassword: yup
    .string()
    .matches(
      /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+[\]{};':"\\|,.<>/?`~])[A-Za-z\d!@#$%^&*()_+[\]{};':"\\|,.<>/?`~]{8,}$/,
      PASSWORD_VALIDATION
    )
    .max(30, 'Must be of maximum 30 letters')
    .required(NEW_PASSWORD_REQUIRED),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('newPassword'), null], PASSWORDS_MATCH_ERROR)
    .required(CONFIRM_PASSWORD_REQUIRED),
});

export default changePasswordValidationSchema;
