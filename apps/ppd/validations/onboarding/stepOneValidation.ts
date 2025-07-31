// third party
import * as yup from 'yup';
// custom
import {
  ADDRESS_LINE_REQUIRED,
  BUSINESS_NAME_REQUIRED,
  CITY_REQUIRED,
  COUNTRY_REQUIRED,
  INVALID_BUSINESS_NAME,
  PROVINCE_STATE_REQUIRED,
  ZIP_POSTAL_CODE_REQUIRED,
} from 'apps/ppd/constants';

const stepOneValidationSchema = yup.object({
  // check with BA for length - registeredBusinessName
  registeredBusinessName: yup
    .string()
    .max(50, INVALID_BUSINESS_NAME)
    .required(BUSINESS_NAME_REQUIRED),
  addressLine: yup.string().required(ADDRESS_LINE_REQUIRED),
  country: yup.string().required(COUNTRY_REQUIRED),
  provinceState: yup.string().required(PROVINCE_STATE_REQUIRED),
  city: yup.string().required(CITY_REQUIRED),
  zipPostalCode: yup.string().required(ZIP_POSTAL_CODE_REQUIRED),
  serviceProvidedIn: yup
    .array()
    .of(yup.string())
    .min(1, 'Select at least one country')
    .required('Service Provided In is required'),
  businessAssociationNumber: yup
    .string()
    .required('Business Association Number is required'),
});

export default stepOneValidationSchema;
