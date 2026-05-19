export interface Category {
  name: string;
  id: string;
}
export interface subCategory {
  name: string;
  id: string;
}
export interface Storage {
  name: string;
  id: string;
  type: string;
}
export interface farm {
  farmName: string;
  id: string;
}

export interface Option {
  readonly label: string;
  readonly value: string;
}

export interface ProductFormData {
  selectedProductType?: string;
  livestockHeadcount?: string;
  livestockAverageWeight?: string;
  livestockAverageWeightUnit?: string;
  livestockAge?: string;
  livestockAgeUnit?: string;
  livestockGender?: string;
  livestockIntendedUse?: string[];
  healthVaccinationStatus?: string;
  healthLastVetCheckDate?: string;
  healthConditionDescription?: string;
  healthCertificates?: any[];
  livestockMinHeadcountPerOrder?: string;
  livestockPricePerHead?: string;
  livestockDiscountedPricePerHead?: string;
  livestockLoadingFacilityAvailable?: string;
  livestockHoldingPenAvailable?: string;
  livestockSpecialHandlingInstructions?: string;
  livestockHealthStatusConfirmation?: boolean;
  category: string;
  subCategory: string;
  productName: string;
  productImage: string;
  minQuantity: string;
  unit: string;
  imageVideos: any[]; // Replace `any` with your media type if available
  description: string;
  unitType: string;
  availableQuantity: string;
  actualPrice: string;
  discountedPrice: string;
  farmName: string;
  certificates: any[]; // Replace `any` with your certificate type if available
  minDuration: string;
  maxDuration: string;
  sampleAvailability: boolean;
  samplePricePerPiece: string;
  sampleUnit: string;
  sampleQuantityMax: string;
  sampleDescription: string;
}
