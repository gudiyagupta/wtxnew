'use client';

import { useQuery } from '@apollo/client';
import { GET_PROFILE_INFO } from 'apps/buyer/graphql/queries';
import { useEffect, useState } from 'react';

const useConfirmShipment = () => {
  const [buyerId, setBuyerId] = useState('');
  // store payer details
  const [payerDataInput, setPayerDataInput] = useState<any>();
  // store package details of POs based on uuid
  const [packageDetailsInput, setPackageDetailsInput] = useState<any[]>([]);

  // initial values for form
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
      partNumber: '',
      purpose: '',
      originCriterion: '',
      totalCustomsValue: '',
    };

  const { data: profileData, loading: profileLoader } = useQuery(
      GET_PROFILE_INFO,
      {
        variables: {
          getBuyerId: buyerId,
        },
        skip: !buyerId,
        // onCompleted: () => {
        //   dispatch({
        //     type: SET_BUYER_DATA,
        //     payload: profileData?.getBuyer?.data,
        //   });
        // },
      }
    );

// console.log('profileData', profileData)

const getBuyerID = () => {
      const userID = window.localStorage.getItem('userId') || '';
      setBuyerId(userID);
    };
  
    useEffect(() => {
      getBuyerID();
    }, []);
    
    useEffect(()=>{
      console.log("payerDataInput",payerDataInput)
    },[payerDataInput])

  // function to check if payer data filled
  const checkPayerData = () => {
    if (!payerDataInput) return false;
  
    // Destructure contact & address
    const { contact, address } = payerDataInput;
  
    // Define required fields (ignoring payerAddressLine2)
    const requiredFields = [
      contact?.personName,
      contact?.emailAddress,
      contact?.phoneNumber,
      contact?.companyName,
      address?.addressLine1,
      address?.city,
      address?.state,
      address?.country,
      address?.zipCode,
    ];
  
    // Check if any required field is missing
    return requiredFields?.every((field) => field !== undefined && field !== "");
  };
  
  
  // function to check if additional data filled
  const checkAdditionalData = () => {

  }

  return { defaultInitialValues, payerDataInput, setPayerDataInput, checkPayerData, packageDetailsInput, setPackageDetailsInput };
};

export default useConfirmShipment;
