// third party
import * as yup from 'yup';
// custom
import {
  ADDITIONAL_CERTI_REQUIRED,
  BUSINESS_REG_CERTI_REQUIRED,
  COMPANY_LOGO_REQUIRED,
  MAX_BUSINESS_REG_CERTI,
} from 'apps/seller/constants';

const fileObjectSchema = yup.object({
  id: yup.string(),
  name: yup.string(),
  type: yup.string(),
  url: yup.string().url(),
  desc: yup.string(),
});

const stepThreeValidationSchema = yup.object({
  businessRegistrationCertificate: yup
    .array()
    .of(fileObjectSchema)
    .min(1, BUSINESS_REG_CERTI_REQUIRED)
    .max(3, MAX_BUSINESS_REG_CERTI)
    .required(BUSINESS_REG_CERTI_REQUIRED),
  additionalCertificateName: yup.string().notRequired(),
  additionalCertifications: yup.lazy((value, { parent }) => {
    return parent?.additionalCertificateName?.trim()
      ? fileObjectSchema.required(ADDITIONAL_CERTI_REQUIRED)
      : yup.mixed().notRequired();
  }),
  companyLogo: fileObjectSchema.required(COMPANY_LOGO_REQUIRED),
  companyImagesVideos: yup.array().of(fileObjectSchema).notRequired(),
  awardsRecognition: yup.array().of(fileObjectSchema).notRequired(),
});

export default stepThreeValidationSchema;
