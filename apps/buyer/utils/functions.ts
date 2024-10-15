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