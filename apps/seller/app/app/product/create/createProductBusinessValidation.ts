// Helper functions
const trim = (value: unknown): string => String(value || '').trim();

const parseLocalDate = (dateValue: string): Date | null => {
  const normalizedDateValue = dateValue.includes('T')
    ? dateValue
    : `${dateValue}T00:00:00`;
  const parsed = new Date(normalizedDateValue);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const getToday = (): Date => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};

const isValidDecimal = (value: string, maxDecimals = 2): boolean => {
  // pattern is built from a numeric constant (maxDecimals), not user input
  // nosemgrep: javascript.lang.security.audit.detect-non-literal-regexp.detect-non-literal-regexp
  return new RegExp(`^\\d+(\\.\\d{1,${maxDecimals}})?$`).test(value);
};

const parseNumericValue = (value: unknown): number => {
  return Number(String(value || '').trim());
};

const hasValue = (value: unknown): boolean => {
  return trim(value).length > 0;
};

// Error state initialization
export const CREATE_PRODUCT_ERROR_STATE = {
  manufacturerDate: '',
  expiryDate: '',
  productKeywords: '',
  discountedPrice: '',
  quantity: '',
  attribute: '',
  value: '',
  storageType: '',
  livestockHeadcount: '',
  livestockAverageWeight: '',
  livestockAge: '',
  livestockGender: '',
  healthVaccinationStatus: '',
  healthLastVetCheckDate: '',
  healthConditionDescription: '',
  healthCertificates: '',
  livestockMinHeadcountPerOrder: '',
  livestockPricePerHead: '',
  livestockDiscountedPricePerHead: '',
  livestockPickupStartDate: '',
  livestockPickupEndDate: '',
  livestockLoadingFacilityAvailable: '',
  livestockHoldingPenAvailable: '',
  livestockSpecialHandlingInstructions: '',
  livestockHealthStatusConfirmation: '',
};

type ValidateBusinessRulesParams = {
  attributes: any[];
  formData: any;
  isLivestockSelected: boolean;
  keywordsData: string[];
  livestockHeadcountMax: number;
  livestockWeightMin: number;
  livestockWeightMax: number;
  livestockPricePerHeadMax: number;
  maxHealthCertificates: number;
  livestockAgeRange: {
    Months: { min: number; max: number };
    Years: { min: number; max: number };
  };
};

// Find attribute helper
const findAttribute = (attributes: any[], label: string) =>
  attributes.find((attr) => attr.label === label);

// Validate agricultural product fields
const validateAgriculturalFields = (
  formData: any,
  attributes: any[],
  errors: typeof CREATE_PRODUCT_ERROR_STATE,
  keywordsData: string[]
): typeof CREATE_PRODUCT_ERROR_STATE => {
  const manufacturedDate = findAttribute(attributes, 'manufacturerDate');
  const expiryDate = findAttribute(attributes, 'expiryDate');
  const storageTypeAttr = findAttribute(attributes, 'storageTypeId');

  if (!hasValue(manufacturedDate?.value)) {
    errors.manufacturerDate = 'Manufactured Date is required';
  }

  if (!hasValue(storageTypeAttr?.value)) {
    errors.storageType = 'Storage Type is required';
  }

  const discountedPrice = parseNumericValue(formData?.discountedPrice);
  const actualPrice = parseNumericValue(formData?.actualPrice);

  if (discountedPrice > 0 && discountedPrice > actualPrice) {
    errors.discountedPrice = "Discounted Price can't be greater than actual price";
  }

  const minQty = parseInt(trim(formData?.minQuantity));
  const availableQty = parseInt(trim(formData?.availableQuantity));

  if (minQty > availableQty) {
    errors.quantity = "Minimum quantity can't be greater than available quantity";
  }

  if (!hasValue(expiryDate?.value)) {
    errors.expiryDate = 'Expiry Date is required';
  } else if (hasValue(manufacturedDate?.value) && hasValue(expiryDate?.value)) {
    const mfgDate = new Date(manufacturedDate.value);
    const expDate = new Date(expiryDate.value);
    if (expDate <= mfgDate) {
      errors.expiryDate = 'Expiry Date must be at least 1 day after Manufacture Date';
    }
  }

  if (!keywordsData || keywordsData.length === 0) {
    errors.productKeywords = 'Product Keywords are required';
  } else if (!keywordsData.every((kw: any) => /^[a-zA-Z0-9,\s]*$/.test(kw))) {
    errors.productKeywords = 'Product Keywords can only contain text or numbers.';
  } else if (keywordsData.length > 10) {
    errors.productKeywords = 'You can enter a maximum of 10 keywords.';
  } else if (keywordsData.some((kw: any) => kw.length > 50)) {
    errors.productKeywords = 'Each keyword can be a maximum of 50 characters.';
  }

  return errors;
};

