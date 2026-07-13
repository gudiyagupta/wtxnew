import { normalizeUnitType } from '@wtx/helper';

type ProductTypeOption = {
  label: string;
  value: string;
};

type MapProductDetailsToFormDataParams = {
  productDetails: any;
  currentFormData: any;
  currentAttributes: any[];
  productTypeOptions: ProductTypeOption[];
  livestockWeightUnitOptions: string[];
  livestockAgeUnitOptions: string[];
};

const LIVESTOCK_GENDER_OPTIONS = ['Male', 'Female', 'Mixed'];
const LIVESTOCK_INTENDED_USE_OPTIONS = ['Meat', 'Dairy', 'Breeding', 'Draft'];

const toTitleCase = (value: any) => {
  const normalized = String(value || '').trim().toLowerCase();
  if (!normalized) return '';
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
};

const normalizeLivestockGender = (value: any) => {
  const normalized = toTitleCase(value);
  return LIVESTOCK_GENDER_OPTIONS.includes(normalized) ? normalized : '';
};

const normalizeLivestockAgeUnit = (
  value: any,
  livestockAgeUnitOptions: string[]
) => {
  const normalized = String(value || '').trim().toLowerCase();
  if (normalized === 'months' || normalized === 'month') {
    return 'Months';
  }
  if (normalized === 'years' || normalized === 'year') {
    return 'Years';
  }
  return livestockAgeUnitOptions[0];
};

const normalizeLivestockIntendedUse = (values: any[]) => {
  if (!Array.isArray(values)) return [];
  return values
    .map((item) => toTitleCase(item))
    .filter((item) => LIVESTOCK_INTENDED_USE_OPTIONS.includes(item));
};

const resolveYesNo = (value: any) => {
  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No';
  }
  return value || '';
};

const resolveLivestockIntendedUse = (
  livestockDetails: any,
  productAttributes: Record<string, any>
) => {
  let parsedCustomAttributesLivestock: any = null;
  if (typeof productAttributes?.customAttributes === 'string') {
    try {
      const parsed = JSON.parse(productAttributes.customAttributes);
      parsedCustomAttributesLivestock = parsed?.livestock || null;
    } catch (_error) {}
  }

  if (Array.isArray(livestockDetails?.intendedUse)) {
    return normalizeLivestockIntendedUse(livestockDetails.intendedUse);
  }
  if (Array.isArray(parsedCustomAttributesLivestock?.intendedUse)) {
    return normalizeLivestockIntendedUse(
      parsedCustomAttributesLivestock.intendedUse
    );
  }
  if (Array.isArray(productAttributes?.livestockIntendedUse)) {
    return normalizeLivestockIntendedUse(productAttributes.livestockIntendedUse);
  }
  if (typeof productAttributes?.livestockIntendedUse === 'string') {
    return normalizeLivestockIntendedUse(
      productAttributes.livestockIntendedUse
      .split(',')
      .map((item: string) => item.trim())
      .filter(Boolean)
    );
  }
  return [];
};

