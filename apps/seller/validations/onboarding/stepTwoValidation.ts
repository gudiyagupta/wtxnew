// third party
import * as yup from 'yup';
// custom
import {
  BUSINESS_REG_NUM_REQUIRED,
  BUSINESS_TYPE_REQUIRED,
  INDUSTRY_TYPE_REQUIRED,
  INVALID_BUSINESS_REG_NUM_LENGTH,
  PHONE_VALID,
} from 'apps/seller/constants';

const stepTwoValidationSchema = yup.object({
  businessRegistrationNumber: yup
    .string()
    .max(20, INVALID_BUSINESS_REG_NUM_LENGTH)
    .required(BUSINESS_REG_NUM_REQUIRED),
  typeOfBusiness: yup.string().required(BUSINESS_TYPE_REQUIRED),
  typeOfIndustry: yup.string().required(INDUSTRY_TYPE_REQUIRED),
  businessEmailId: yup.string(),
  businessPhoneNumber: yup.string().min(8, PHONE_VALID)
    .max(13, PHONE_VALID), 
  companyWebsite: yup.string(),
  aboutCompany: yup.string(),
});

export default stepTwoValidationSchema;
