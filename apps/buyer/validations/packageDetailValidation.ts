import * as yup from 'yup';

import {
  ADDITIONAL_MEASURES_REQUIRED,
  CI_MARKS_REQUIRED,
  COMMODITY_DESCRIPTION_REQUIRED,
  COMMODITY_NAME_REQUIRED,
  COMMODITY_QUANTITY_REQUIRED,
  COMMODITY_WEIGHT_REQUIRED,
  COUNTRY_MANUFACTURE_REQUIRED,
  CUSTOM_VALUE_REQUIRED,
  HARMONIZED_CODE_REQUIRED,
  MAX_COMMODITY_QUANTITY,
  MAX_COMMODITY_WEIGHT,
  MAX_NUMBER_OF_PIECES,
  NUMBER_OF_PIECES_REQUIRED,
  ORIGIN_CRITERION_REQUIRED,
  PART_NUMBER_REQUIRED,
  PURPOSE_REQUIRED,
  QUANTITY_UNIT_REQUIRED,
  TOTAL_CUSTOM_VALUE_REQUIRED,
  UNIT_PRICE_REQUIRED,
  VALID_CI_MARKS,
  VALID_COMMODITY_DESCRIPTION,
  VALID_HARMONIZED_CODE,
  VALID_TOTAL_CUSTOM_VALUE,
  WEIGHT_UNIT_REQUIRED,
} from '../constants/error_constants';
// import { EMAIL_REGEX } from '../constants/regex';

const packageDetailValidationSchema = yup.object({
  unitPrice: yup.number().required(UNIT_PRICE_REQUIRED),
  additionalMeasures: yup.string().required(ADDITIONAL_MEASURES_REQUIRED),
  numberOfPieces: yup
    .number()
    .max(999999, MAX_NUMBER_OF_PIECES)
    .required(NUMBER_OF_PIECES_REQUIRED),
  quantity: yup.number().max(999999, MAX_COMMODITY_QUANTITY).required(COMMODITY_QUANTITY_REQUIRED),
  quantityUnits: yup.string().required(QUANTITY_UNIT_REQUIRED),
  customsValue: yup.number().required(CUSTOM_VALUE_REQUIRED),
  countryOfManufacture: yup.string().required(COUNTRY_MANUFACTURE_REQUIRED),
  cIMarksAndNumbers: yup.string().max(150, VALID_CI_MARKS).required(CI_MARKS_REQUIRED),
  harmonizedCode: yup.string().max(50, VALID_HARMONIZED_CODE).required(HARMONIZED_CODE_REQUIRED),
  description: yup.string().max(1000, VALID_COMMODITY_DESCRIPTION).required(COMMODITY_DESCRIPTION_REQUIRED),
  name: yup.string().required(COMMODITY_NAME_REQUIRED),
  weight: yup.number().max(999999, MAX_COMMODITY_WEIGHT).required(COMMODITY_WEIGHT_REQUIRED),
  weightUnit: yup.string().required(WEIGHT_UNIT_REQUIRED),
  partNumber: yup.string().required(PART_NUMBER_REQUIRED),
  purpose: yup.string().required(PURPOSE_REQUIRED),
  originCriterion: yup.string().required(ORIGIN_CRITERION_REQUIRED),
  totalCustomsValue: yup.number().max(999999, VALID_TOTAL_CUSTOM_VALUE ).required(TOTAL_CUSTOM_VALUE_REQUIRED),
});

export default packageDetailValidationSchema;
