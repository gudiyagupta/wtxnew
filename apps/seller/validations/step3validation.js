import * as yup from "yup";

import {
  EMAIL_REQUIRED,
  EMAIL_VALID,
} from "../constants/error_constants";

const registerValidationSchema = yup.object({
  representative_yes: yup.string(),
  representative_no: yup.string(),
  full_name: yup.string().required("Full Name is required"),
  position: yup.string().required("Position is required"),
  email_address: yup.string().email(EMAIL_VALID).required(EMAIL_REQUIRED),
  id_document: yup.string().required("ID Document is required"),
  id_document_number: yup.string().required("ID Document Number is required"),
});

export default registerValidationSchema;

