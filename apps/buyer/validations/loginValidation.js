import * as yup from "yup";

import {
  EMAIL_VALID,
  EMAIL_REQUIRED,
  PASSWORD_REQUIRED,
  PASSWORD_VALIDATION,
} from "../constants/error_constants";

const registerValidationSchema = yup.object({
  email: yup.string().email(EMAIL_VALID).required(EMAIL_REQUIRED),
  password: yup
    .string()
    .matches(/^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{10,}$/, PASSWORD_VALIDATION)
    .required(PASSWORD_REQUIRED),
});

export default registerValidationSchema;