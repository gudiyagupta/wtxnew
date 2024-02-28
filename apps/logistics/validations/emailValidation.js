import * as yup from "yup";

import {
  EMAIL_VALID,
  EMAIL_REQUIRED,
} from "../constants/error_constants";

const registerValidationSchema = yup.object({
  email: yup.string().email(EMAIL_VALID).required(EMAIL_REQUIRED),
});

export default registerValidationSchema;