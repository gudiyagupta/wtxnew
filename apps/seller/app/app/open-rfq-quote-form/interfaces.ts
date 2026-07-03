export interface Product {
  productName: string;
  id: string;
}

export interface Dimension {
  length: string;
  width: string;
  height: string;
  unit: string;
}
export interface Weight {
  noOfboxes: string;
  unit: string;
}

export interface Package {
  id: number;
  dimension: Dimension;
  weight: Weight;
  numberOfBoxes: string;
}

export interface RfqProps {
  id: string;
  productName: string;
  createdAt: string;
  quantity: string;
  unit: string;
  detailRequirements: string;
  preferredLocation?: string;
  preferredLocationDetails?: { city?: string; state?: string; country?: string }[];
  integrityTracker: boolean;
  expiryDate?: string;
  expectedDeliveryDate?: string;
}
export interface businessAddressProps {
  address_line1: string;
  address_line2: string;
  city: string;
  country: string;
  state: string;
  postal_code: string;
}

export interface businessProps {
  fullName: string;
  name: string;
  businessName: string;
  createdAt: string;
  phone: string;
  businessType: string;
  address?: businessAddressProps[];
}

export interface attachmentProps {
  name: string;
  item: string;
  url: string;
  type: string;
}

export interface AddressUpdaterProps {
  address1: any;
  address2: any;
  country: any;
  state: any;
  city: any;
  pincode: any;
}

export interface InvitedRfqProps {
  id: string;
  productName: string;
  createdAt: string;
  quantity: string;
  unit: string;
  detailRequirements: string;
  expiryDate: string;
  integrityTracker: boolean;
  HSNCode: string;
  openRFQ?:any;
  estimateTime: string;
  additionalNotes: string;
  buyerName: string;
  categoryName: string;
  subCategoryName: string;
  productUnitPrice: string;
  isSampleOrder?: boolean;
  sampleDescription?: string;
  customizationDetails?: any;
   futureHarvestDateRange:any
        futureHarvestStatus?:any
        isFutureHarvest?:any
  expectedDeliveryDate?: string;
}

export interface Location {
  address1: string;
  address2: string;
  country: string;
  state: string;
  city: string;
  pincode: string;
}
