export interface DeliveryAddress {
  addressLine1: string | null;
  addressLine2: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  zipCode: string | null;
}

export interface PackageDimesions {
  boxCount: number | null;
  height: number | null;
  length: number | null;
  weight: number | null;
  width: number | null;
  measurementUnit: string | null;
  unit: string | null;
}

export interface DeliveryData {
  deliveryAddress: DeliveryAddress;
  PackageDimesions: PackageDimesions;
}
