  import * as Yup from 'yup';
  import { DESCRIPTION_REQUIRED } from '../constants/error_constants';

// reply modal validation schema
 export const replyModalvalidationSchema = Yup.object({
    replyContent: Yup.string()
      .required(DESCRIPTION_REQUIRED)
      .matches(/^\S/, "Description should not start with spaces"),

  });