export const mapProductDetailsToFormData = ({
  productDetails,
  currentFormData,
  currentAttributes,
  productTypeOptions,
  livestockWeightUnitOptions,
  livestockAgeUnitOptions,
}: MapProductDetailsToFormDataParams) => {
  const res = productDetails || {};
  const livestockDetails = res?.livestockAttributes || {};
  const productAttributes = res?.attributes || {};

  const nextFormData = {
    ...currentFormData,
    selectedProductType:
      (res?.productType || productAttributes?.productType) ===
      productTypeOptions[1].value
        ? productTypeOptions[1].value
        : productTypeOptions[0].value,
    livestockHeadcount:
      res?.stock || productAttributes?.livestockHeadcount || '',
    livestockAverageWeight:
      livestockDetails?.averageWeightKg ??
      productAttributes?.livestockAverageWeight ??
      '',
    livestockAverageWeightUnit:
      productAttributes?.livestockAverageWeightUnit ||
      livestockWeightUnitOptions[0],
    livestockAge:
      livestockDetails?.age ?? productAttributes?.livestockAge ?? '',
    livestockAgeUnit:
      normalizeLivestockAgeUnit(
        livestockDetails?.ageUnit || productAttributes?.livestockAgeUnit,
        livestockAgeUnitOptions
      ),
    livestockGender:
      normalizeLivestockGender(
        livestockDetails?.gender || productAttributes?.livestockGender
      ),
    livestockIntendedUse: resolveLivestockIntendedUse(
      livestockDetails,
      productAttributes
    ),
    healthVaccinationStatus:
      livestockDetails?.vaccinationStatus ||
      productAttributes?.livestockVaccinationStatus ||
      '',
    healthLastVetCheckDate:
      livestockDetails?.lastVetCheckDate ||
      productAttributes?.livestockLastVetCheckDate ||
      '',
    healthConditionDescription:
      livestockDetails?.healthConditionDescription ||
      productAttributes?.livestockHealthConditionDescription ||
      '',
    healthCertificates: Array.isArray(livestockDetails?.healthCertificates)
      ? livestockDetails.healthCertificates
      : res?.documents
      ? res.documents
      : [],
    livestockPickupStartDate:
      livestockDetails?.pickupWindow?.startDate ||
      productAttributes?.livestockPickupStartDate ||
      '',
    livestockPickupEndDate:
      livestockDetails?.pickupWindow?.endDate ||
      productAttributes?.livestockPickupEndDate ||
      '',
    livestockMinHeadcountPerOrder: res?.minQuantity || '',
    livestockPricePerHead: res?.unitPrice || '',
    livestockDiscountedPricePerHead: res?.discountedPrice || '',
    livestockLoadingFacilityAvailable:
      resolveYesNo(livestockDetails?.loadingFacilityAvailable) ||
      productAttributes?.livestockLoadingFacilityAvailable ||
      '',
    livestockHoldingPenAvailable:
      resolveYesNo(livestockDetails?.holdingPenAvailable) ||
      productAttributes?.livestockHoldingPenAvailable ||
      '',
    livestockSpecialHandlingInstructions:
      livestockDetails?.specialHandlingInstructions ||
      productAttributes?.livestockSpecialHandlingInstructions ||
      '',
    livestockHealthStatusConfirmation:
      String(productAttributes?.livestockHealthStatusConfirmation) === 'true',
    productName: res?.productName,
    category: res?.productCategoryId || '',
    subCategory: res?.productSubCategoryId || '',
    farmName: res?.farmId,
    productImage: res?.image,
    minQuantity: res?.minQuantity,
    unit: res?.unitPrice,
    imageVideos: res?.images ? res.images : [],
    description: res?.description,
    unitType: normalizeUnitType(res?.unitType),
    availableQuantity: res?.stock,
    actualPrice: res?.unitPrice,
    discountedPrice: res?.discountedPrice,
    certificates: res?.documents ? res.documents : [],
    minDuration: res?.pickupTime?.minimum,
    maxDuration: res?.pickupTime?.maximum,
    sampleAvailability: res?.sampleAvailability || false,
    samplePricePerPiece: res?.samplePricePerPiece || '',
    sampleUnit: normalizeUnitType(res?.sampleUnit),
    sampleQuantityMax: res?.sampleQuantityMax || '',
    sampleDescription: res?.sampleDescription || '',
    listingType: res?.isFutureHarvest ? 'future' : 'current',
    futureStartDate: res?.futureHarvestDateRange?.startDate,
    futureEndDate: res?.futureHarvestDateRange?.endDate,
  };

  const updatedAttributes = (currentAttributes || []).map((attribute) => {
    const { label } = attribute;

    if (
      label === 'storageTypeId' ||
      Object.prototype.hasOwnProperty.call(productAttributes, label)
    ) {
      return {
        ...attribute,
        value:
          label === 'storageTypeId'
            ? productAttributes?.storageTypeId
              ? productAttributes.storageTypeId
              : ''
            : productAttributes[label],
      };
    }

    return attribute;
  });

  return {
    nextFormData,
    nextDateRange: {
      fromDate: res?.futureHarvestDateRange?.startDate,
      toDate: res?.futureHarvestDateRange?.endDate,
    },
    updatedAttributes,
    keywords: res?.keywords || [],
    originalProductName: res?.productName || '',
  };
};
