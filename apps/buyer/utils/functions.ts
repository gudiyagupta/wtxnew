import { signOut } from "firebase/auth";
import moment from "moment";
import { auth } from "../firebase";

export const formatDate = (dateValue: any, format?: any) => {
    const dateFormat = format ? format : 'MM/DD/YYYY, HH:mm';
    return dateValue ? moment(dateValue).format(dateFormat) : 'N/A';
  };
  
  export const selectColor = (theme:any) => ({
    ...theme,
    colors: {
      ...theme.colors,
      primary25: '#ececec',
      primary: 'black',
    },
  })
// function to map product attributes
export const getProductAttribute = (attr: string) => {
  const attributes: any = {
    brand: 'Brand',
    cultivationType: 'Cultivation Type',
    customAttributes: 'Custom Attributes',
    expiryDate: 'Expiry Date',
    hsnCode: 'HSN Code',
    manufacturerDate: 'Manufacturer Date',
    packing: 'Packing',
    placeOfOrigin: 'Place Of Origin',
    shelfLife: 'Shelf Life (Days)',
    productType: 'Product Type',
    sku: 'SKU',
    variety: 'Variety',
    storageTypeId: 'Storage Type',
    value: 'Value',
  };
  return attributes[attr];
};

export const clearUserData = async () =>{
  try {
    // Clear Realtime Database data
   await signOut(auth)

    console.log("User logout from social firebase");
  } catch (error) {
    console.error("Error clearing user data or storage:", error);
  }
}

export const formattedAddress = (addressVal: any): string => {
  if (!addressVal) return 'N/A'

  const addr = [
    addressVal?.addressLine1,
    addressVal?.addressLine2,
    addressVal?.city,
    addressVal?.state,
    addressVal?.country
  ]

  const postalCodes = [addressVal?.zipCode, addressVal?.pinCode]

  const formattedAddr = 
    addr.filter(Boolean).join(', ')
  
  const formattedPostal = postalCodes.filter(Boolean)
  
  return [formattedAddr, formattedPostal].filter(Boolean).join(' - ');
}

export const formatPackageDimensions = (packageObj:any) => {
  if (!packageObj) return "No package information available";

  const {
    boxCount,
    height,
    length,
    weight,
    width,
    measurementUnit = "unit",
    unit = "weight",
  } = packageObj;

  const dimensionString = `${length}L x ${width}W x ${height}H ${measurementUnit}`;
  const weightString = `${weight} ${unit}`;
  const boxCountString = boxCount ? `${boxCount} box(es)` : "";

  return `${boxCountString} | Dimensions: ${dimensionString} | Weight: ${weightString}`;
};