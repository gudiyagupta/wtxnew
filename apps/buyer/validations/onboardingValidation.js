import * as yup from "yup";

import {
  USERNAME_LENGTH,
  NAME_REQUIRED,
  BUSINESS_TYPE_REQUIRED,
} from "../constants/error_constants";

const registerValidationSchema = yup.object({
  name: yup.string().max(256, USERNAME_LENGTH).trim().required(NAME_REQUIRED),
  business_type: yup.string().required(BUSINESS_TYPE_REQUIRED),
  description: yup.string(),
  markets: yup.array().min(1, "Please select at least 1").required("required"),
  categories: yup.array()
});

export default registerValidationSchema;

