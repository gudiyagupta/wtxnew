import * as yup from 'yup';

import {
  ADDITIONAL_MEASURES_REQUIRED,
  CI_MARKS_ERROR,
  CI_MARKS_REQUIRED,
  COMMODITY_DESCRIPTION_REQUIRED,
  COMMODITY_NAME_REQUIRED,
  COMMODITY_QUANTITY_REQUIRED,
  COMMODITY_WEIGHT_REQUIRED,
  COUNTRY_MANUFACTURE_REQUIRED,
  CUSTOM_VALUE_ERROR,
  CUSTOM_VALUE_REQUIRED,
  HARMONIZED_CODE_ERROR,
  HARMONIZED_CODE_REQUIRED,
  MAX_COMMODITY_NAME,
  MAX_COMMODITY_QUANTITY,
  MAX_COMMODITY_WEIGHT,
  MAX_CUSTOM_VALUE,
  MAX_NUMBER_OF_PIECES,
  MAX_PURPOSE,
  MAX_UNIT_PRICE,
  NUMBER_OF_PIECES_REQUIRED,
  ORIGIN_CRITERION_REQUIRED,
  PART_NUMBER_ERROR,
  PART_NUMBER_REQUIRED,
  PURPOSE_REQUIRED,
  QUANTITY_UNIT_REQUIRED,
  TOTAL_CUSTOM_VALUE_REQUIRED,
  UNIT_PRICE_ERROR,
  UNIT_PRICE_REQUIRED,
  VALID_CI_MARKS,
  VALID_COMMODITY_DESCRIPTION,
  VALID_HARMONIZED_CODE,
  VALID_PART_NUMBER,
  VALID_TOTAL_CUSTOM_VALUE,
  WEIGHT_UNIT_REQUIRED,
} from '../constants/error_constants';
// import { EMAIL_REGEX } from '../constants/regex';

const packageDetailValidationSchema = yup.object({
  unitPrice: yup
    .string()
    .matches(/^\d+$/, UNIT_PRICE_ERROR)
    .max(7, MAX_UNIT_PRICE)
    .required(UNIT_PRICE_REQUIRED),
  additionalMeasures: yup.string().required(ADDITIONAL_MEASURES_REQUIRED),
  numberOfPieces: yup
    .number()
    .max(999999, MAX_NUMBER_OF_PIECES)
    .required(NUMBER_OF_PIECES_REQUIRED),
  quantity: yup
    .number()
    .max(999999, MAX_COMMODITY_QUANTITY)
    .required(COMMODITY_QUANTITY_REQUIRED),
  quantityUnits: yup.string().required(QUANTITY_UNIT_REQUIRED),
  customsValue: yup
    .string()
    .matches(/^\d+$/, CUSTOM_VALUE_ERROR)
    .max(5, MAX_CUSTOM_VALUE)
    .required(CUSTOM_VALUE_REQUIRED),
  countryOfManufacture: yup.string().required(COUNTRY_MANUFACTURE_REQUIRED),
  cIMarksAndNumbers: yup
    .string()
    .matches(/^\d+$/, CI_MARKS_ERROR)
    .max(18, VALID_CI_MARKS)
    .required(CI_MARKS_REQUIRED),
  harmonizedCode: yup
    .string()
    .matches(/^\d+$/, HARMONIZED_CODE_ERROR)
    .max(14, VALID_HARMONIZED_CODE)
    .required(HARMONIZED_CODE_REQUIRED),
  description: yup
    .string()
    .max(1000, VALID_COMMODITY_DESCRIPTION)
    .required(COMMODITY_DESCRIPTION_REQUIRED),
  name: yup
    .string()
    .max(150, MAX_COMMODITY_NAME)
    .required(COMMODITY_NAME_REQUIRED),
  weight: yup
    .number()
    .max(999999, MAX_COMMODITY_WEIGHT)
    .required(COMMODITY_WEIGHT_REQUIRED),
  weightUnit: yup.string().required(WEIGHT_UNIT_REQUIRED),
  partNumber: yup
    .string()
    .matches(/^\d+$/, PART_NUMBER_ERROR)
    .max(18, VALID_PART_NUMBER)
    .required(PART_NUMBER_REQUIRED),
  purpose: yup.string().max(250, MAX_PURPOSE).required(PURPOSE_REQUIRED),
  originCriterion: yup.string().required(ORIGIN_CRITERION_REQUIRED),
  totalCustomsValue: yup
    .number()
    .max(999999, VALID_TOTAL_CUSTOM_VALUE)
    .required(TOTAL_CUSTOM_VALUE_REQUIRED),
});

export default packageDetailValidationSchema;