// Validate livestock headcount
const validateLivestockHeadcount = (
  formData: any,
  errors: typeof CREATE_PRODUCT_ERROR_STATE,
  maxValue: number
) => {
  const headcountRaw = trim(formData?.livestockHeadcount);
  const headcountValue = parseNumericValue(headcountRaw);

  if (!headcountRaw) {
    errors.livestockHeadcount = 'Total Headcount Available is required';
  } else if (!Number.isInteger(headcountValue)) {
    errors.livestockHeadcount = 'Total Headcount Available must be a whole number';
  } else if (headcountValue < 1) {
    errors.livestockHeadcount = 'Total Headcount Available must be at least 1';
  } else if (headcountValue > maxValue) {
    errors.livestockHeadcount = `Total Headcount Available cannot exceed ${maxValue}`;
  }
};

// Validate livestock average weight
const validateLivestockWeight = (
  formData: any,
  errors: typeof CREATE_PRODUCT_ERROR_STATE,
  minWeight: number,
  maxWeight: number
) => {
  const weightRaw = trim(formData?.livestockAverageWeight);
  const weightValue = parseNumericValue(weightRaw);

  if (!weightRaw) {
    errors.livestockAverageWeight = 'Average Weight is required';
  } else if (!isValidDecimal(weightRaw)) {
    errors.livestockAverageWeight = 'Average Weight can have up to 2 decimal places';
  } else if (weightValue < minWeight) {
    errors.livestockAverageWeight = `Average Weight must be at least ${minWeight} kg`;
  } else if (weightValue > maxWeight) {
    errors.livestockAverageWeight = `Average Weight cannot exceed ${maxWeight} kg`;
  }
};

// Validate livestock age
const validateLivestockAge = (
  formData: any,
  errors: typeof CREATE_PRODUCT_ERROR_STATE,
  ageRange: { Months: { min: number; max: number }; Years: { min: number; max: number } }
) => {
  const ageRaw = trim(formData?.livestockAge);
  const ageValue = parseNumericValue(ageRaw);
  const ageUnit = formData?.livestockAgeUnit === 'Months' ? 'Months' : 'Years';
  const range = ageRange[ageUnit];

  if (!ageRaw) {
    errors.livestockAge = 'Age is required';
  } else if (!isValidDecimal(ageRaw)) {
    errors.livestockAge = 'Age can have up to 2 decimal places';
  } else if (ageValue < range.min || ageValue > range.max) {
    errors.livestockAge = `Age in ${ageUnit} must be between ${range.min} and ${range.max}`;
  }
};

// Validate price per head
const validatePricePerHead = (
  formData: any,
  errors: typeof CREATE_PRODUCT_ERROR_STATE,
  maxPrice: number
) => {
  const priceRaw = trim(formData?.livestockPricePerHead);
  const priceValue = parseNumericValue(priceRaw);

  if (!priceRaw) {
    errors.livestockPricePerHead = 'Price Per Head is required';
  } else if (!isValidDecimal(priceRaw)) {
    errors.livestockPricePerHead = 'Price Per Head can have up to 2 decimal places';
  } else if (priceValue < 1) {
    errors.livestockPricePerHead = 'Price Per Head must be at least 1';
  } else if (priceValue > maxPrice) {
    errors.livestockPricePerHead = `Price Per Head cannot exceed ${maxPrice}`;
  }
};

