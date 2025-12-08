'use client';

import { useMutation, useQuery } from '@apollo/client';
import { Formik, FormikProps } from 'formik';
import { useRouter } from 'next/navigation';
import React, { useEffect, useRef, useState } from 'react';
import { Storage } from 'aws-amplify';
import { toast } from 'react-hot-toast';
import ReactDatePicker from 'react-datepicker';

// Static imports
import ToolTip from '../../../../components/tooltip/variant';
import { GET_PROFILE_INFO, RAISE_OPEN_RFQ } from '../../../../graphql/queries';
import { GER_ADDRESS, RAISE_OPEN_RFQ_PPD, SAVE_ADDRESS } from '../../../../graphql/queries/new-rfq/new-rfq';
import SucessModal from '../../../../components/modal/success-modal';
import datepickerImage from '../../../../assets/datepicker.png';

// css
import 'react-datepicker/dist/react-datepicker.css';
import IntegrityTracker from 'apps/buyer/components/integrityTracker/tracker';
import AddressModal from 'apps/buyer/components/integrityTracker/addressModal';
import { getKycStatus } from 'apps/buyer/utils/functions';
import BankConfirmationModal from 'apps/buyer/components/integrityTracker/bankConfirmationModal';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { BUYER_RFQSELLER_RAISEDRFQ } from 'apps/buyer/constants/mix_panel_constant';
import { PROHIBITED_CHARS_REGEX } from 'apps/buyer/constants/regex';
import Cookies from 'js-cookie';
import axios from 'axios';
import { PUBLIC_AI_TOP_MATCH } from 'apps/buyer/constants/env';
import styles from './raise-open-rfq.module.css';
import { ArrowLeft } from 'lucide-react';
import { useSearchParams } from "next/navigation"

type IntegrityTrackerOption = 'Yes' | 'No' | '';

interface DeliveryAddress {
  id: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
  contactName?: string;
  contactPhone?: string;
}

interface RaiseOpenRfqFormValues {
  detailRequirements: string;
  integrityTracker: IntegrityTrackerOption | '';
  productName: string;
  expectedPrice?: string | undefined;
  quantity: string;
  attachments: any[];
  unit: string;
  expiryDate: Date | null | string;
  preferredLocations: string[];
  deliveryAddresses: DeliveryAddress[];
  selectedDeliveryAddressId?: string | null | undefined;
  expectedDeliveryDate: Date | null | string;
}

type NewDeliveryAddress = Omit<DeliveryAddress, 'id'>;

const EMPTY_DELIVERY_ADDRESS: NewDeliveryAddress = {
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  country: '',
  zipCode: '',
  contactName: '',
  contactPhone: '',
};

const sanitizeAddress = (
  address: DeliveryAddress
): Record<string, string | undefined> => {
  const { id, ...rest } = address;
  return Object.fromEntries(
    Object.entries(rest).filter(
      ([, value]) => value !== undefined && value !== null && value !== ''
    )
  );
};

