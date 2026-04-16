/* eslint-disable no-useless-escape */
import moment from 'moment';
import * as yup from 'yup';

const createProductValidation = yup.object({
  listingType: yup
    .string()
    .oneOf(['current', 'future'], 'Listing Type is required')
    .required('Listing Type is required'),
  productName: yup
    .string()
    .max(50, 'Must be of maximum 50 letters')
    .matches(
      /^(?=.*[a-zA-Z])[a-zA-Z0-9 ]*$/,
      'Product name can only contain alphanumeric characters'
    )
    .trim()
    .required('Product Name is required'),
  category: yup.string(),
  // .required('Category is required'),
  subCategory: yup.string(),
  // .required('Sub Category is required'),
  farmName: yup.string().required('Farm Name is required'),
  description: yup
    .string()
    .max(5000, 'Must be of maximum 5000 letters')
    .trim()
    .required('Description is required'),
  productImage: yup.mixed().required('Image is required'),
  unitType: yup.string().required('Unit is required'),
  availableQuantity: yup
    .number()
    .min(1, 'Available quantity must be at least 1')
    .required('Available quantity is required'),
  actualPrice: yup
    .number()
    .min(0.1, 'Actual price cannot be zero')
    .required('Actual price is required'),
  minQuantity: yup
    .number()
    .min(0.1, 'Minimum quantity cannot be zero')
    .required('Minimum quantity is required'),
  minDuration: yup
    .number()
    .required('Required')
    .min(1, 'The hours should be at least 1')
    .max(999, 'The hours should be below 999'),
  maxDuration: yup
    .number()
    .required('Required')
    .min(1, 'The hours should be at least 1')
    .max(999, 'The hours should be below 999'),
  // sample product
  sampleAvailability: yup.boolean(),
  samplePricePerPiece: yup.number().when('sampleAvailability', {
    is: true,
    then: (schema) =>
      schema
        .required('Sample price is required')
        .min(0.01, 'Price must be greater than 0'),
    otherwise: (schema) => schema.notRequired(),
  }),

  sampleUnit: yup.string().when('sampleAvailability', {
    is: true,
    then: (schema) => schema.required('Sample unit is required'),
    otherwise: (schema) => schema.notRequired(),
  }),

  sampleQuantityMax: yup.number().when('sampleAvailability', {
    is: true,
    then: (schema) =>
      schema
        .required('Maximum order quantity is required')
        .min(1, 'Quantity must be at least 1')
        .integer('Only integer values are allowed'),
    otherwise: (schema) => schema.notRequired(),
  }),

  sampleDescription: yup.string().when('sampleAvailability', {
    is: true,
    then: (schema) =>
      schema
        .max(256, 'Must be of maximum 256 letters')
        .trim()
        .required('Description is required'),
    otherwise: (schema) => schema.notRequired(),
  }),

  futureStartDate: yup.string().when("listingType", {
    is: "future",
    then: schema => schema.required("Start date is required"),
    otherwise: schema => schema.notRequired(),
  }),

  futureEndDate: yup.string().when("listingType", {
    is: "future",
    then: schema =>
      schema
        .required("End date is required")
        .test(
          "max-30-days",
          "Date range cannot exceed 30 days",
          function (value) {
            const { futureStartDate } = this.parent;
            if (!futureStartDate || !value) return true;
            const start = moment(futureStartDate);
            const end = moment(value);
            return end.diff(start, "days") <= 30;
          }
        ),
    otherwise: schema => schema.notRequired(),
  }),
});

export default createProductValidation;
