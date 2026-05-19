/* eslint-disable no-useless-escape */
import moment from 'moment';
import * as yup from 'yup';

const LIVESTOCK_PRICE_PER_HEAD_MAX = (() => {
  const parsed = Number(process.env.NEXT_PUBLIC_LIVESTOCK_PRICE_PER_HEAD_MAX);
  if (Number.isFinite(parsed) && parsed > 0) {
    return parsed;
  }
  return 1000000;
})();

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
  imageVideos: yup
    .array()
    .max(10, 'You can upload a maximum of 10 images'),
  selectedProductType: yup.string().default('Agricultural'),
  unitType: yup.string().when('selectedProductType', {
    is: (value) => value !== 'Livestock',
    then: (schema) => schema.required('Unit is required'),
    otherwise: (schema) => schema.notRequired(),
  }),
  availableQuantity: yup.number().when('selectedProductType', {
    is: (value) => value !== 'Livestock',
    then: (schema) =>
      schema
        .typeError('Available quantity is required')
        .min(1, 'Available quantity must be at least 1')
        .required('Available quantity is required'),
    otherwise: (schema) => schema.notRequired(),
  }),
  actualPrice: yup.number().when('selectedProductType', {
    is: (value) => value !== 'Livestock',
    then: (schema) =>
      schema
        .typeError('Actual price is required')
        .min(0.1, 'Actual price cannot be zero')
        .required('Actual price is required'),
    otherwise: (schema) => schema.notRequired(),
  }),
  minQuantity: yup.number().when('selectedProductType', {
    is: (value) => value !== 'Livestock',
    then: (schema) =>
      schema
        .typeError('Minimum quantity is required')
        .min(0.1, 'Minimum quantity cannot be zero')
        .required('Minimum quantity is required'),
    otherwise: (schema) => schema.notRequired(),
  }),
  livestockMinHeadcountPerOrder: yup.number().when('selectedProductType', {
    is: 'Livestock',
    then: (schema) =>
      schema
        .typeError('Minimum Headcount Per Order is required')
        .integer('Minimum Headcount Per Order must be a whole number')
        .min(1, 'Minimum Headcount Per Order must be at least 1')
        .required('Minimum Headcount Per Order is required'),
    otherwise: (schema) => schema.notRequired(),
  }),
  livestockPricePerHead: yup.number().when('selectedProductType', {
    is: 'Livestock',
    then: (schema) =>
      schema
        .typeError('Price Per Head is required')
        .min(1, 'Price Per Head must be at least 1')
        .max(
          LIVESTOCK_PRICE_PER_HEAD_MAX,
          `Price Per Head cannot exceed ${LIVESTOCK_PRICE_PER_HEAD_MAX}`
        )
        .required('Price Per Head is required'),
    otherwise: (schema) => schema.notRequired(),
  }),
  livestockDiscountedPricePerHead: yup
    .number()
    .transform((value, originalValue) =>
      originalValue === '' || originalValue === null ? undefined : value
    )
    .nullable()
    .when(['selectedProductType', 'livestockPricePerHead'], {
      is: (selectedProductType) => selectedProductType === 'Livestock',
      then: (schema) =>
        schema
          .min(1, 'Discounted Price Per Head must be at least 1')
          .test(
            'less-than-price-per-head',
            'Discounted Price Per Head must be less than Price Per Head',
            function (value) {
              if (value === undefined || value === null) return true;
              const pricePerHead = Number(this.parent.livestockPricePerHead);
              if (!Number.isFinite(pricePerHead)) return true;
              return value < pricePerHead;
            }
          ),
      otherwise: (schema) => schema.notRequired(),
    }),
  healthVaccinationStatus: yup.string().when('selectedProductType', {
    is: 'Livestock',
    then: (schema) => schema.required('Vaccination Status is required'),
    otherwise: (schema) => schema.notRequired(),
  }),
  healthLastVetCheckDate: yup.string().when('selectedProductType', {
    is: 'Livestock',
    then: (schema) =>
      schema
        .required('Last Vet Check Date is required')
        .test(
          'last-vet-check-not-future',
          'Last Vet Check Date cannot be in the future',
          function (value) {
            if (!value) return true;
            const selectedDate = moment(value).startOf('day');
            const today = moment().startOf('day');
            return !selectedDate.isAfter(today);
          }
        ),
    otherwise: (schema) => schema.notRequired(),
  }),
  healthConditionDescription: yup.string().when('selectedProductType', {
    is: 'Livestock',
    then: (schema) =>
      schema
        .trim()
        .max(1000, 'Health Condition Description cannot exceed 1000 characters')
        .required('Health Condition Description is required'),
    otherwise: (schema) => schema.notRequired(),
  }),
  healthCertificates: yup.array().when('selectedProductType', {
    is: 'Livestock',
    then: (schema) =>
      schema
        .min(1, 'At least one health certificate is required')
        .max(5, 'You can upload a maximum of 5 health certificates')
        .required('At least one health certificate is required'),
    otherwise: (schema) => schema.notRequired(),
  }),
  livestockPickupStartDate: yup.string().when('selectedProductType', {
    is: 'Livestock',
    then: (schema) =>
      schema
        .required('Pickup window start date is required')
        .test(
          'pickup-start-not-past',
          'Pickup window start date cannot be in the past',
          function (value) {
            if (!value) return true;
            const selectedDate = moment(value).startOf('day');
            const today = moment().startOf('day');
            return !selectedDate.isBefore(today);
          }
        ),
    otherwise: (schema) => schema.notRequired(),
  }),
  livestockPickupEndDate: yup.string().when(
    ['selectedProductType', 'livestockPickupStartDate'],
    {
      is: (selectedProductType) => selectedProductType === 'Livestock',
      then: (schema) =>
        schema
          .required('Pickup window end date is required')
          .test(
            'pickup-end-after-start',
            'Pickup window end date cannot be before start date',
            function (value) {
              if (!value) return true;
              const { livestockPickupStartDate } = this.parent;
              if (!livestockPickupStartDate) return true;
              const startDate = moment(livestockPickupStartDate).startOf('day');
              const endDate = moment(value).startOf('day');
              return !endDate.isBefore(startDate);
            }
          ),
      otherwise: (schema) => schema.notRequired(),
    }
  ),
  livestockLoadingFacilityAvailable: yup.string().when('selectedProductType', {
    is: 'Livestock',
    then: (schema) => schema.required('Loading Facility availability is required'),
    otherwise: (schema) => schema.notRequired(),
  }),
  livestockSpecialHandlingInstructions: yup.string().when('selectedProductType', {
    is: 'Livestock',
    then: (schema) =>
      schema.max(1000, 'Special Handling Instructions cannot exceed 1000 characters'),
    otherwise: (schema) => schema.notRequired(),
  }),
  livestockHealthStatusConfirmation: yup.boolean().when('selectedProductType', {
    is: 'Livestock',
    then: (schema) =>
      schema.oneOf([true], 'Please confirm the health status declaration'),
    otherwise: (schema) => schema.notRequired(),
  }),
  minDuration: yup.number().when('selectedProductType', {
    is: (selectedProductType) => selectedProductType !== 'Livestock',
    then: (schema) =>
      schema
        .required('Required')
        .min(1, 'The hours should be at least 1')
        .max(999, 'The hours should be below 999'),
    otherwise: (schema) => schema.notRequired(),
  }),
  maxDuration: yup.number().when('selectedProductType', {
    is: (selectedProductType) => selectedProductType !== 'Livestock',
    then: (schema) =>
      schema
        .required('Required')
        .min(1, 'The hours should be at least 1')
        .max(999, 'The hours should be below 999'),
    otherwise: (schema) => schema.notRequired(),
  }),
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
