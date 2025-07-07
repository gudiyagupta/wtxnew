  import * as Yup from 'yup';
  import { DESCRIPTION_REQUIRED } from '../constants/error_constants';

// reply modal validation schema
 export const replyModalValidationSchema = Yup.object({
    replyContent: Yup.string()
      .max(2000, "Description should not exceed 2000 characters")
      .matches(/^\S/, "Description should not start with spaces")
      .required(DESCRIPTION_REQUIRED)
  });