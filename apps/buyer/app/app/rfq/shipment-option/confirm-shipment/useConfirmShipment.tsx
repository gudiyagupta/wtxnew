'use client';
// third party
import { useQuery } from '@apollo/client';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useDispatch, useSelector } from 'react-redux';
// custom
import { GET_PROFILE_INFO } from 'apps/buyer/graphql/queries';
import useShipment from '../useShipment';
import { SET_SELECTED_SHIPMENT_DATA } from 'apps/buyer/app/(store)/constant';
import Cookies from 'js-cookie';

const useConfirmShipment = () => {
  const {
    chooseShipmentData,
    buyerDetails,
    packageDetailsData,
    selectedShipmentData,
  } = useSelector((state: any) => state);
  const { fedExLogo, DHLlogo, UPSLogo } = useShipment();
  const dispatch = useDispatch();
  const [buyerId, setBuyerId] = useState('');
  const [buyerIdInfo, setBuyerIdInfo] = useState<any>(null);
  // store payer details
  const [payerDataInput, setPayerDataInput] = useState<any>();
  // store package details of POs based on uuid
  const [packageDetailsInput, setPackageDetailsInput] = useState<any[]>([]);

  // initial values for package form
  const defaultInitialValues = {
    unitPrice: '',
    additionalMeasures: '',
    numberOfPieces: '',
    quantity: '',
    quantityUnits: '',
    customsValue: '',
    countryOfManufacture: '',
    cIMarksAndNumbers: '',
    harmonizedCode: '',
    description: '',
    name: '',
    weight: '',
    weightUnit: '',
    partNumber: '',
    purpose: '',
    originCriterion: '',
    totalCustomsValue: '',
  };

  // initial values for payer form
  const payerInitialValues = {
    personName: buyerIdInfo?.fullName ?? '',
    emailAddress: '',
    phoneNumber: '',
    phoneExtension: '',
    payerAddressLine1: '',
    payerAddressLine2: '',
    payerCountry: '',
    payerState: '',
    payerCity: '',
    payerZipCode: '',
    companyName: '',
    accountNumber: '',
    tinsNumber: '',
    tinsType: '',
  };

  const { data: profileData } = useQuery(GET_PROFILE_INFO, {
    variables: {
      getBuyerId: buyerId,
    },
    skip: !buyerId,
    onCompleted: () => {
      setBuyerIdInfo(profileData?.getBuyer?.data);
    },
  });

  const getBuyerID = () => {
    const userID = Cookies.get('userId') || '';
    setBuyerId(userID);
  };

  useEffect(() => {
    getBuyerID();
  }, []);

  // function to check if payer data filled
  const checkPayerData = () => {
    if (!buyerDetails) return false;

    // Define required fields (ignoring payerAddressLine2)
    const requiredFields = [
      buyerDetails.personName,
      buyerDetails.emailAddress,
      buyerDetails.phoneNumber,
      buyerDetails.companyName,
      buyerDetails.payerAddressLine1,
      buyerDetails.payerCity,
      buyerDetails.payerState,
      buyerDetails.payerCountry,
      buyerDetails.payerZipCode,
    ];

    // Check if any required field is missing
    return requiredFields?.every(
      (field) => field !== undefined && field !== ''
    );
  };

  // function to check if additional data filled
  const validateAdditionalData = () => {
    // Iterate over each shipment entry in selectedShipmentData
    // console.log("🎈 selectedShipmentData ", selectedShipmentData)

    for (const key in selectedShipmentData) {
      const shipment = selectedShipmentData[key];
      const shipmentUUID = shipment.uuid; // Access the UUID for the current shipment
      const isInternational = shipment.isInternationalShipment;

      // Check if the shipment is international
      if (isInternational) {
        // Check if the UUID exists in packageDetailsData
        // console.log("🎈 packageDetailsData[shipmentUUID]", packageDetailsData[shipmentUUID])
        if (!packageDetailsData[shipmentUUID]) {
          
          throw new Error(
            `Error: Package details for UUID ${shipmentUUID} do not exist.`
          );
        }
        
        // Get the package details for the specific UUID
        const packageDetails = packageDetailsData[shipmentUUID];

        // console.log("🎈 packageDetailsData[shipmentUUID]", packageDetailsData[shipmentUUID])

        // Check all key-value pairs in packageDetails
        const requiredFields = [
          'unitPrice',
          'additionalMeasures',
          'numberOfPieces',
          'quantity',
          'quantityUnits',
          'customsValue',
          'countryOfManufacture',
          'cIMarksAndNumbers',
          'harmonizedCode',
          'description',
          'name',
          'weight',
          'partNumber',
          'purpose',
          'originCriterion',
          'totalCustomsValue',
        ];

        for (const field of requiredFields) {
          if (
            packageDetails[field] === undefined ||
            packageDetails[field] === ''
          ) {
            toast.error(
              `Error: Missing data for field "${field}" in package details for UUID ${shipmentUUID}.`
            );
          }
        }
      }
    }
  };

  // Usage - validate extra package details
  const checkAdditionalData = () => {
    try {
      // console.log("🎈 checking checkAdditionalData")
      validateAdditionalData();
      return true; // Validation passed
    } catch (error: any) {
      console.error(error?.message as string);
      return false; // Validation failed
    }
  };

  const appendPackageDetails = () => {
    const updatedShipmentData = { ...selectedShipmentData };

    Object.values(updatedShipmentData).forEach((shipment: any) => {
      const uuid = shipment.uuid;
      if (packageDetailsData[uuid]) {
        shipment.packageAdditionalDetails = packageDetailsData[uuid];
      }
    });

    // store in redux
    dispatch({
      type: SET_SELECTED_SHIPMENT_DATA,
      payload: updatedShipmentData,
    });
  };

  // function for third party logo 
  const getProviderLogo = (serviceType: string) => {
    if (serviceType?.toUpperCase().includes("DHL")) {
      return DHLlogo?.src;
    } else if (serviceType?.toUpperCase().includes("UPS")) {
      return UPSLogo?.src;
    } else if (serviceType?.toUpperCase().includes("FEDEX")) {
      return fedExLogo?.src;
    } else {
      return fedExLogo?.src; // default
    }
  };

  return {
    buyerDetails,
    buyerIdInfo,
    defaultInitialValues,
    payerInitialValues,
    payerDataInput,
    setPayerDataInput,
    checkPayerData,
    checkAdditionalData,
    packageDetailsInput,
    setPackageDetailsInput,
    packageDetailsData,
    selectedShipmentData,
    chooseShipmentData,
    appendPackageDetails,
    getProviderLogo
  };
};

export default useConfirmShipment;
