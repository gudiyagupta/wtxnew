/* eslint-disable no-useless-escape */
import * as yup from "yup";

import {
    COUNTRY_REQUIRED,
    ADDRESS_REQUIRED,
    STATE_REQUIRED,
    CITY_REQUIRED,
    PINCODE_REQUIRED,
} from "../constants/error_constants";

const addressMasterValidationSchema = yup.object({
    country: yup.string().required(COUNTRY_REQUIRED),
    address_line: yup.string().required(ADDRESS_REQUIRED),
    state: yup.string().required(STATE_REQUIRED),
    city: yup.string().required(CITY_REQUIRED),
    zip_code: yup.string().required(PINCODE_REQUIRED),
    country1: yup.string().required(COUNTRY_REQUIRED),
    address_line1: yup.string().required(ADDRESS_REQUIRED),
    state1: yup.string().required(STATE_REQUIRED),
    city1: yup.string().required(CITY_REQUIRED),
    zip_code1: yup.string().required(PINCODE_REQUIRED),
});

export default addressMasterValidationSchema;