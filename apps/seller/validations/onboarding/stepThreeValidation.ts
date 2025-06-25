// third party
import * as yup from 'yup';
// custom
import {
  BUSINESS_REG_CERTI_REQUIRED,
  COMPANY_LOGO_REQUIRED,
} from 'apps/seller/constants';

const stepThreeValidationSchema = yup.object({
  businessRegistrationCertificate: yup
    .string()
    .required(BUSINESS_REG_CERTI_REQUIRED),
  additionalCertifications: yup.string(),
  companyLogo: yup.string().required(COMPANY_LOGO_REQUIRED),
  companyImagesVideos: yup.string(),
  awardsRecognition: yup.string(),
});

export default stepThreeValidationSchema;