// Validate discounted price per head
const validateDiscountedPricePerHead = (
  formData: any,
  errors: typeof CREATE_PRODUCT_ERROR_STATE
) => {
  const priceRaw = trim(formData?.livestockPricePerHead);
  const discountedPriceRaw = trim(formData?.livestockDiscountedPricePerHead);
  const discountedPriceValue = parseNumericValue(discountedPriceRaw);

  if (discountedPriceRaw) {
    if (!isValidDecimal(discountedPriceRaw)) {
      errors.livestockDiscountedPricePerHead = 'Discounted Price Per Head can have up to 2 decimal places';
    } else if (discountedPriceValue < 1) {
      errors.livestockDiscountedPricePerHead = 'Discounted Price Per Head must be at least 1';
    } else if (priceRaw && discountedPriceValue >= parseNumericValue(priceRaw)) {
      errors.livestockDiscountedPricePerHead = 'Discounted Price Per Head must be less than Price Per Head';
    }
  }
};

// Validate pickup dates
// Pickup window dates replaced by expected pick up duration (min/maxDuration) for Livestock
// const validatePickupDates = (
//   formData: any,
//   errors: typeof CREATE_PRODUCT_ERROR_STATE
// ) => {
//   const pickupStartRaw = trim(formData?.livestockPickupStartDate);
//   const pickupEndRaw = trim(formData?.livestockPickupEndDate);
//   const today = getToday();

//   if (!pickupStartRaw) {
//     errors.livestockPickupStartDate = 'Pickup window start date is required';
//   } else {
//     const pickupStartDate = parseLocalDate(pickupStartRaw);
//     if (!pickupStartDate) {
//       errors.livestockPickupStartDate = 'Please select a valid pickup window start date';
//     } else if (pickupStartDate < today) {
//       errors.livestockPickupStartDate = 'Pickup window start date cannot be in the past';
//     }
//   }

//   if (!pickupEndRaw) {
//     errors.livestockPickupEndDate = 'Pickup window end date is required';
//   } else {
//     const pickupEndDate = parseLocalDate(pickupEndRaw);
//     if (!pickupEndDate) {
//       errors.livestockPickupEndDate = 'Please select a valid pickup window end date';
//     } else if (pickupStartRaw) {
//       const pickupStartDate = parseLocalDate(pickupStartRaw);
//       if (pickupStartDate && pickupEndDate < pickupStartDate) {
//         errors.livestockPickupEndDate = 'Pickup window end date cannot be before start date';
//       }
//     }
//   }
// };

// Validate min headcount per order
const validateMinHeadcountPerOrder = (
  formData: any,
  errors: typeof CREATE_PRODUCT_ERROR_STATE
) => {
  const minHeadcountRaw = trim(formData?.livestockMinHeadcountPerOrder);
  const minHeadcountValue = parseNumericValue(minHeadcountRaw);
  const headcountValue = parseNumericValue(formData?.livestockHeadcount);

  if (!minHeadcountRaw) {
    errors.livestockMinHeadcountPerOrder = 'Minimum Headcount Per Order is required';
  } else if (!Number.isInteger(minHeadcountValue)) {
    errors.livestockMinHeadcountPerOrder = 'Minimum Headcount Per Order must be a whole number';
  } else if (minHeadcountValue < 1) {
    errors.livestockMinHeadcountPerOrder = 'Minimum Headcount Per Order must be at least 1';
  } else if (Number.isFinite(headcountValue) && minHeadcountValue > headcountValue) {
    errors.livestockMinHeadcountPerOrder = "Minimum Headcount Per Order can't be greater than Total Headcount Available";
  }
};

