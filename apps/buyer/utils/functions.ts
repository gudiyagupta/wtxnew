import { signOut } from "firebase/auth";
import moment from "moment";
import { auth } from "../firebase";
import { FEDEX_TRACKING_URL } from "../constants/env";
import toast from "react-hot-toast";

export const formatDate = (dateValue: any, format?: any) => {
  const dateFormat = format ? format : 'MM/DD/YYYY, HH:mm';
  return dateValue ? moment(dateValue).format(dateFormat) : 'N/A';
};

export const selectColor = (theme: any) => ({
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

export const clearUserData = async () => {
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

export const formatPackageDimensions = (packageObj: any) => {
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

export const TransxStatusType = (status: string): string => {
  if (status === "Transx_Main") {
    return "Gox_Main";
  } else if (status === "Transx_Delivery") {
    return "Gox_Delivery";
  } else if (status === "Transx_Pickup") {
    return "Gox_Pickup"; // Handle other cases if needed
  }
  else {
    return "GoX"
  }
};

// function to return third-party tracking URL
export const ThirdPartyTrackingURL = (thirdParty: string, trackingNumber: string) => {
  if (thirdParty === "FEDEX") {
    return window.open(`${FEDEX_TRACKING_URL}${trackingNumber}`, '_blank')
  }
}

// funtion to return list of unique third-party names
export const getThirdPartyList = (thirdPartyList: any) => {
  if (thirdPartyList?.length) {
    const thirdParty = (thirdPartyList?.map((item: any) => item?.serviceType))
    return [... new Set(thirdParty)].join(', ')
  } else {
    return "N/A"
  }
}
  // Handle the kyc request call using kyc request api
export const handleRequestKyc = async (kycHandler:any) => {
  try {
    const { data } = await kycHandler();
    if (data?.requestKYC?.success) {
      window.open(data?.requestKYC?.data?.kyc?.verification_url, "_blank");
    } else {
      toast.error(data?.requestKYC?.message);
    }
  } catch (err: any) {
    console.error(err);
    toast.error(err.message || 'An error occurred.');
  }
};
// Handle KYC Status
export const getKycStatus = (kyc: { status?: string } | null): boolean => {
  if (!kyc || !kyc.status) return true; // Handle null kyc or null status.
  const invalidStatuses = [
    "request.pending",
    "request.timeout",
    "verification.expired",
    "verification.declined",
    "verification.canceled",
  ];
  
  return invalidStatuses.includes(kyc.status);
};

export const KycStatus = (status: string): string => {
  if (status === "request.pending") {
    return "Not Verified";
  } else if (status === "verification.canceled") {
    return "Verification Cancelled";
  } else if (status === "verification.expired") {
    return "Verification Expired"; // Handle other cases if needed
  }
  else if (status === "verification.accepted") {
    return "Verified"; // Handle other cases if needed
  }
  else if (status === "verification.pending") {
    return "Verification Pending"; 
  }
  else {
    return "Not Verified"
  }
};
export const GetVerificationStatus = (businessType: string): string => {
  if (businessType === "Individual"||businessType === "Farmer") {
    return "KYC";
  } 
  else {
    return "KYB";
  }
};
// capitalize string
export const capitalizeString = (str: string) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1); 
}