const ViewRaisedDetails = () => {
  const router = useRouter();
  const [buyerId, setBuyerId] = useState('');
  const [token, setToken] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [files, setFiles] = useState<any>([]);
  const [open, setOpen] = useState(false);
  const [openTracker, setOpenTracker] = useState(false);
  const [showAddressPopUp, setShowAddressPopup] = useState(false);
  const [createOpenRFQ] = useMutation(RAISE_OPEN_RFQ);
  const [createOpenRFQPPD] = useMutation(RAISE_OPEN_RFQ_PPD);
  const [loading, setLoading] = useState(false);
  const [productName, setProductName] = useState('');
  const [error, setError] = useState('');
  const [preferredLocationInput, setPreferredLocationInput] = useState('');
  const [deliveryAddresses, setDeliveryAddresses] = useState<DeliveryAddress[]>(
    []
  );
  const [expectedPrice, setExpectedPrice] = useState('');
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
    null
  );
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState<NewDeliveryAddress>(
    EMPTY_DELIVERY_ADDRESS
  );
  const [addressErrors, setAddressErrors] = useState<
    Partial<Record<keyof NewDeliveryAddress, string>>
  >({});
  const formRef = useRef<FormikProps<RaiseOpenRfqFormValues>>(null);
  const preferredLocationInputRef = useRef<HTMLInputElement>(null);
  const addressLine1Ref = useRef<HTMLInputElement>(null);

  const searchParams = useSearchParams()
  const sourcing = searchParams.get("sourcing")

  const getBuyerID = () => {
    const userID = Cookies.get('userId') || '';
    const Token = Cookies.get('accessToken') || '';
    setBuyerId(userID);
    setToken(Token);
  };
  const { data: profileData } = useQuery(GET_PROFILE_INFO, {
    variables: {
      getBuyerId: buyerId,
    },
    skip: !buyerId,
  });
  const buyerData = profileData?.getBuyer?.data;

  // Fetch saved addresses from API
  const { data: addressesData, loading: addressesLoading, refetch: refetchAddresses } = useQuery(GER_ADDRESS, {
    skip: !buyerId,
    fetchPolicy: 'network-only',
  });

  // Mutation to save new address
  const [saveAddressMutation] = useMutation(SAVE_ADDRESS);

  useEffect(() => {
    getBuyerID();
  }, []);

  // Load addresses from API when data is available
  useEffect(() => {
    if (addressesData?.getMyAddresses?.items && addressesData.getMyAddresses.items.length > 0) {
      const apiAddresses: DeliveryAddress[] = addressesData.getMyAddresses.items.map((addr: any) => ({
        id: `buyer-address-${addr.id}`,
        addressLine1: addr.addressLine1 || '',
        addressLine2: addr.addressLine2 || '',
        city: addr.city || '',
        state: addr.state || '',
        country: addr.country || '',
        zipCode: addr.zipCode || '',
      }));
      
      // Merge API addresses with manually added addresses (avoid duplicates)
      setDeliveryAddresses((prev) => {
        // Keep only manually added addresses (not from API and not temporary)
        const manualAddresses = prev.filter(
          addr => !addr.id.startsWith('buyer-address-') && !addr.id.startsWith('temp-address-')
        );
        // Replace temp addresses with API addresses if they match
        const tempAddresses = prev.filter(addr => addr.id.startsWith('temp-address-'));
        const finalAddresses = [...apiAddresses, ...manualAddresses];
        
        // If there are temp addresses, try to match them with new API addresses
        if (tempAddresses.length > 0) {
          tempAddresses.forEach((tempAddr) => {
            const matchingApiAddr = apiAddresses.find(
              (apiAddr) =>
                apiAddr.addressLine1 === tempAddr.addressLine1 &&
                apiAddr.city === tempAddr.city &&
                apiAddr.zipCode === tempAddr.zipCode
            );
            if (!matchingApiAddr) {
              // Keep temp address if not found in API (might be still syncing)
              finalAddresses.push(tempAddr);
            }
          });
        }
        
        return finalAddresses;
      });
    }
  }, [addressesData]);

  useEffect(() => {
    if (formRef.current) {
      formRef.current.setFieldValue('deliveryAddresses', deliveryAddresses);
    }
  }, [deliveryAddresses]);

  useEffect(() => {
    if (formRef.current) {
      formRef.current.setFieldValue(
        'selectedDeliveryAddressId',
        selectedAddressId
      );
    }
  }, [selectedAddressId]);

  // Initialize Google Places Autocomplete for preferred location
  useEffect(() => {
    if (!preferredLocationInputRef.current) return;

    // Wait for Google Maps to load
    const checkGoogle = setInterval(() => {
      if (
        typeof window !== 'undefined' &&
        (window as any).google?.maps?.places
      ) {
        clearInterval(checkGoogle);
        initializePreferredLocationAutocomplete();
      }
    }, 100);

    function initializePreferredLocationAutocomplete() {
      if (!preferredLocationInputRef.current) return;

      const autocomplete = new (window as any).google.maps.places.Autocomplete(
        preferredLocationInputRef.current,
        {
          types: ['(cities)'],
          fields: ['formatted_address', 'name'],
        }
      );

      autocomplete.addListener('place_changed', () => {
        const place = autocomplete.getPlace();
        if (place) {
          // Use formatted_address or name
          const locationText = place.formatted_address || place.name || '';
          if (locationText) {
            setPreferredLocationInput(locationText);
            // User can press Enter to add as chip
          }
        }
      });

      return () => {
        (window as any).google?.maps?.event?.clearInstanceListeners(
          autocomplete
        );
      };
    }

    return () => {
      clearInterval(checkGoogle);
    };
  }, []);

  // Initialize Google Places Autocomplete for delivery address
  useEffect(() => {
    if (!showAddressForm || !addressLine1Ref.current) {
      return;
    }

    // Wait for Google Maps to load
    const checkGoogle = setInterval(() => {
      if (
        typeof window !== 'undefined' &&
        (window as any).google?.maps?.places
      ) {
        clearInterval(checkGoogle);
        initializeAddressAutocomplete();
      }
    }, 100);

    function initializeAddressAutocomplete() {
      if (!addressLine1Ref.current) return;

      const autocomplete = new (window as any).google.maps.places.Autocomplete(
        addressLine1Ref.current,
        {
          fields: ['address_components', 'formatted_address'],
        }
      );

      autocomplete.addListener('place_changed', () => {
        const place = autocomplete.getPlace();
        if (place && place.address_components) {
          const address = place.address_components;
          const addressLineParts: string[] = [];
          let country = '';
          let state = '';
          let city = '';
          let postalCode = '';
          let addressLine2Parts: string[] = [];

          for (const item of address) {
            const type = item.types[0];
            switch (type) {
              case 'street_number':
              case 'route':
                addressLineParts.push(item.long_name);
                break;
              case 'floor':
              case 'neighborhood':
              case 'premise':
              case 'room':
              case 'subpremise':
              case 'intersection':
              case 'landmark':
                addressLine2Parts.push(item.long_name);
                break;
              case 'sublocality':
              case 'sublocality_level_1':
              case 'sublocality_level_2':
              case 'sublocality_level_3':
              case 'sublocality_level_4':
              case 'sublocality_level_5':
                addressLine2Parts.push(item.long_name);
                break;
              case 'administrative_area_level_1':
                state = item.long_name;
                break;
              case 'country':
                country = item.long_name;
                break;
              case 'locality':
                city = item.long_name;
                break;
              case 'postal_code':
                postalCode = item.long_name;
                break;
            }
          }

          const addressLine1 =
            addressLineParts.join(' ') || place.formatted_address || '';
          const addressLine2 = addressLine2Parts.join(' ');

          setNewAddress((prev) => ({
            ...prev,
            addressLine1: addressLine1,
            addressLine2: addressLine2,
            city: city,
            state: state,
            country: country,
            zipCode: postalCode,
          }));
        }
      });

      return () => {
        (window as any).google?.maps?.event?.clearInstanceListeners(
          autocomplete
        );
      };
    }

    return () => {
      clearInterval(checkGoogle);
    };
  }, [showAddressForm]);
  const matchTopRfq = async (values: any, rfqId: any) => {
    try {
      await axios.post(
        `${PUBLIC_AI_TOP_MATCH}rfq/match`,
        {
          productName: productName,
          quantity: Number(values.quantity),
          unit: values?.unit,
          detailRequirements: values.detailRequirements,
          expiryDate: values.expiryDate,
          createdAt: new Date().toISOString(),
          id: rfqId,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            // Add auth token if required
            Authorization: `${token}`,
          },
        }
      );
      setOpen(true);
    } catch (error: any) {
      console.error('API Error:', error.response?.data || error.message);
      throw error;
    }
  };

  const handleUploadDocx = async (
    e: React.ChangeEvent<HTMLInputElement>,
    values: any,
    setFieldValue: any
  ) => {
    const allowedTypes = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'application/pdf',
      'video/mp4',
    ];
    const maxFileSize = 10 * 1024 * 1024; // 10MB
    const maxFiles = 6;

    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      if (file.size === 0) {
        toast.error('The selected file is empty. Please upload a valid file.');
        return;
      }

      if (file.size > maxFileSize) {
        toast.error(
          'One or more files exceed the 10 MB size limit. Please upload smaller files.'
        );
        return;
      }

      if (!allowedTypes.includes(file.type)) {
        toast.error(
          'Unsupported file type detected. Only .jpg, .jpeg, .png, .pdf, and .mp4 files are allowed.'
        );
        return;
      }

      if (values.attachments.length >= maxFiles) {
        toast.error('You can upload a maximum of 6 files.');
        return;
      }

      const toastId = toast.loading('Uploading...');
      try {
        setIsLoading(true);
        const fileExt = file.name.split('.').pop();
        const result: any = await Storage.put(
          `WTX-${Math.random().toString(36).substring(2, 15)}.${fileExt}`,
          file,
          { contentType: file.type }
        );

        const url = await Storage.get(result.key, { level: 'public' });
        const cleanUrl = url.split('?')[0];

        const newAttachments = structuredClone(values?.attachments || []);
        const newFile: any = {
          id: result.key,
          name: result.key,
          type: file.type.split('/')[0],
          url: cleanUrl,
        };

        newAttachments.push(newFile);
        setFiles(newAttachments);
        setFieldValue('attachments', newAttachments);
        toast.success('Uploaded');
      } catch (error) {
        toast.error(
          'File upload failed. Please check your file format and size, then try again.'
        );
      } finally {
        setIsLoading(false);
        toast.dismiss(toastId);
      }
    }
  };

  const handleProductNameChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    setFieldValue: (field: string, value: any) => void
  ) => {
    const value = e.target.value;
    if (value.length <= 50) {
      setProductName(value);
      setFieldValue('productName', value);
      setError('');
      if (PROHIBITED_CHARS_REGEX.test(value)) {
        setError(
          'Special characters like !, $, ?, etc., are not allowed in product names.'
        );
      }
    } else {
      setError('Product name must not exceed 50 characters.');
    }
  };

  const handleExpectedPriceChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    setFieldValue: (field: string, value: any) => void
  ) => {
    const value = e.target.value;
    setExpectedPrice(value);
    setFieldValue('expectedPrice', value);
  };

  // Showing the status of kyc/kyb to user
  useEffect(() => {
    if (buyerData && getKycStatus(buyerData.kyc)) {
      setShowAddressPopup(true);
    }
  }, [buyerData]);
  const handleRaiseRequest = async (values: any) => {
    try {
      if (getKycStatus(buyerData?.kyc)) {
        setShowAddressPopup(true);
        return;
      }
      setLoading(true);

      const inputPayload: Record<string, any> = {
        ...(sourcing !== 'ppd' ? { productName:productName } : {title: productName }),
      
        quantity:sourcing !== 'ppd' ? Number(values.quantity) : values.quantity,
        unit: values?.unit,
        ...(sourcing !== 'ppd' ? { detailRequirements: values.detailRequirements } : {additionalNotes: values.detailRequirements}),
        ...(sourcing !== 'ppd' ? { integrityTracker: values?.integrityTracker === 'Yes' } : {requiredTracker: values?.integrityTracker === 'Yes'}),
        attachments: files,
        expiryDate: values.expiryDate,
        ...(sourcing === 'ppd' ? { expectedPrice: Number(expectedPrice) } : {}),
        expectedDeliveryDate: values.expectedDeliveryDate,
      };

      if (sourcing !== 'ppd') {
      const selectedDeliveryAddress = values?.deliveryAddresses?.find(
        (address: DeliveryAddress) =>
          address.id === values.selectedDeliveryAddressId
      );
       // Send the selected delivery address as 'address' field
       if ( selectedDeliveryAddress) {
        inputPayload.address = sanitizeAddress(selectedDeliveryAddress);
      }
    }
    if (sourcing === 'ppd') {
      inputPayload.expectedPrice = Number(expectedPrice);
    }


      if (values?.preferredLocations?.length) {
        // Convert array to comma-separated string
        inputPayload.preferredLocation = values.preferredLocations.join(', ');
      }

     
      
      const { data } = sourcing !== 'ppd' ? await createOpenRFQ({
        variables: {
          input: inputPayload,
        },
      }) : await createOpenRFQPPD({
        variables: {
          input: inputPayload,
        },
      });
    
      // else {
      //   const { data } = await createOpenRFQPPD({
      //     variables: {
      //       input: inputPayload,
      //     },
      //   });
      // }

      trackMixpanelEvent(BUYER_RFQSELLER_RAISEDRFQ, {
        status: data?.createOpenRFQ?.success,
      });
      if (data?.createOpenRFQ?.success || data?.raiseRFQPPD?.success) {
        toast.success('Open RFQ Raised Successfully!');
        matchTopRfq(values, data?.createOpenRFQ?.rfqId || data?.raiseRFQPPD?.data?.rfqId);
      } else {
        toast.error(data?.createOpenRFQ?.message || data?.raiseRFQPPD?.message);
      }
      setLoading(false);
    } catch (err: any) {
      toast.error(err.message);
      setLoading(false);
    }
  };
  const initialValues: RaiseOpenRfqFormValues = {
    detailRequirements: '',
    integrityTracker: '',
    productName: '',
    expectedPrice: '',
    quantity: '',
    attachments: [],
    unit: '',
    expiryDate: '',
    preferredLocations: [],
    deliveryAddresses: [],
    selectedDeliveryAddressId: null,
    expectedDeliveryDate: null,
  };

  // Validation function
  const validate = (values: RaiseOpenRfqFormValues) => {
    const errors: Partial<Record<keyof RaiseOpenRfqFormValues, string>> = {};

    // Requirement Title validation
    if (!productName || !productName.trim()) {
      errors.productName = 'This is a required field';
    } else if (productName.length > 50) {
      errors.productName = 'Product name must not exceed 50 characters';
    } else if (PROHIBITED_CHARS_REGEX.test(productName)) {
      errors.productName =
        'Special characters like !, $, ?, etc., are not allowed in product names.';
    }

    // Requirement Description validation
    if (!values.detailRequirements || !values.detailRequirements.trim()) {
      errors.detailRequirements = 'This is a required field';
    }

    // Quantity validation
    if (!values.quantity || !values.quantity.trim()) {
      errors.quantity = 'This is a required field';
    } else {
      const quantityNum = Number(values.quantity);
      if (isNaN(quantityNum) || quantityNum < 1 || quantityNum > 9999999999) {
        errors.quantity = 'Please enter a valid quantity between 1 and 9999999999';
      }
    }

    // Unit validation
    if (!values.unit || !values.unit.trim()) {
      errors.unit = 'This is a required field';
    }

    // Expiry Date validation
    if (!values.expiryDate) {
      errors.expiryDate = 'This is a required field';
    }

    // Delivery Address validation
    if (sourcing !== 'ppd' && !values.selectedDeliveryAddressId) {
      errors.selectedDeliveryAddressId = 'This is a required field';
    }

    // Expected Delivery Date validation
    if (!values.expectedDeliveryDate) {
      errors.expectedDeliveryDate = 'This is a required field';
    }

    // Integrity Tracker validation
    if (!values.integrityTracker) {
      errors.integrityTracker = 'This is a required field';
    }

    return errors;
  };

  return (
    <>
      <div className={styles.pageWrapper}>
        <div className={styles.inner}>
          <header className={styles.pageHeader}>
            <button
              onClick={() => router.back()}
              className={styles.backButton}
              aria-label="Go back"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className={styles.pageTitle}>
               {sourcing === 'ppd'? "Need Packers, Processors & Distributors" : sourcing === 'logistics'? "Need Transport & Logistics" : "Looking for Sellers & Farmers"} 
              </h1>
            </div>
          </header>
          <Formik
            innerRef={formRef}
            initialValues={initialValues}
            enableReinitialize={false}
            validate={validate}
            validateOnBlur={true}
            validateOnChange={false}
            onSubmit={(values, { setSubmitting, setTouched }) => {
              // Mark all fields as touched to show validation errors
              setTouched({
                productName: true,
                detailRequirements: true,
                quantity: true,
                unit: true,
                expectedPrice: sourcing !== 'ppd' ? true : false,
                expiryDate: true,
                selectedDeliveryAddressId: sourcing !== 'ppd' ? true : false,
                expectedDeliveryDate: true,
                integrityTracker: true,
              });
              
              // Trigger validation for all fields
              const validationErrors = validate(values);
              if (Object.keys(validationErrors).length > 0) {
                setSubmitting(false);
                return;
              }
              handleRaiseRequest(values);
            }}
          >
            {({
              values,
              errors,
              touched,
              handleChange,
              handleSubmit,
              setFieldValue,
              setFieldTouched,
            }) => {
              const addPreferredLocation = (nextLocation: string) => {
                const normalized = nextLocation.trim();
                if (!normalized) {
                  return;
                }
                if (
                  values.preferredLocations.some(
                    (location) =>
                      location.toLowerCase() === normalized.toLowerCase()
                  )
                ) {
                  return;
                }
                const updated = [...values.preferredLocations, normalized];
                setFieldValue('preferredLocations', updated);
                setPreferredLocationInput('');
              };

              const handlePreferredLocationSubmit = () => {
                addPreferredLocation(preferredLocationInput);
              };

              const handlePreferredLocationKeyDown = (
                event: React.KeyboardEvent<HTMLInputElement>
              ) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  handlePreferredLocationSubmit();
                }
              };

              const handleRemovePreferredLocation = (location: string) => {
                const updated = values.preferredLocations.filter(
                  (item) => item !== location
                );
                setFieldValue('preferredLocations', updated);
              };

              const handleSelectAddress = (address: DeliveryAddress) => {
                setSelectedAddressId(address.id);
                setFieldValue('selectedDeliveryAddressId', address.id);
                setFieldTouched('selectedDeliveryAddressId', true);
              };

              const handleRemoveAddress = (
                event: React.MouseEvent<HTMLButtonElement>,
                address: DeliveryAddress
              ) => {
                event.stopPropagation();
                const isDefault = address.id.startsWith('buyer-address-');
                const isTemp = address.id.startsWith('temp-address-');
                if (isDefault || isTemp) {
                  toast.error(
                    'This address is linked to your profile and cannot be removed.'
                  );
                  return;
                }
                const updated = values.deliveryAddresses.filter(
                  (item) => item.id !== address.id
                );
                setDeliveryAddresses(updated);
                setFieldValue('deliveryAddresses', updated);
                if (selectedAddressId === address.id) {
                  const fallback = updated[0]?.id || null;
                  setSelectedAddressId(fallback);
                  setFieldValue('selectedDeliveryAddressId', fallback);
                }
              };

              const handleNewAddressFieldChange = (
                field: keyof NewDeliveryAddress,
                value: string
              ) => {
                setNewAddress((prev) => ({ ...prev, [field]: value }));
                if (addressErrors[field]) {
                  setAddressErrors((prevErrors) => {
                    const updatedErrors = { ...prevErrors };
                    delete updatedErrors[field];
                    return updatedErrors;
                  });
                }
              };

              const handleSaveNewAddress = async () => {
                const requiredFields: (keyof NewDeliveryAddress)[] = [
                  'addressLine1',
                  'city',
                  'state',
                  'country',
                  'zipCode',
                ];
                const validationErrors: Partial<
                  Record<keyof NewDeliveryAddress, string>
                > = {};

                requiredFields.forEach((field) => {
                  if (!newAddress[field] || !newAddress[field]?.trim()) {
                    validationErrors[field] = 'This field is required.';
                  }
                });

                if (Object.keys(validationErrors).length) {
                  setAddressErrors(validationErrors);
                  return;
                }

                try {
                  setLoading(true);
                  
                  // Save address to API
                  const { data: saveAddressData } = await saveAddressMutation({
                    variables: {
                      input: {
                        addressLine1: newAddress.addressLine1.trim(),
                        addressLine2: newAddress.addressLine2?.trim() || null,
                        city: newAddress.city.trim(),
                        state: newAddress.state.trim(),
                        country: newAddress.country.trim(),
                        zipCode: newAddress.zipCode.trim(),
                      },
                    },
                  });

                  if (saveAddressData?.addMyAddress?.success) {
                    toast.success('Address saved successfully!');
                    
                    // Refetch addresses to get the new address with ID from API
                    await refetchAddresses();
                    
                    // The address will be added via the useEffect that watches addressesData
                    // For now, add it locally with a temporary ID
                    const tempId = `temp-address-${Date.now()}`;
                    const addressToAdd: DeliveryAddress = {
                      id: tempId,
                      addressLine1: newAddress.addressLine1.trim(),
                      addressLine2: newAddress.addressLine2?.trim() || '',
                      city: newAddress.city.trim(),
                      state: newAddress.state.trim(),
                      country: newAddress.country.trim(),
                      zipCode: newAddress.zipCode.trim(),
                      contactName: newAddress.contactName?.trim(),
                      contactPhone: newAddress.contactPhone?.trim(),
                    };

                    const updated = [addressToAdd, ...values.deliveryAddresses];
                    setDeliveryAddresses(updated);
                    setFieldValue('deliveryAddresses', updated);
                    setSelectedAddressId(tempId);
                    setFieldValue('selectedDeliveryAddressId', tempId);
                    setNewAddress(EMPTY_DELIVERY_ADDRESS);
                    setAddressErrors({});
                    setShowAddressForm(false);
                  } else {
                    toast.error(saveAddressData?.addMyAddress?.message || 'Failed to save address');
                  }
                } catch (error: any) {
                  console.error('Error saving address:', error);
                  toast.error(error.message || 'Failed to save address');
                } finally {
                  setLoading(false);
                }
              };

              const handleCancelNewAddress = () => {
                setShowAddressForm(false);
                setNewAddress(EMPTY_DELIVERY_ADDRESS);
                setAddressErrors({});
              };

              return (
                <>
                  <form onSubmit={handleSubmit} className={styles.form}>
                    <div className={styles.fieldGroup}>
                      <label
                        className={styles.fieldLabel}
                        htmlFor="productName"
                      >
                        Requirement Title
                      </label>
                      {errors.productName && touched.productName && (
                        <div className={styles.errorMessage}>
                          <span className={styles.errorIcon}>⚠</span>
                          <span>{errors.productName}</span>
                        </div>
                      )}
                      <input
                        type="text"
                        id="productName"
                        name="productName"
                        className={styles.inputControl}
                        placeholder="Enter a title for your requirement*"
                        value={productName}
                        onChange={(event) =>
                          handleProductNameChange(event, setFieldValue)
                        }
                        onBlur={() => {
                          setFieldValue('productName', productName);
                          setFieldTouched('productName', true);
                        }}
                      />
                    </div>
                    <section className={styles.sectionCard}>
                      <header className={styles.sectionHeader}>
                        <div>
                          <h2 className={styles.sectionTitle}>
                            Requirement Details
                          </h2>
                        </div>
                      </header>

                      <div className={styles.fieldGroup}>
                        <label
                          className={styles.fieldLabel}
                          htmlFor="detailRequirements"
                        >
                          Requirement Description
                        </label>
                        {errors.detailRequirements &&
                          touched.detailRequirements && (
                            <div className={styles.errorMessage}>
                              <span className={styles.errorIcon}>⚠</span>
                              <span>{errors.detailRequirements}</span>
                            </div>
                          )}
                        <textarea
                          id="detailRequirements"
                          name="detailRequirements"
                          className={styles.textareaControl}
                          rows={6}
                          placeholder="Describe what you need, key specifications, packaging details, quality standards, or certifications.*"
                          value={values.detailRequirements}
                          onChange={handleChange}
                          onBlur={() => {
                            setFieldValue(
                              'detailRequirements',
                              values.detailRequirements
                            );
                            setFieldTouched('detailRequirements', true);
                          }}
                        />
                      </div>
                      <div className={styles.fieldGroup}>
                        <div className={styles.sectionSubheader}>
                          <label className={styles.fieldLabel}>
                            Attachments
                          </label>
                          <span className={styles.helperText}>
                            Max size: 10 MB. Supported types: .jpg, .jpeg, .png,
                            .pdf, .mp4. Maximum of 6 files.
                          </span>
                        </div>
                        <div className={styles.uploadArea}>
                          <input
                            id="attachment-upload"
                            type="file"
                            disabled={isLoading}
                            className={styles.uploadInput}
                            accept=".png,.jpeg,.jpg,.pdf,.mp4"
                            onChange={(event) =>
                              handleUploadDocx(event, values, setFieldValue)
                            }
                          />
                          <label
                            htmlFor="attachment-upload"
                            className={styles.uploadButton}
                          >
                            <div className={styles.uploadIcon}>
                              <i className="bi bi-upload"></i>
                            </div>
                            <span className={styles.uploadText}>
                              Upload files
                            </span>
                          </label>
                        </div>
                        {values.attachments?.length > 0 && (
                          <div className={styles.attachmentList}>
                            {values.attachments.map(
                              (media: any, index: number) => (
                                <div
                                  key={media?.id || index}
                                  className={styles.attachmentCard}
                                >
                                  <div className={styles.attachmentPreview}>
                                    {media?.type === 'image' ? (
                                      <img
                                        alt={media?.name || 'attachment'}
                                        src={media?.url}
                                      />
                                    ) : media?.name
                                        ?.toLowerCase()
                                        .includes('doc') ||
                                      media?.name
                                        ?.toLowerCase()
                                        .includes('docx') ? (
                                      <img
                                        alt={media?.name || 'attachment'}
                                        src="https://cdn-icons-png.flaticon.com/512/3997/3997559.png"
                                      />
                                    ) : media?.type === 'video' ? (
                                      <i className="bi bi-file-earmark-play"></i>
                                    ) : (
                                      <img
                                        alt={media?.name || 'attachment'}
                                        src="https://wtx-cdn.s3.amazonaws.com/img/PDF_file_icon.svg.png"
                                      />
                                    )}
                                  </div>
                                  <div className={styles.attachmentMeta}>
                                    <p className={styles.attachmentName}>
                                      {media?.name || media?.id}
                                    </p>
                                    <button
                                      type="button"
                                      className={styles.attachmentRemove}
                                      onClick={() => {
                                        const updatedMedias =
                                          values.attachments?.filter(
                                            (_: any, mediaIndex: number) =>
                                              mediaIndex !== index
                                          );
                                        setFiles(updatedMedias);
                                        setFieldValue(
                                          'attachments',
                                          updatedMedias
                                        );
                                      }}
                                    >
                                      <i className="bi bi-x"></i>
                                    </button>
                                  </div>
                                </div>
                              )
                            )}
                          </div>
                        )}
                        {errors.attachments &&
                          touched.attachments &&
                          typeof errors.attachments === 'string' && (
                            <p className={styles.errorText}>
                              {errors.attachments}
                            </p>
                          )}
                      </div>
                    </section>

                    <section className={styles.sectionCard}>
                      <header className={styles.sectionHeader}>
                        <div>
                          <h2 className={styles.sectionTitle}>Specify Needs</h2>
                        </div>
                      </header>
                      <div className={styles.specifyRow}>
                        <div className={styles.specifyItem}>
                          <p className={styles.specifyLabel}>
                            Required Quantity
                          </p>
                          {(errors.quantity || errors.unit) &&
                            (touched.quantity || touched.unit) && (
                              <div className={styles.errorMessage}>
                                <span className={styles.errorIcon}>⚠</span>
                                <span>
                                  {errors.quantity || errors.unit}
                                </span>
                              </div>
                            )}
                          <div className={styles.specifyValueRow}>
                            <input
                              id="quantity"
                              className={styles.specifyInput}
                              name="quantity"
                              placeholder="Enter quantity*"
                              type="number"
                              min="1"
                              max="9999999999"
                              step="1"
                              value={values.quantity}
                              onChange={(event) => {
                                const inputValue = event.target.value;
                                if (
                                  inputValue === '' ||
                                  (parseInt(inputValue, 10) >= 1 &&
                                    parseInt(inputValue, 10) <= 9999999999)
                                ) {
                                  setFieldValue('quantity', inputValue);
                                }
                              }}
                              onBlur={() => {
                                setFieldValue('quantity', values.quantity);
                                setFieldTouched('quantity', true);
                              }}
                              onKeyDown={(event) => {
                                if (event.key === '.' || event.key === '-') {
                                  event.preventDefault();
                                }
                              }}
                            />
                            <select
                              className={styles.specifySelect}
                              name="unit"
                              onChange={handleChange}
                              value={values.unit || ''}
                              onBlur={() => {
                                setFieldValue('unit', values.unit);
                                setFieldTouched('unit', true);
                              }}
                            >
                              <option value="" disabled>
                                Unit*
                              </option>
                              <option value="tons">Tons</option>
                              <option value="kilograms">Kilograms</option>
                              <option value="meters">Meters</option>
                              <option value="units">Units</option>
                              <option value="liters">Litres</option>
                            </select>
                          </div>
                        </div>

                        <div
                          className={`${styles.specifyItem} ${styles.trackerInline}`}
                        >
                          <div className={styles.trackerInlineLabel}>
                            <span>Require Integrity Tracker?</span>
                            <ToolTip text="aaa">
                              <div>
                                {/* <span className="form-label-custom me-2 fw-bold">
                          Make sure you include:
                        </span> */}
                                <p className="form-label-custom me-2">
                                  The Integrity Tracker is a feature that
                                  ensures the security and accuracy of your
                                  shipment data. By opting in, you can:
                                </p>
                                <p className="form-label-custom me-2 m-0">
                                  <b>Monitor Changes</b>: Keep track of any
                                  modifications to your shipment details in
                                  real-time.
                                </p>
                                <p className="form-label-custom me-2 m-0">
                                  <b>Ensure Accuracy</b>: Verify that your data
                                  remains consistent and unaltered from origin
                                  to destination.
                                </p>
                                <p className="form-label-custom me-2 m-0">
                                  <b>Receive Alerts</b>: Get immediate
                                  notifications if any unexpected changes occur,
                                  helping to prevent potential issues.
                                </p>
                                <p className="form-label-custom me-2 m-0">
                                  <b>Maintain Records</b>: Access detailed logs
                                  for auditing and compliance purposes.
                                </p>
                                <p className="form-label-custom me-2 mb-2 mt-2">
                                  Opting in enhances the reliability of your
                                  shipment information, providing peace of mind
                                  and safeguarding your goods.
                                </p>
                                <p className="form-label-custom me-2">
                                  Note: Opting for integrity tracker may result
                                  in higher quotation amount
                                </p>
                              </div>
                            </ToolTip>
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
                            {errors.integrityTracker &&
                              touched.integrityTracker && (
                                <div className={styles.errorMessage}>
                                  <span className={styles.errorIcon}>⚠</span>
                                  <span>{errors.integrityTracker}</span>
                                </div>
                              )}
                            <select
                              className={`${styles.specifySelect} ${styles.inlineSelect}`}
                              value={values.integrityTracker}
                              onChange={(event) => {
                                setFieldValue(
                                  'integrityTracker',
                                  event.target.value as IntegrityTrackerOption
                                );
                                setOpenTracker(event.target.value === 'No');
                              }}
                              onBlur={() => {
                                setFieldTouched('integrityTracker', true);
                              }}
                            >
                              <option value="" disabled>
                                Select*
                              </option>
                              <option value="Yes">Yes</option>
                              <option value="No">No</option>
                            </select>
                          </div>
                        </div>

                        <div className={styles.specifyItem}>
                          <p className={styles.specifyLabel}>
                            Expected Delivery Date
                          </p>
                          {errors.expectedDeliveryDate &&
                            touched.expectedDeliveryDate && (
                              <div className={styles.errorMessage}>
                                <span className={styles.errorIcon}>⚠</span>
                                <span>{errors.expectedDeliveryDate}</span>
                              </div>
                            )}
                          <div className={styles.expectedDatePicker}>
                            <ReactDatePicker
                              placeholderText="DD/MM/YY*"
                              dateFormat="dd/MM/yyyy"
                              selected={
                                values.expectedDeliveryDate
                                  ? new Date(values.expectedDeliveryDate as any)
                                  : null
                              }
                              onChange={(date) => {
                                setFieldValue('expectedDeliveryDate', date);
                              }}
                              onBlur={() => {
                                setFieldTouched('expectedDeliveryDate', true);
                              }}
                              minDate={new Date()}
                            />
                          </div>
                        </div>
                        {sourcing === 'ppd' && (
                        <div className={styles.specifyItem}>
                          <p className={styles.specifyLabel}>
                          Expected Price ($)
                          </p>
                          {errors.expectedPrice &&
                            touched.expectedPrice && (
                              <div className={styles.errorMessage}>
                                <span className={styles.errorIcon}>⚠</span>
                                <span>{errors.expectedPrice}</span>
                              </div>
                            )}
                          <div className={styles.expectedPrice}>
                          <input
                        type="number"
                        id="expectedPrice"
                        name="expectedPrice"
                        className={styles.inputControl}
                        placeholder="Enter Expected Price ($)*"
                        value={expectedPrice}
                        onChange={(event) =>
                          handleExpectedPriceChange(event, setFieldValue)
                        }
                        onBlur={() => {
                          setFieldValue('expectedPrice', expectedPrice);
                          setFieldTouched('expectedPrice', true);
                        }}
                      />
                          </div>
                        </div>
                        )}
                      </div>
                    </section>

                    <section className={styles.sectionCard}>
                      <header className={styles.sectionHeader}>
                        <div>
                          <h2 className={styles.sectionTitle}>
                            Preferred Vendor Location
                          </h2>
                        </div>
                      </header>
                      <div className={styles.fieldGroup}>
                        <label
                          className={styles.fieldLabel}
                          htmlFor="preferredLocationInput"
                        >
                          Choose location
                        </label>
                        <div
                          className={styles.locationInputRow}
                          style={{ position: 'relative' }}
                        >
                          <input
                            ref={preferredLocationInputRef}
                            id="preferredLocationInput"
                            type="text"
                            className={styles.inputControl}
                            placeholder="Type a city, state, or country"
                            value={preferredLocationInput}
                            onChange={(event) =>
                              setPreferredLocationInput(event.target.value)
                            }
                            onKeyDown={handlePreferredLocationKeyDown}
                          />
                        </div>
                        {values.preferredLocations.length > 0 && (
                          <div className={styles.tagList}>
                            {values.preferredLocations.map((location) => (
                              <span key={location} className={styles.tag}>
                                {location}
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleRemovePreferredLocation(location)
                                  }
                                  aria-label={`Remove ${location}`}
                                >
                                  <i className="bi bi-x"></i>
                                </button>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </section>
                      {sourcing !== 'ppd' && (
                    <section className={styles.sectionCard}>
                      <header className={styles.sectionHeader}>
                        <div>
                          <h2 className={styles.sectionTitle}>
                            Delivery Address
                          </h2>
                        </div>
                      </header>

                      {errors.selectedDeliveryAddressId &&
                        touched.selectedDeliveryAddressId && (
                          <div className={styles.errorMessage}>
                            <span className={styles.errorIcon}>⚠</span>
                            <span>{errors.selectedDeliveryAddressId}</span>
                          </div>
                        )}
                      <div className={styles.addressList}>
                        {addressesLoading ? (
                          <div className={styles.emptyAddressState}>
                            <p>Loading addresses...</p>
                          </div>
                        ) : values.deliveryAddresses.length > 0 ? (
                          values.deliveryAddresses.map((address) => {
                            const contactLine = [
                              address.contactName,
                              address.contactPhone,
                            ]
                              .filter(Boolean)
                              .join(', ');
                            const regionLine = [
                              address.city,
                              address.state,
                              address.country,
                            ]
                              .filter(Boolean)
                              .join(', ');

                            return (
                              <div
                                key={address.id}
                                className={`${styles.addressCard} ${
                                  values.selectedDeliveryAddressId ===
                                  address.id
                                    ? styles.addressCardSelected
                                    : ''
                                }`}
                                role="button"
                                tabIndex={0}
                                onClick={() => handleSelectAddress(address)}
                                onKeyDown={(event) => {
                                  if (
                                    event.key === 'Enter' ||
                                    event.key === ' '
                                  ) {
                                    event.preventDefault();
                                    handleSelectAddress(address);
                                  }
                                }}
                              >
                                <div className={styles.addressContent}>
                                  <p className={styles.addressTitle}>
                                    {address.contactName || 'Delivery Address'}
                                  </p>
                                  <p className={styles.addressLine}>
                                    {address.addressLine1}
                                    {address.addressLine2
                                      ? `, ${address.addressLine2}`
                                      : ''}
                                  </p>
                                  <p className={styles.addressLine}>
                                    {regionLine}
                                    {address.zipCode
                                      ? `, ${address.zipCode}`
                                      : ''}
                                  </p>
                                  {contactLine && (
                                    <p className={styles.addressLine}>
                                      {contactLine}
                                    </p>
                                  )}
                                  {!address.id.startsWith('buyer-address-') && !address.id.startsWith('temp-address-') && (
                                    <button
                                      type="button"
                                      className={styles.removeAddressLink}
                                      onClick={(event) =>
                                        handleRemoveAddress(event, address)
                                      }
                                    >
                                      Remove
                                    </button>
                                  )}
                                </div>
                                <div className={styles.addressRadio}>
                                  <input
                                    type="radio"
                                    name="selectedDeliveryAddress"
                                    checked={
                                      values.selectedDeliveryAddressId ===
                                      address.id
                                    }
                                    onChange={() =>
                                      handleSelectAddress(address)
                                    }
                                  />
                                  <span></span>
                                </div>
                              </div>
                            );
                          })
                        ) : (
                          <div className={styles.emptyAddressState}>
                            <p>No delivery address added yet.</p>
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        className={styles.addAddressButton}
                        onClick={() => setShowAddressForm(true)}
                      >
                        + Add New Address
                      </button>

                      {showAddressForm && (
                        <div className={styles.addressForm}>
                          <div className={styles.formRow}>
                            <div className={styles.fieldGroup}>
                              <label
                                className={styles.fieldLabel}
                                htmlFor="newAddressLine1"
                              >
                                Address Line 1
                                <span className={styles.required}>*</span>
                              </label>
                              <input
                                ref={addressLine1Ref}
                                id="newAddressLine1"
                                type="text"
                                className={styles.inputControl}
                                value={newAddress.addressLine1}
                                onChange={(event) =>
                                  handleNewAddressFieldChange(
                                    'addressLine1',
                                    event.target.value
                                  )
                                }
                                placeholder="Start typing address..."
                              />
                              {addressErrors.addressLine1 && (
                                <p className={styles.errorText}>
                                  {addressErrors.addressLine1}
                                </p>
                              )}
                            </div>
                            <div className={styles.fieldGroup}>
                              <label
                                className={styles.fieldLabel}
                                htmlFor="newAddressLine2"
                              >
                                Address Line 2
                              </label>
                              <input
                                id="newAddressLine2"
                                type="text"
                                className={styles.inputControl}
                                value={newAddress.addressLine2}
                                onChange={(event) =>
                                  handleNewAddressFieldChange(
                                    'addressLine2',
                                    event.target.value
                                  )
                                }
                              />
                            </div>
                          </div>

                          <div className={styles.formRow}>
                            <div className={styles.fieldGroup}>
                              <label
                                className={styles.fieldLabel}
                                htmlFor="newAddressCity"
                              >
                                City
                                <span className={styles.required}>*</span>
                              </label>
                              <input
                                id="newAddressCity"
                                type="text"
                                className={styles.inputControl}
                                value={newAddress.city}
                                onChange={(event) =>
                                  handleNewAddressFieldChange(
                                    'city',
                                    event.target.value
                                  )
                                }
                              />
                              {addressErrors.city && (
                                <p className={styles.errorText}>
                                  {addressErrors.city}
                                </p>
                              )}
                            </div>
                            <div className={styles.fieldGroup}>
                              <label
                                className={styles.fieldLabel}
                                htmlFor="newAddressState"
                              >
                                State / Province
                                <span className={styles.required}>*</span>
                              </label>
                              <input
                                id="newAddressState"
                                type="text"
                                className={styles.inputControl}
                                value={newAddress.state}
                                onChange={(event) =>
                                  handleNewAddressFieldChange(
                                    'state',
                                    event.target.value
                                  )
                                }
                              />
                              {addressErrors.state && (
                                <p className={styles.errorText}>
                                  {addressErrors.state}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className={styles.formRow}>
                            <div className={styles.fieldGroup}>
                              <label
                                className={styles.fieldLabel}
                                htmlFor="newAddressCountry"
                              >
                                Country
                                <span className={styles.required}>*</span>
                              </label>
                              <input
                                id="newAddressCountry"
                                type="text"
                                className={styles.inputControl}
                                value={newAddress.country}
                                onChange={(event) =>
                                  handleNewAddressFieldChange(
                                    'country',
                                    event.target.value
                                  )
                                }
                              />
                              {addressErrors.country && (
                                <p className={styles.errorText}>
                                  {addressErrors.country}
                                </p>
                              )}
                            </div>
                            <div className={styles.fieldGroup}>
                              <label
                                className={styles.fieldLabel}
                                htmlFor="newAddressZip"
                              >
                                Zip / Postal Code
                                <span className={styles.required}>*</span>
                              </label>
                              <input
                                id="newAddressZip"
                                type="text"
                                className={styles.inputControl}
                                value={newAddress.zipCode}
                                onChange={(event) =>
                                  handleNewAddressFieldChange(
                                    'zipCode',
                                    event.target.value
                                  )
                                }
                              />
                              {addressErrors.zipCode && (
                                <p className={styles.errorText}>
                                  {addressErrors.zipCode}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className={styles.addressFormActions}>
                            <button
                              type="button"
                              className={styles.ghostButton}
                              onClick={handleCancelNewAddress}
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              className={styles.primaryButton}
                              onClick={handleSaveNewAddress}
                            >
                              Save address
                            </button>
                          </div>
                        </div>
                      )}
                    </section>
  )}
                    <div className={styles.footerBar}>
                      <div className={styles.footerDateField}>
                   
                        <div className={styles.footerDatePicker}>
                        {errors.expiryDate && touched.expiryDate && (
                          <div className={styles.errorMessage}>
                            <span className={styles.errorIcon}>⚠</span>
                            <span>{errors.expiryDate}</span>
                          </div>
                        )}
                          <ReactDatePicker
                            showIcon
                            showTimeSelect
                            timeFormat="HH:mm:ss"
                            timeIntervals={15}
                            minDate={new Date()}
                            autoComplete="off"
                            placeholderText="RFQ Expiry Date*"
                            filterTime={(time) => {
                              const now = new Date();
                              const selectedDate = new Date(time);
                              const isToday =
                                selectedDate.toDateString() ===
                                now.toDateString();
                              if (isToday) {
                                return selectedDate.getTime() > now.getTime();
                              }
                              return true;
                            }}
                            name="expiryDate"
                            dateFormat="dd/MM/yyyy HH:mm:ss"
                            icon={
                              <img
                                src={datepickerImage.src}
                                alt="datepicker"
                                className="cursor-pointer"
                              />
                            }
                            selected={
                              values.expiryDate
                                ? new Date(values.expiryDate as any)
                                : null
                            }
                            onChange={(date: any) => {
                              if (!date) {
                                setFieldValue('expiryDate', null);
                                return;
                              }
                              const now = new Date();
                              const selected = new Date(date);
                              const isToday =
                                selected.toDateString() === now.toDateString();
                              if (
                                isToday &&
                                selected.getTime() <= now.getTime()
                              ) {
                                setFieldValue('expiryDate', now);
                                return;
                              }
                              setFieldValue('expiryDate', selected);
                            }}
                            onBlur={() => {
                              setFieldValue('expiryDate', values.expiryDate);
                              setFieldTouched('expiryDate', true);
                            }}
                          />
                        </div>
                      </div>
                      <div className={styles.footerButtons}>
                        <button
                          type="button"
                          className={styles.cancelButton}
                          onClick={() => router.back()}
                        >
                          Cancel
                        </button>
                        <button
                          className={styles.submitButton}
                          type="submit"
                          disabled={loading}
                        >
                          {!loading ? (
                            'Submit'
                          ) : (
                            <>
                              <span
                                className="spinner-border spinner-border-sm loader-btn"
                                role="status"
                                aria-hidden="true"
                              ></span>
                              <span className="sr-only"> Loading...</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </form>
                  {openTracker && (
                    <IntegrityTracker
                      onClose={() => setOpenTracker(false)}
                      setFieldValue={setFieldValue}
                      setOpenTracker={setOpenTracker}
                    />
                  )}
                  {showAddressPopUp && (
                    <AddressModal
                      onClose={() => setShowAddressPopup(false)}
                      buyerData={buyerData}
                    />
                  )}
                </>
              );
            }}
          </Formik>
        </div>
      </div>
      <>
        {open && (
          <SucessModal
            title="RFQ Raised Successfully!"
            btnName="Go back to RFQ Tab"
            successHandler={() => {
              router.back();
              setOpen(false);
              window.location.href = '/app/new-rfq';
            }}
          />
        )}
      </>
    </>
  );
};

export default ViewRaisedDetails;