// Validate health check date
const validateHealthCheckDate = (
  formData: any,
  errors: typeof CREATE_PRODUCT_ERROR_STATE
) => {
  const vetCheckDateRaw = trim(formData?.healthLastVetCheckDate);
  const today = getToday();

  if (!vetCheckDateRaw) {
    errors.healthLastVetCheckDate = 'Last Vet Check Date is required';
  } else {
    const vetCheckDate = parseLocalDate(vetCheckDateRaw);
    if (!vetCheckDate) {
      errors.healthLastVetCheckDate = 'Please enter a valid Last Vet Check Date';
    } else if (vetCheckDate > today) {
      errors.healthLastVetCheckDate = 'Last Vet Check Date cannot be in the future';
    }
  }
};

// Validate livestock product fields
const validateLivestockFields = (
  formData: any,
  errors: typeof CREATE_PRODUCT_ERROR_STATE,
  params: ValidateBusinessRulesParams
) => {
  // Headcount
  validateLivestockHeadcount(formData, errors, params.livestockHeadcountMax);

  // Weight
  validateLivestockWeight(formData, errors, params.livestockWeightMin, params.livestockWeightMax);

  // Age
  validateLivestockAge(formData, errors, params.livestockAgeRange);

  // Gender
  if (!formData?.livestockGender) {
    errors.livestockGender = 'Gender is required';
  }

  // Health vaccination status
  if (!formData?.healthVaccinationStatus) {
    errors.healthVaccinationStatus = 'Vaccination Status is required';
  }

  // Health check date
  validateHealthCheckDate(formData, errors);

  // Health condition description
  const healthDescription = trim(formData?.healthConditionDescription);
  if (!healthDescription) {
    errors.healthConditionDescription = 'Health Condition Description is required';
  } else if (healthDescription.length > 1000) {
    errors.healthConditionDescription = 'Health Condition Description cannot exceed 1000 characters';
  }

  // Health certificates
  if (!formData?.healthCertificates?.length) {
    errors.healthCertificates = 'At least one health certificate is required';
  } else if (formData.healthCertificates.length > params.maxHealthCertificates) {
    errors.healthCertificates = `You can upload a maximum of ${params.maxHealthCertificates} health certificates`;
  }

  // Min headcount per order
  validateMinHeadcountPerOrder(formData, errors);

  // Price per head
  validatePricePerHead(formData, errors, params.livestockPricePerHeadMax);

  // Discounted price per head
  validateDiscountedPricePerHead(formData, errors);

  // Pickup dates — replaced by expected pick up duration (Hours)
  // validatePickupDates(formData, errors);

  // Loading facility
  if (!formData?.livestockLoadingFacilityAvailable) {
    errors.livestockLoadingFacilityAvailable = 'Loading Facility availability is required';
  }

  // Special handling instructions
  const specialInstructions = trim(formData?.livestockSpecialHandlingInstructions);
  if (specialInstructions.length > 1000) {
    errors.livestockSpecialHandlingInstructions = 'Special Handling Instructions cannot exceed 1000 characters';
  }

  // Health status confirmation
  if (!formData?.livestockHealthStatusConfirmation) {
    errors.livestockHealthStatusConfirmation = 'Please confirm the health status declaration';
  }
};

export const validateCreateProductBusinessRules = ({
  attributes,
  formData,
  isLivestockSelected,
  keywordsData,
  livestockHeadcountMax,
  livestockWeightMin,
  livestockWeightMax,
  livestockPricePerHeadMax,
  maxHealthCertificates,
  livestockAgeRange,
}: ValidateBusinessRulesParams) => {
  const errors = { ...CREATE_PRODUCT_ERROR_STATE };

  if (!isLivestockSelected) {
    validateAgriculturalFields(formData, attributes, errors, keywordsData);
  } else {
    validateLivestockFields(formData, errors, {
      attributes,
      formData,
      isLivestockSelected,
      keywordsData,
      livestockHeadcountMax,
      livestockWeightMin,
      livestockWeightMax,
      livestockPricePerHeadMax,
      maxHealthCertificates,
      livestockAgeRange,
    });
  }

  return errors;
};

export const hasCreateProductBusinessErrors = (errors: Record<string, string>) =>
  Object.values(errors).some(Boolean);
