export interface SecondaryMarketLocation {
  city?: string | null;
  state?: string | null;
  country?: string | null;
}

export interface SecondaryMarketItem {
  id?: string;
  isDummy?: boolean;
  key?: string | number;
  createdAt?: string | null;
  productName?: string | null;
  description?: string | null;
  productType?: string | null;
  orderType?: string | null;
  image?: string | null;
  unit?: string | null;
  quantity?: number | null;
  estimatedPreparationTime?: number | string | null;
  expiresIn?: number | null;
  expiryDate?: string | null;
  listedPrice?: number | null;
  price?: number | null;
  totalView?: number | null;
  preferredVendorLocations?: string[] | null;
  locationLabel?: string | null;
  etaLabel?: string | null;
  statusLabel?: string | null| undefined;
  auctionDetails?: {
    endTime?: string | null;
  } | null;
  fixedPriceDetails?: {
    price?: number | null;
    availableUntil?: string | null;
  } | null;
  buyerDetails?: {
    address?: SecondaryMarketLocation | null;
    logo?: string | null;
  } | null;
  poDetails?: {
    createdAt?:string;
    categoryName?: string | null;
    subcategoryName?: string | null;
    currentLocationStatus?: string | null;
    orderStatus?: string | null;
    expectedDeliveryDate?: string | null;
    notes?:string;
    pickupAddress?: SecondaryMarketLocation | null;
    buyer?: {
      address?: SecondaryMarketLocation | null;
    } | null;
    farmData?: {
      location?: SecondaryMarketLocation | null;
    } | null;
    item?: {
      name?:string,
      categoryName?: string | null;
      subCategoryName?: string | null;
      unit?: string | null;
      quantity?: number | null;
      image?: string | null;
      extraImage?: Array<{
        url?: string | null;
      }> | null;
    } | null;
    productData?: {
      productName?: string | null;
      attributes?: {
        productType?: string | null;
        value?: string | number | null;
      } | null;
    } | null;
  } | null;
}
