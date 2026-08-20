import { normalizeUnitType } from '@wtx/helper';

type ProductTypeOption = {
  label: string;
  value: string;
};

type MapAiDataToFormDataParams = {
  aiData: any;
  currentFormData: any;
  productTypeOptions: ProductTypeOption[];
  livestockWeightUnitOptions: string[];
  livestockAgeUnitOptions: string[];
};

type MapAiAttributesParams = {
  attributes: any[];
  aiData: any;
  aiType: string;
};

export const mapAiDataToFormData = ({
  aiData,
  currentFormData,
  productTypeOptions,
  livestockWeightUnitOptions,
  livestockAgeUnitOptions,
}: MapAiDataToFormDataParams) => {
  const res = aiData || {};

  return {
    ...currentFormData,
    selectedProductType:
      String(res?.product_type).toLowerCase() ===
      String(productTypeOptions[1].value).toLowerCase()
        ? productTypeOptions[1].value
        : productTypeOptions[0].value,
    livestockHeadcount: res?.livestock_headcount || '',
    livestockAverageWeight: res?.livestock_average_weight || '',
    livestockAverageWeightUnit:
      res?.livestock_average_weight_unit || livestockWeightUnitOptions[0],
    livestockAge: res?.livestock_age || '',
    livestockAgeUnit: res?.livestock_age_unit || livestockAgeUnitOptions[0],
    livestockGender: res?.livestock_gender || '',
    livestockIntendedUse: Array.isArray(res?.livestock_intended_use)
      ? res?.livestock_intended_use
      : [],
    healthVaccinationStatus: res?.livestock_vaccination_status || '',
    healthLastVetCheckDate: res?.livestock_last_vet_check_date || '',
    healthConditionDescription:
      res?.livestock_health_condition_description || '',
    healthCertificates: Array.isArray(res?.health_certificates)
      ? res.health_certificates
      : [],
    livestockPickupStartDate: res?.livestock_pickup_start_date || '',
    livestockPickupEndDate: res?.livestock_pickup_end_date || '',
    livestockMinHeadcountPerOrder:
      res?.minimum_headcount_per_order || res?.min_quantity || '',
    livestockPricePerHead: res?.price_per_head || res?.actual_price || '',
    livestockDiscountedPricePerHead:
      res?.discounted_price_per_head || res?.discounted_price || '',
    livestockLoadingFacilityAvailable:
      res?.livestock_loading_facility_available || '',
    livestockHoldingPenAvailable: res?.livestock_holding_pen_available || '',
    livestockSpecialHandlingInstructions:
      res?.livestock_special_handling_instructions || '',
    livestockHealthStatusConfirmation:
      String(res?.livestock_health_status_confirmation) === 'true',
    productName: res.id !== 'null' ? res?.productName : res?.product_name,
    category: res.categoryId || '',
    subCategory: res?.subCategoryId || '',
    farmName: res?.farmId,
    productImage: res?.images?.[0]?.url || '',
    minQuantity: res?.min_quantity,
    unit: res?.unitPrice,
    description: res?.product_description || res?.description,
    unitType: normalizeUnitType(res?.units),
    availableQuantity: res?.available_quantity,
    actualPrice: res?.actual_price,
    discountedPrice: res?.discounted_price,
  };
};

export const mapAiAttributes = ({
  attributes,
  aiData,
  aiType,
}: MapAiAttributesParams) => {
  const res = aiData || {};
  const apiKeyMap: Record<string, string> = {
    sku: 'sku',
    brand: 'brand',
    shelfLife: 'shelf_life',
    placeOfOrigin: aiType === 'image' ? 'place_of_origin' : 'placeoforigin',
    productType: 'product_type',
    cultivationType: 'cultivation_type',
    variety: 'variety',
    packing: aiType === 'image' ? 'packing_type' : 'packagingdetails',
    customAttributes: 'attributes',
    value: 'attributes',
  };

  return (attributes || []).map((attribute) => {
    const apiKey = apiKeyMap[attribute.label];
    if (!apiKey) return attribute;

    if (apiKey === 'attributes') {
      return {
        ...attribute,
        value: Object.entries(res.attributes || {})
          .map(([key, val]) => `${key}: ${val}`)
          .join(', '),
      };
    }

    return {
      ...attribute,
      value: res[apiKey] ?? attribute.value,
    };
  });
};

export const getAiKeywords = (aiData: any, aiType: string) => {
  const keywords =
    aiType === 'image' ? aiData?.product_keywords : aiData?.keywords;
  return Array.isArray(keywords) ? keywords : [];
};
