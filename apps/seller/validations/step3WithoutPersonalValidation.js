import * as yup from "yup";

import {
  EMAIL_VALID,
} from "../constants/error_constants";

const registerValidationSchema = yup.object({
  representative_yes: yup.string(),
  representative_no: yup.string(),
  full_name: yup.string(),
  position: yup.string(),
  email_address: yup.string().email(EMAIL_VALID),
  id_document: yup.string(),
  id_document_number: yup.string(),
});

export default registerValidationSchema;

