import { normalizeUnitType } from '@wtx/helper';

type AttributeItem = {
  label: string;
  value: any;
};

type BuildCreateProductInputParams = {
  attributes: AttributeItem[];
  formData: any;
  isLivestockSelected: boolean;
  requestApproval: boolean;
  keywordsData: string[];
  dateRange: {
    fromDate: any;
    toDate: any;
  };
};

const parseNumeric = (value: any) => {
  const parsed = Number.parseFloat(String(value));
  return Number.isFinite(parsed) ? parsed : undefined;
};

const parseBooleanLike = (value: any) => {
  if (typeof value === 'boolean') return value;
  const normalized = String(value || '')
    .trim()
    .toLowerCase();
  if (normalized === 'yes' || normalized === 'true') return true;
  if (normalized === 'no' || normalized === 'false') return false;
  return undefined;
};

const normalizeMoney = (value: any, fallback = 0) => {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? Number(parsed.toFixed(2)) : fallback;
};

export const buildCreateProductInput = ({
  attributes,
  formData,
  isLivestockSelected,
  requestApproval,
  keywordsData,
  dateRange,
}: BuildCreateProductInputParams) => {
  const newData: Record<string, any> = {};
  attributes.forEach((attribute) => {
    const { label, value } = attribute;
    const normalizedValue = typeof value === 'string' ? value.trim() : value;
    if (normalizedValue !== undefined && normalizedValue !== '') {
      newData[label] = normalizedValue;
    }
  });
  newData.productType = formData?.selectedProductType || '';

  const livestockHealthCertificates = (formData?.healthCertificates || [])
    .filter((item: any) => item?.url)
    .map((item: any) => ({
      id: item?.id || item?.url || '',
      name: item?.name || '',
      type: item?.type || '',
      url: item?.url || '',
    }));

  const livestockAttributes = isLivestockSelected
    ? {
        averageWeightKg: parseNumeric(formData?.livestockAverageWeight),
        age: parseNumeric(formData?.livestockAge),
        ageUnit: formData?.livestockAgeUnit || '',
        gender: formData?.livestockGender || '',
        intendedUse: Array.isArray(formData?.livestockIntendedUse)
          ? formData.livestockIntendedUse.filter(Boolean)
          : [],
        vaccinationStatus: formData?.healthVaccinationStatus || '',
        lastVetCheckDate: formData?.healthLastVetCheckDate || '',
        healthConditionDescription: formData?.healthConditionDescription || '',
        healthCertificates: livestockHealthCertificates,
        loadingFacilityAvailable: parseBooleanLike(
          formData?.livestockLoadingFacilityAvailable
        ),
        holdingPenAvailable: parseBooleanLike(
          formData?.livestockHoldingPenAvailable
        ),
        pickupWindow: {
          startDate: formData?.livestockPickupStartDate || '',
          endDate: formData?.livestockPickupEndDate || '',
        },
        specialHandlingInstructions:
          formData?.livestockSpecialHandlingInstructions || '',
      }
    : undefined;

  const tradeUnitPrice = isLivestockSelected
    ? normalizeMoney(formData?.livestockPricePerHead)
    : normalizeMoney(formData?.actualPrice);
  const tradeDiscountedPrice = isLivestockSelected
    ? formData?.livestockDiscountedPricePerHead
      ? normalizeMoney(
          formData?.livestockDiscountedPricePerHead,
          tradeUnitPrice
        )
      : tradeUnitPrice
    : formData?.discountedPrice
    ? normalizeMoney(formData?.discountedPrice, tradeUnitPrice)
    : tradeUnitPrice;
  const tradeMinQuantity = isLivestockSelected
    ? parseInt(formData?.livestockMinHeadcountPerOrder)
    : parseInt(formData?.minQuantity);
  const tradeStock = isLivestockSelected
    ? parseInt(formData?.livestockHeadcount)
    : parseInt(formData?.availableQuantity);
  const tradeUnitType = isLivestockSelected
    ? 'head'
    : normalizeUnitType(formData?.unitType);
  const nonLivestockMinPickup = Number.parseInt(formData?.minDuration, 10);
  const nonLivestockMaxPickup = Number.parseInt(formData?.maxDuration, 10);
  const tradePickupTime = isLivestockSelected
    ? { minimum: 1, maximum: 1 }
    : {
        minimum: Number.isFinite(nonLivestockMinPickup)
          ? nonLivestockMinPickup
          : 1,
        maximum: Number.isFinite(nonLivestockMaxPickup)
          ? nonLivestockMaxPickup
          : 1,
      };

  return {
    productInfo: {
      productName: formData?.productName,
      ...(!requestApproval && {
        productSubCategoryId: formData?.subCategory || '',
      }),
      ...(!requestApproval && {
        productCategoryId: formData?.category || '',
      }),
      farmId: formData?.farmName,
      description: formData?.description,
      image: formData?.productImage,
      images: formData?.imageVideos,
    },
    tradeInfo: {
      documents: isLivestockSelected
        ? formData?.healthCertificates || []
        : formData?.certificates || [],
      unitPrice: tradeUnitPrice,
      discountedPrice: tradeDiscountedPrice,
      minQuantity: tradeMinQuantity,
      stock: tradeStock,
      ...(!isLivestockSelected && {
        unitType: tradeUnitType,
        pickupTime: tradePickupTime,
      }),
    },
    keySpecification: {
      ...newData,
      keywords: keywordsData,
      ...(isLivestockSelected ? { livestockAttributes } : {}),
    },
    sampleProductInfo: {
      sampleAvailability: formData?.sampleAvailability,
      ...(formData?.sampleAvailability && {
        samplePricePerPiece: Number(
          parseFloat(formData?.samplePricePerPiece)?.toFixed(2)
        ),
        sampleUnit: normalizeUnitType(formData?.sampleUnit),
        sampleQuantityMax: parseInt(formData?.sampleQuantityMax),
        sampleDescription: formData?.sampleDescription,
      }),
    },
    ...(formData?.listingType === 'future'
      ? {
          isFutureHarvest: true,
          futureHarvestStatus: 'pending',
          futureHarvestDateRange: {
            startDate: dateRange.fromDate,
            endDate: dateRange.toDate,
          },
        }
      : {
          isFutureHarvest: formData?.listingType === 'future',
        }),
  };
};
