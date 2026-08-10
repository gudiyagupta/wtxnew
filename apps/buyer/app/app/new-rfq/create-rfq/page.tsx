'use client';

import { useMutation, useQuery } from '@apollo/client';
import { Formik, FormikProps } from 'formik';
import { useRouter } from 'next/navigation';
import React, { useEffect, useRef, useState, useMemo } from 'react';
import { Storage } from 'aws-amplify';
import { toast } from 'react-hot-toast';
import ReactDatePicker from 'react-datepicker';
import { offset } from '@floating-ui/dom';
import { IoWarning, IoCalendarOutline, IoChevronDown } from 'react-icons/io5';
import { RiDeleteBinLine } from 'react-icons/ri';

// Static imports
import ToolTip from '../../../../components/tooltip/variant';
import { GET_PROFILE_INFO, RAISE_OPEN_RFQ } from '../../../../graphql/queries';
import {
  GER_ADDRESS,
  RAISE_OPEN_RFQ_PPD,
  SAVE_ADDRESS,
  GET_RFQ_QUOTE_DETAIL,
  GET_PPDRFQ_DETAILS,
} from '../../../../graphql/queries/new-rfq/new-rfq';
import SucessModal from '../../../../components/modal/success-modal';
import datepickerImage from '../../../../assets/datepicker.png';

// css
import 'react-datepicker/dist/react-datepicker.css';
import IntegrityTracker from 'apps/buyer/components/integrityTracker/tracker';
import AddressModal from 'apps/buyer/components/integrityTracker/addressModal';
import {
  formatCalendarDateTimeUtcForApi,
  getMinRfqExpiryDate,
  parseDatePreservingLocalDate,
  UNIT_OPTIONS,
} from '@wtx/helper';
import { getKycStatus } from 'apps/buyer/utils/functions';
import { trackMixpanelEvent } from 'apps/buyer/utils/mixPanel';
import { BUYER_RFQSELLER_RAISEDRFQ } from 'apps/buyer/constants/mix_panel_constant';
import { PROHIBITED_CHARS_REGEX } from 'apps/buyer/constants/regex';
import Cookies from 'js-cookie';
import axios from 'axios';
import { PUBLIC_AI_TOP_MATCH } from 'apps/buyer/constants/env';
import styles from './raise-open-rfq.module.css';
import { useSearchParams } from 'next/navigation';
import { TopHeader } from 'apps/buyer/components/new-rfq/common/topHeader';
import { DocumentUpload } from 'apps/buyer/components/new-rfq/create-gox-rfq';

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
  email?: string;
  phoneNumber?: string;
  addressLableName?: string;
  isDefault?: boolean;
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
  email: '',
  phoneNumber: '',
  addressLableName: '',
  isDefault: false,
};

const sanitizeAddress = (
  address: DeliveryAddress
): Record<string, string | boolean | null | undefined> => {
  // Map DeliveryAddress fields to the keys expected by RFQAddressInput.
  // `addressLableName` -> `addressLabel`, and `contactPhone` falls back into
  // `phoneNumber` since RFQAddressInput has no `contactPhone` field.
  const fieldMap: Record<string, keyof DeliveryAddress> = {
    addressLine1: 'addressLine1',
    addressLine2: 'addressLine2',
    city: 'city',
    state: 'state',
    country: 'country',
    zipCode: 'zipCode',
    addressLabel: 'addressLableName',
    contactName: 'contactName',
    email: 'email',
    phoneNumber: 'phoneNumber',
  };
  const result: Record<string, string | boolean | null | undefined> = {};
  for (const [outputKey, sourceKey] of Object.entries(fieldMap)) {
    const value = address[sourceKey];
    if (value !== undefined && value !== null && value !== '') {
      result[outputKey] = value as string;
    }
  }
  // Ensure phoneNumber is populated from contactPhone when phoneNumber is absent.
  if (!result.phoneNumber && address.contactPhone) {
    result.phoneNumber = address.contactPhone;
  }
  // Always include isDefault so the address payload carries the default flag.
  result.isDefault =
    typeof address.isDefault === 'boolean' ? address.isDefault : null;
  return result;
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
  const addPreferredLocationRef = useRef<((location: string) => void) | null>(null);
  const unitDropdownRef = useRef<HTMLDivElement>(null);
  const [unitDropdownOpen, setUnitDropdownOpen] = useState(false);
  const integrityDropdownRef = useRef<HTMLDivElement>(null);
  const [integrityDropdownOpen, setIntegrityDropdownOpen] = useState(false);

  const searchParams = useSearchParams();
  const sourcing = searchParams.get('sourcing');
  const rfqId = searchParams.get('rfqId');
  const mode = searchParams.get('mode');
  const type = searchParams.get('type');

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
  const {
    data: addressesData,
    loading: addressesLoading,
    refetch: refetchAddresses,
  } = useQuery(GER_ADDRESS, {
    skip: !buyerId,
    fetchPolicy: 'network-only',
  });

  // Mutation to save new address
  const [saveAddressMutation] = useMutation(SAVE_ADDRESS);

  // Check if in detail mode
  const isDetailMode = Boolean(mode === 'detail' && rfqId);

  // Fetch RFQ details for sellers when in detail mode
  const {
    data: sellerRFQDetailData,
    loading: sellerRFQDetailLoading,
    error: sellerRFQDetailError,
  } = useQuery(GET_RFQ_QUOTE_DETAIL, {
    variables: {
      input: {
        rfqId: rfqId || null,
        quoteId: null,
        rfqType: type === 'open' ? 'Open' : 'Invited',
      },
    },
    skip: !isDetailMode || sourcing !== 'sellers',
    fetchPolicy: 'network-only',
  });

  // Fetch RFQ details for PPD when in detail mode
  const {
    data: ppdRFQDetailData,
    loading: ppdRFQDetailLoading,
    error: ppdRFQDetailError,
  } = useQuery(GET_PPDRFQ_DETAILS, {
    variables: {
      input: {
        rfqId: rfqId || null,
        quoteId: null,
      },
    },
    skip: !isDetailMode || sourcing !== 'ppd',
    fetchPolicy: 'network-only',
  });

  useEffect(() => {
    getBuyerID();
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty('--ai-search-bar-offset', '96px');
    return () => {
      document.documentElement.style.removeProperty('--ai-search-bar-offset');
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (unitDropdownRef.current && !unitDropdownRef.current.contains(e.target as Node)) {
        setUnitDropdownOpen(false);
      }
      if (integrityDropdownRef.current && !integrityDropdownRef.current.contains(e.target as Node)) {
        setIntegrityDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }

    const redirectTimer = setTimeout(() => {
      setOpen(false);
      router.push('/app/new-rfq');
    }, 3000);

    return () => clearTimeout(redirectTimer);
  }, [open, router]);

  const resolveExpectedDeliveryDate = (rfqData: any) => {
    const rawDate = rfqData.expectedDeliveryDate || rfqData?.quote?.expectedDeliveryDate;
    if (rawDate) {
      return parseDatePreservingLocalDate(rawDate);
    }

    const estimateTimeSource =
      rfqData?.estimateTime ?? rfqData?.quote?.estimateTime;
    const estimateTime =
      Array.isArray(estimateTimeSource) ? estimateTimeSource[0] : estimateTimeSource;
    const estimateDays =
      estimateTime !== undefined && estimateTime !== null ? Number(estimateTime) : NaN;
    if (Number.isFinite(estimateDays)) {
      try {
        const base = rfqData?.createdAt ? new Date(rfqData.createdAt) : new Date();
        if (isNaN(base.getTime())) return null;
        const result = new Date(base);
        result.setDate(result.getDate() + estimateDays);
        return result;
      } catch {
        return null;
      }
    }

    return null;
  };

  const buildPreferredLocationDetails = (locations: string[]) =>
    locations.map((loc) => {
      const parts = loc.split(',').map((p) => p.trim());
      return { city: parts[0] || '', state: parts[1] || '', country: parts[2] || '' };
    });

  const normalizePreferredLocations = (value: any): string[] => {
    if (!value) return [];
    if (Array.isArray(value)) {
      return value.map((loc) => String(loc).trim()).filter(Boolean);
    }
    if (typeof value === 'string') {
      return value.split(',').map((loc) => loc.trim()).filter(Boolean);
    }
    if (typeof value === 'object') {
      const parts = [
        value.addressLine1,
        value.addressLine2,
        value.city,
        value.state,
        value.country,
        value.zipCode,
      ].filter(Boolean);
      return parts.length ? [parts.join(' ')] : [];
    }
    return [];
  };

  const resolvePreferredLocations = (rfqData: any): string[] => {
    const direct = rfqData.preferredLocation || rfqData?.quote?.preferredLocation;
    if (direct) return normalizePreferredLocations(direct);

    const pickup =
      rfqData?.pickUpAddress ||
      rfqData?.pickupAddress ||
      rfqData?.quote?.pickUpAddress ||
      rfqData?.quote?.pickupAddress;
    return normalizePreferredLocations(pickup);
  };

  // Map seller RFQ data to form values
  const mapSellerRFQDataToForm = (data: any): Partial<RaiseOpenRfqFormValues> => {
    if (!data?.getRFQDetails?.data) return {};

    const rfqData = data.getRFQDetails.data;
    const formData: Partial<RaiseOpenRfqFormValues> = {
      productName: rfqData.title || rfqData.productName || '',
      detailRequirements: rfqData.detailRequirements || '',
      quantity: rfqData.quantity?.toString() || '',
      unit: rfqData.unit || '',
      expectedPrice: rfqData.productUnitPrice !== undefined && rfqData.productUnitPrice !== null
        ? rfqData.productUnitPrice.toString()
        : rfqData?.quote?.productQuotePrice !== undefined && rfqData?.quote?.productQuotePrice !== null
          ? rfqData.quote.productQuotePrice.toString()
          : '',
      expiryDate: parseDatePreservingLocalDate(rfqData.expiryDate),
      integrityTracker: rfqData.integrityTracker ? 'Yes' : 'No',
      attachments: rfqData.attachments?.map((att: any) => ({
        id: att.id || att.name,
        name: att.name || att.id,
        type: att.type || (att.url?.includes('.pdf') ? 'application' : 'image'),
        url: att.url || att.desc,
      })) || [],
      preferredLocations: resolvePreferredLocations(rfqData),
      expectedDeliveryDate: resolveExpectedDeliveryDate(rfqData),
    };

    // Map delivery address if available (check both address and deliveryAddress)
    const deliveryAddrData = rfqData.deliveryAddress || rfqData.address;
    if (deliveryAddrData) {
      const deliveryAddr: DeliveryAddress = {
        id: `detail-address-${Date.now()}`,
        addressLine1: deliveryAddrData.addressLine1 || '',
        addressLine2: deliveryAddrData.addressLine2 || '',
        city: deliveryAddrData.city || '',
        state: deliveryAddrData.state || '',
        country: deliveryAddrData.country || '',
        zipCode: deliveryAddrData.zipCode || '',
      };
      formData.deliveryAddresses = [deliveryAddr];
      formData.selectedDeliveryAddressId = deliveryAddr.id;
    }

    return formData;
  };

  // Map PPD RFQ data to form values
  const mapPPDRFQDataToForm = (data: any): Partial<RaiseOpenRfqFormValues> => {
    if (!data?.getPPDRFQDetails?.data) return {};

    const rfqData = data.getPPDRFQDetails.data;
    const formData: Partial<RaiseOpenRfqFormValues> = {
      productName: rfqData.title || rfqData.productName || '',
      detailRequirements: rfqData.additionalNotes || '',
      quantity: rfqData.quantity?.toString() || '',
      unit: rfqData.unit || '',
      expectedPrice: rfqData.expectedPrice !== undefined && rfqData.expectedPrice !== null
        ? rfqData.expectedPrice.toString()
        : rfqData?.quote?.productQuotePrice !== undefined && rfqData?.quote?.productQuotePrice !== null
          ? rfqData.quote.productQuotePrice.toString()
          : '',
      expiryDate: parseDatePreservingLocalDate(rfqData.expiryDate),
      integrityTracker: rfqData.integrityTracker ? 'Yes' : 'No',
      attachments: rfqData.attachments?.map((att: any) => ({
        id: att.id || att.name,
        name: att.name || att.id,
        type: att.type || (att.url?.includes('.pdf') ? 'application' : 'image'),
        url: att.url || att.desc,
      })) || [],
      preferredLocations: resolvePreferredLocations(rfqData),
      expectedDeliveryDate: resolveExpectedDeliveryDate(rfqData),
    };

    // Map delivery address if available
    if (rfqData.deliveryAddress) {
      const deliveryAddr: DeliveryAddress = {
        id: `detail-address-${Date.now()}`,
        addressLine1: rfqData.deliveryAddress.addressLine1 || '',
        addressLine2: rfqData.deliveryAddress.addressLine2 || '',
        city: rfqData.deliveryAddress.city || '',
        state: rfqData.deliveryAddress.state || '',
        country: rfqData.deliveryAddress.country || '',
        zipCode: rfqData.deliveryAddress.zipCode || '',
      };
      formData.deliveryAddresses = [deliveryAddr];
      formData.selectedDeliveryAddressId = deliveryAddr.id;
    }

    return formData;
  };

  // Load addresses from API when data is available
  useEffect(() => {
    // Don't overwrite addresses if we're in detail mode and have detail addresses
    if (isDetailMode) {
      return;
    }

    if (
      addressesData?.getMyAddresses?.items &&
      addressesData.getMyAddresses.items.length > 0
    ) {
      const apiAddresses: DeliveryAddress[] = addressesData.getMyAddresses.items
        .slice()
        .sort((a: any, b: any) => ((b?.isDefault === true || b?.isDefault === 'true') ? 1 : 0) - ((a?.isDefault === true || a?.isDefault === 'true') ? 1 : 0))
        .map((addr: any) => ({
          id: `buyer-address-${addr.id}`,
          addressLine1: addr.addressLine1 || '',
          addressLine2: addr.addressLine2 || '',
          city: addr.city || '',
          state: addr.state || '',
          country: addr.country || '',
          zipCode: addr.zipCode || '',
          contactName: addr.contactName || '',
          email: addr.email || '',
          phoneNumber: addr.phoneNumber || '',
          contactPhone: addr.contactPhone || '',
          addressLableName: addr.addressLableName || '',
          isDefault: addr.isDefault === true || addr.isDefault === 'true',
        }));

      // Merge API addresses with manually added addresses (avoid duplicates)
      setDeliveryAddresses((prev) => {
        // Keep only manually added addresses (not from API and not temporary)
        const manualAddresses = prev.filter(
          (addr) =>
            !addr.id.startsWith('buyer-address-') &&
            !addr.id.startsWith('temp-address-') &&
            !addr.id.startsWith('detail-address-')
        );
        // Replace temp addresses with API addresses if they match
        const tempAddresses = prev.filter((addr) =>
          addr.id.startsWith('temp-address-')
        );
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
  }, [addressesData, isDetailMode]);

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

  // Update form values when detail data loads
  useEffect(() => {
    if (isDetailMode && formRef.current) {
      if (sourcing === 'sellers' && sellerRFQDetailData) {
        const mappedData = mapSellerRFQDataToForm(sellerRFQDetailData);
        Object.keys(mappedData).forEach((key) => {
          if (mappedData[key as keyof RaiseOpenRfqFormValues] !== undefined) {
            formRef.current?.setFieldValue(
              key,
              mappedData[key as keyof RaiseOpenRfqFormValues]
            );
          }
        });
        // Update product name state
        if (mappedData.productName) {
          setProductName(mappedData.productName);
        }
        // Update expected price state (handle 0 and empty string)
        if (mappedData.expectedPrice !== undefined && mappedData.expectedPrice !== null) {
          setExpectedPrice(mappedData.expectedPrice);
        }
        // Update files state
        if (mappedData.attachments) {
          setFiles(mappedData.attachments);
        }
        // Update delivery addresses and selected address
        if (mappedData.deliveryAddresses && mappedData.deliveryAddresses.length > 0) {
          setDeliveryAddresses(mappedData.deliveryAddresses);
          if (mappedData.selectedDeliveryAddressId) {
            setSelectedAddressId(mappedData.selectedDeliveryAddressId);
          }
        } else if (mappedData.selectedDeliveryAddressId) {
          setSelectedAddressId(mappedData.selectedDeliveryAddressId);
        }
      } else if (sourcing === 'ppd' && ppdRFQDetailData) {
        const mappedData = mapPPDRFQDataToForm(ppdRFQDetailData);
        Object.keys(mappedData).forEach((key) => {
          if (mappedData[key as keyof RaiseOpenRfqFormValues] !== undefined) {
            formRef.current?.setFieldValue(
              key,
              mappedData[key as keyof RaiseOpenRfqFormValues]
            );
          }
        });
        // Update product name state
        if (mappedData.productName) {
          setProductName(mappedData.productName);
        }
        // Update expected price state (handle empty string and 0)
        if (mappedData.expectedPrice !== undefined && mappedData.expectedPrice !== null) {
          setExpectedPrice(mappedData.expectedPrice);
        }
        // Update files state
        if (mappedData.attachments) {
          setFiles(mappedData.attachments);
        }
        // Update delivery addresses and selected address
        if (mappedData.deliveryAddresses && mappedData.deliveryAddresses.length > 0) {
          setDeliveryAddresses(mappedData.deliveryAddresses);
          if (mappedData.selectedDeliveryAddressId) {
            setSelectedAddressId(mappedData.selectedDeliveryAddressId);
          }
        } else if (mappedData.selectedDeliveryAddressId) {
          setSelectedAddressId(mappedData.selectedDeliveryAddressId);
        }
      }
    }
  }, [isDetailMode, sourcing, sellerRFQDetailData, ppdRFQDetailData]);

  // Sync expectedPrice from form values to state when form values change in detail mode
  useEffect(() => {
    if (isDetailMode && formRef.current?.values?.expectedPrice) {
      const formExpectedPrice = formRef.current.values.expectedPrice;
      if (formExpectedPrice !== expectedPrice) {
        setExpectedPrice(formExpectedPrice);
      }
    }
  }, [isDetailMode, formRef.current?.values?.expectedPrice, expectedPrice]);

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
            // Automatically add the location when selected from autocomplete
            if (addPreferredLocationRef.current) {
              addPreferredLocationRef.current(locationText);
            } else {
              // Fallback: just set the input value if ref is not available
              setPreferredLocationInput(locationText);
            }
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
    setFieldValue: (field: string, value: any, shouldValidate?: boolean) => void
  ) => {
    const value = e.target.value;
    setExpectedPrice(value);
    // validateOnChange is off form-wide; validate here so the required-field
    // error clears the moment a valid price is entered (not on next blur).
    setFieldValue('expectedPrice', value, true);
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

      const formattedExpiryDate = formatCalendarDateTimeUtcForApi(
        values.expiryDate
      );
      const formattedExpectedDeliveryDate = formatCalendarDateTimeUtcForApi(
        values.expectedDeliveryDate
      );

      const inputPayload: Record<string, any> = {
        title: productName,
        productName: productName,

        quantity:
          sourcing !== 'ppd' ? Number(values.quantity) : values.quantity,
        unit: values?.unit,
        ...(sourcing !== 'ppd'
          ? { detailRequirements: values.detailRequirements }
          : { additionalNotes: values.detailRequirements }),
        ...(sourcing !== 'ppd'
          ? { integrityTracker: values?.integrityTracker === 'Yes' }
          : { requiredTracker: values?.integrityTracker === 'Yes' }),
        ...(files && files.length > 0 ? { attachments: files } : {}),
        ...(formattedExpiryDate ? { expiryDate: formattedExpiryDate } : {}),
        expectedPrice: Number(expectedPrice),
         ...(formattedExpectedDeliveryDate
          ? { expectedDeliveryDate: formattedExpectedDeliveryDate }
          : {}),
      };

      if (sourcing !== 'ppd') {
        const selectedDeliveryAddress = values?.deliveryAddresses?.find(
          (address: DeliveryAddress) =>
            address.id === values.selectedDeliveryAddressId
        );
        // Send the selected delivery address as 'address' field
        if (selectedDeliveryAddress) {
          inputPayload.address = sanitizeAddress(selectedDeliveryAddress);
        }
      }
      if (sourcing === 'ppd') {
        inputPayload.expectedPrice = Number(expectedPrice);
      }

      if (values?.preferredLocations?.length) {
        // Convert array to comma-separated string
        inputPayload.preferredLocation = values.preferredLocations.join(', ');
        inputPayload.preferredLocationDetails = buildPreferredLocationDetails(values.preferredLocations);
      }

      const { data } =
        sourcing !== 'ppd'
          ? await createOpenRFQ({
            variables: {
              input: inputPayload,
            },
          })
          : await createOpenRFQPPD({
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
        // toast.success('Open RFQ Raised Successfully!');
        setOpen(true);
        matchTopRfq(values, data?.createOpenRFQ?.rfqId);
      } else {
        toast.error(data?.createOpenRFQ?.message || data?.raiseRFQPPD?.message);
      }
      setLoading(false);
    } catch (err: any) {
      toast.error(err.message);
      setLoading(false);
    }
  };
  // Compute initial values based on detail mode data
  const initialValues: RaiseOpenRfqFormValues = useMemo(() => {
    const baseValues: RaiseOpenRfqFormValues = {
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

    if (isDetailMode) {
      if (sourcing === 'sellers' && sellerRFQDetailData) {
        const mappedData = mapSellerRFQDataToForm(sellerRFQDetailData);
        return { ...baseValues, ...mappedData };
      } else if (sourcing === 'ppd' && ppdRFQDetailData) {
        const mappedData = mapPPDRFQDataToForm(ppdRFQDetailData);
        return { ...baseValues, ...mappedData };
      }
    }

    return baseValues;
  }, [isDetailMode, sourcing, sellerRFQDetailData, ppdRFQDetailData]);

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
        errors.quantity =
          'Please enter a valid quantity between 1 and 9999999999';
      }
    }

    // Unit validation
    if (!values.unit || !values.unit.trim()) {
      errors.unit = 'This is a required field';
    }

    // Expected Price validation (required when sourcing is not PPD)
    if (sourcing !== 'ppd') {
      const priceVal = values.expectedPrice ?? expectedPrice ?? '';
      if (!priceVal || !String(priceVal).trim()) {
        errors.expectedPrice = 'This is a required field';
      } else {
        const priceNum = Number(priceVal);
        if (isNaN(priceNum) || priceNum < 0) {
          errors.expectedPrice = 'Please enter a valid price';
        }
      }
    }

    // Expiry Date validation
    if (!values.expiryDate) {
      errors.expiryDate = 'This is a required field';
    } else {
      const selectedExpiryDate = parseDatePreservingLocalDate(
        values.expiryDate
      );
      if (
        !selectedExpiryDate ||
        selectedExpiryDate.getTime() < getMinRfqExpiryDate().getTime()
      ) {
        errors.expiryDate = 'RFQ expiry date must be a future date';
      }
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

    // Preferred Locations validation
    if (values.preferredLocations.length > 5) {
      errors.preferredLocations = 'Maximum 5 preferred locations can be added.';
    }

    return errors;
  };

  return (
    <>
      <div className={styles.pageWrapper}>
        <TopHeader
          backoption={true}
          title={
            sourcing === 'ppd'
              ? 'Need Packers, Processors & Distributors'
              : sourcing === 'logistics'
                ? 'Need Transport & Logistics'
                : 'Looking for Sellers & Farmers'
          }
        />
        <div className={styles.inner}>
          {/* Loading state for detail mode */}
          {(sellerRFQDetailLoading || ppdRFQDetailLoading) && (
            <div style={{ textAlign: 'center', padding: '20px' }}>
              <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
              <span style={{ marginLeft: '10px' }}>Loading RFQ details...</span>
            </div>
          )}

          {/* Error state for detail mode */}
          {(sellerRFQDetailError || ppdRFQDetailError) && (
            <div style={{ textAlign: 'center', padding: '20px', color: 'red' }}>
              <p>Error loading RFQ details. Please try again later.</p>
            </div>
          )}

          <Formik
            innerRef={formRef}
            initialValues={initialValues}
            enableReinitialize={true}
            validate={validate}
            validateOnBlur={true}
            validateOnChange={false}
            onSubmit={(values, { setSubmitting, setTouched }) => {
              // Prevent submission in detail mode
              if (isDetailMode) {
                setSubmitting(false);
                return;
              }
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
                  toast.error('This location has already been added.');
                  return;
                }
                if (values.preferredLocations.length >= 5) {
                  toast.error('Maximum 5 preferred locations can be added.');
                  return;
                }
                const updated = [...values.preferredLocations, normalized];
                setFieldValue('preferredLocations', updated);
                setPreferredLocationInput('');
              };

              // Store the function in ref so autocomplete can access it
              addPreferredLocationRef.current = addPreferredLocation;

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
                // Clear the error immediately when an address is selected
                if (formRef.current && formRef.current.setFieldError) {
                  formRef.current.setFieldError('selectedDeliveryAddressId', undefined);
                }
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
                  'addressLableName',
                  'addressLine1',
                  'city',
                  'state',
                  'country',
                  'zipCode',
                  'contactName',
                  'phoneNumber',
                  'email',
                ];
                const validationErrors: Partial<
                  Record<keyof NewDeliveryAddress, string>
                > = {};

                requiredFields.forEach((field) => {
                  const val = newAddress[field];
                  if (!val || !(typeof val === 'string' ? val.trim() : String(val).trim())) {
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
                        addressLableName: newAddress.addressLableName?.trim() || null,
                        contactName: newAddress.contactName?.trim() || null,
                        email: newAddress.email?.trim() || null,
                        phoneNumber: newAddress.phoneNumber?.trim() || null,
                        isDefault: newAddress.isDefault ?? false,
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
                      email: newAddress.email?.trim(),
                      phoneNumber: newAddress.phoneNumber?.trim(),
                      addressLableName: newAddress.addressLableName?.trim() || '',
                      isDefault: newAddress.isDefault ?? false,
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
                    toast.error(
                      saveAddressData?.addMyAddress?.message ||
                      'Failed to save address'
                    );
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
                    <div className={styles.firstSectionWrapper}>
                      <div className={`${styles.fieldGroup} ${styles.firstInput}`}>
                        <input
                          type="text"
                          id="productName"
                          name="productName"
                          className={`${styles.inputControl} ${errors.productName && touched.productName
                            ? styles.inputError
                            : ''
                            }`}
                          placeholder="Enter a title for your requirement*"
                          value={productName}
                          onChange={(event) =>
                            handleProductNameChange(event, setFieldValue)
                          }
                          onBlur={() => {
                            setFieldValue('productName', productName);
                            setFieldTouched('productName', true);
                          }}
                          disabled={isDetailMode}
                        />
                        {errors.productName && touched.productName && (
                          <div className={styles.errorMessage}>
                            <IoWarning className={styles.errorIcon} size={15} />
                            <span>{errors.productName}</span>
                          </div>
                        )}
                      </div>
                      <section className={styles.sectionCard}>
                        <header className={styles.sectionHeader}>
                          <div>
                            <h2 className={styles.sectionTitle}>
                              Explain in Details
                            </h2>
                          </div>
                        </header>

                        <div className={styles.sectionCardBody}>
                          <div className={styles.explainDetailsWrapper}>
                            <div className={`${styles.fieldGroup} ${styles.noMargin}`}>
                              <textarea
                                id="detailRequirements"
                                name="detailRequirements"
                                className={`${styles.textareaControl} ${errors.detailRequirements && touched.detailRequirements
                                  ? styles.inputError
                                  : ''
                                  }`}
                                rows={6}
                                placeholder="Type here*"
                                value={values.detailRequirements}
                                onChange={handleChange}
                                onBlur={() => {
                                  setFieldValue(
                                    'detailRequirements',
                                    values.detailRequirements
                                  );
                                  setFieldTouched('detailRequirements', true);
                                }}
                                disabled={isDetailMode}
                              />
                              {errors.detailRequirements &&
                                touched.detailRequirements && (
                                  <div className={styles.errorMessage}>
                                    <IoWarning className={styles.errorIcon} size={15} />
                                    <span>{errors.detailRequirements}</span>
                                  </div>
                                )}
                            </div>
                            <div className={`${styles.fieldGroup} ${styles.noMargin}`}>
                              <div className={styles.documentUploadWrapper}>
                                <DocumentUpload
                                  files={values.attachments?.map((media: any) => ({
                                    id: media?.id || null,
                                    name: media?.name || media?.id || null,
                                    url: media?.url || null,
                                    type: media?.type || null,
                                  })) || []}
                                  onFileUpload={(e) => handleUploadDocx(e, values, setFieldValue)}
                                  onRemove={(index: number) => {
                                    const updatedMedias = values.attachments?.filter(
                                      (_: any, mediaIndex: number) => mediaIndex !== index
                                    ) || [];
                                    setFiles(updatedMedias);
                                    setFieldValue('attachments', updatedMedias);
                                  }}
                                  maxFiles={6}
                                  disabled={isLoading || isDetailMode}
                                  error={
                                    errors.attachments &&
                                      touched.attachments &&
                                      typeof errors.attachments === 'string'
                                      ? errors.attachments
                                      : undefined
                                  }
                                  styles={styles}
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </section>
                    </div>

                    <section className={`${styles.sectionCard} ${styles.specifyNeedsSection}`}>
                      <h5 className={styles.sectionCardHeading}>Specify Needs</h5>
                      <div className={styles.sectionCardBody}>
                        <div className={styles.specifyNeedsGrid}>
                          <div className={styles.specifyNeedsItem}>
                            <div className={`${styles.specifyPillContainer} ${
                              (errors.quantity && touched.quantity) || (errors.unit && touched.unit)
                                ? styles.pillError
                                : ''
                            }`}>
                              <input
                                id="quantity"
                                className={styles.specifyInput}
                                name="quantity"
                                placeholder="Required Quantity*"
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
                                    // validateOnChange is disabled form-wide, so pass
                                    // shouldValidate=true here to re-run validation against
                                    // the new value and clear the error the moment a valid
                                    // quantity is entered (instead of waiting for a blur).
                                    setFieldValue('quantity', inputValue, true);
                                  }
                                }}
                                onBlur={() => {
                                  setFieldValue('quantity', values.quantity);
                                  setFieldTouched('quantity', true);
                                }}
                                onFocus={() => {
                                  // Clear unit touched state when quantity is focused
                                  if (touched.unit && !values.unit) {
                                    setFieldTouched('unit', false);
                                  }
                                }}
                                onKeyDown={(event) => {
                                  if (event.key === '.' || event.key === '-') {
                                    event.preventDefault();
                                  }
                                }}
                                disabled={isDetailMode}
                              />
                              <div
                                ref={unitDropdownRef}
                                className={`${styles.customDropdown} ${unitDropdownOpen ? styles.customDropdownOpen : ''}`}
                              >
                                <button
                                  type="button"
                                  className={styles.customDropdownTrigger}
                                  onClick={() => { if (!isDetailMode) setUnitDropdownOpen(prev => !prev); }}
                                  onBlur={() => { setFieldValue('unit', values.unit); setFieldTouched('unit', true); }}
                                  disabled={isDetailMode}
                                  aria-expanded={unitDropdownOpen}
                                  aria-haspopup="listbox"
                                >
                                  <span className={!values.unit ? styles.customDropdownPlaceholder : ''}>
                                    {values.unit
                                      ? UNIT_OPTIONS.find(o => o.value === values.unit)?.label ?? values.unit
                                      : 'Unit*'}
                                  </span>
                                  <IoChevronDown className={styles.customDropdownArrow} size={14} />
                                </button>
                                {unitDropdownOpen && (
                                  <ul className={styles.customDropdownList} role="listbox">
                                    {UNIT_OPTIONS.map(opt => (
                                      <li
                                        key={opt.value}
                                        role="option"
                                        aria-selected={values.unit === opt.value}
                                        className={`${styles.customDropdownItem} ${values.unit === opt.value ? styles.customDropdownItemSelected : ''}`}
                                        onMouseDown={e => e.preventDefault()}
                                        onClick={() => {
                                          // Validate against the newly-selected value and mark
                                          // touched without a stale re-validate (see quantity/
                                          // integrityTracker) so the error clears immediately.
                                          setFieldValue('unit', opt.value, true);
                                          setFieldTouched('unit', true, false);
                                          setUnitDropdownOpen(false);
                                        }}
                                      >
                                        {opt.label}
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </div>
                            </div>
                            <div className={styles.errorMessage}>
                              {((errors.quantity && touched.quantity) || (errors.unit && touched.unit)) ? (
                                <>
                                  <IoWarning className={styles.errorIcon} size={15} />
                                  <span>{errors.quantity && touched.quantity ? errors.quantity : errors.unit}</span>
                                </>
                              ) : null}
                            </div>
                          </div>

                          <div className={styles.specifyNeedsItem}>
                            <div
                              className={`${styles.specifyPillContainer} ${styles.integrityTrackerPill} ${errors.integrityTracker && touched.integrityTracker
                                ? styles.pillError
                                : ''
                                }`}
                            >
                              <div className={styles.integrityTrackerLabelGroup}>
                                <span className={styles.specifyLabelInline}>
                                  Require Integrity Tracker?
                                </span>
                                <ToolTip text="aaa">
                                  <div>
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
                              <div
                                ref={integrityDropdownRef}
                                className={`${styles.customDropdown} ${integrityDropdownOpen ? styles.customDropdownOpen : ''}`}
                              >
                                <button
                                  type="button"
                                  className={styles.customDropdownTrigger}
                                  onClick={() => { if (!isDetailMode) setIntegrityDropdownOpen(prev => !prev); }}
                                  onBlur={() => { setFieldTouched('integrityTracker', true); }}
                                  disabled={isDetailMode}
                                  aria-expanded={integrityDropdownOpen}
                                  aria-haspopup="listbox"
                                >
                                  <span className={!values.integrityTracker ? styles.customDropdownPlaceholder : ''}>
                                    {values.integrityTracker || 'Select*'}
                                  </span>
                                  <IoChevronDown className={styles.customDropdownArrow} size={14} />
                                </button>
                                {integrityDropdownOpen && (
                                  <ul className={styles.customDropdownList} role="listbox">
                                    {(['Yes', 'No'] as IntegrityTrackerOption[]).map(opt => (
                                      <li
                                        key={opt}
                                        role="option"
                                        aria-selected={values.integrityTracker === opt}
                                        className={`${styles.customDropdownItem} ${values.integrityTracker === opt ? styles.customDropdownItemSelected : ''}`}
                                        onMouseDown={e => e.preventDefault()}
                                        onClick={() => {
                                          // Validate against the NEW value here (shouldValidate=true).
                                          // Mark touched WITHOUT re-validating (shouldValidate=false):
                                          // setFieldTouched's own validation runs against the stale
                                          // (pre-selection) value, which left the error on screen until
                                          // another field was touched.
                                          setFieldValue('integrityTracker', opt, true);
                                          setFieldTouched('integrityTracker', true, false);
                                          setOpenTracker(opt === 'No');
                                          setIntegrityDropdownOpen(false);
                                        }}
                                      >
                                        {opt}
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </div>
                            </div>
                            <div className={styles.errorMessage}>
                              {errors.integrityTracker && touched.integrityTracker ? (
                                <>
                                  <IoWarning className={styles.errorIcon} size={15} />
                                  <span>{errors.integrityTracker}</span>
                                </>
                              ) : null}
                            </div>
                          </div>

                          <div className={styles.specifyNeedsItem}>
                            <div
                              className={`${styles.specifyPillContainer} ${errors.expectedDeliveryDate &&
                                touched.expectedDeliveryDate
                                ? styles.pillError
                                : ''
                                }`}
                            >
                              <div className={styles.expectedDatePickerInline}>
                                <ReactDatePicker
                                  placeholderText="Expected Delivery Date*"
                                  dateFormat="dd/MM/yyyy"
                                  selected={
                                    values.expectedDeliveryDate
                                      ? new Date(values.expectedDeliveryDate as any)
                                      : null
                                  }
                                  onChange={(date) => {
                                    // validateOnChange is off form-wide; validate here so the
                                    // error clears as soon as a date is picked (not on next blur).
                                    setFieldValue('expectedDeliveryDate', date, true);
                                  }}
                                  onBlur={() => {
                                    setFieldTouched('expectedDeliveryDate', true);
                                  }}
                                  minDate={new Date()}
                                  popperPlacement="top-end"
                                  popperModifiers={[offset(8)]}
                                  popperClassName={styles.expectedDatePopper}
                                  disabled={isDetailMode}
                                />
                              </div>
                              <div className={styles.datePickerSeparator}></div>
                              <div className={styles.datePickerIconWrapper}>
                                <span className={styles.datePickerPlaceholder}>DDMMYY</span>
                                <IoCalendarOutline className={styles.datePickerIcon} size={20} />
                              </div>
                            </div>
                            <div className={styles.errorMessage}>
                              {errors.expectedDeliveryDate && touched.expectedDeliveryDate ? (
                                <>
                                  <IoWarning className={styles.errorIcon} size={15} />
                                  <span>{errors.expectedDeliveryDate}</span>
                                </>
                              ) : null}
                            </div>
                          </div>
                          {/* {sourcing === 'ppd' && ( */}
                          <div className={styles.specifyNeedsItem}>
                            <div
                              className={`${styles.specifyPillContainer} ${errors.expectedPrice && touched.expectedPrice
                                ? styles.pillError
                                : ''
                                }`}
                            >
                              {/* <i className={`bi bi-currency-dollar ${styles.priceIcon}`}></i> */}
                              <input
                                type="number"
                                id="expectedPrice"
                                name="expectedPrice"
                                className={styles.specifyInputFull}
                                placeholder="Expected Price ($)*"
                                value={expectedPrice}
                                onChange={(event) =>
                                  handleExpectedPriceChange(
                                    event,
                                    setFieldValue
                                  )
                                }
                                onBlur={() => {
                                  setFieldValue('expectedPrice', expectedPrice);
                                  setFieldTouched('expectedPrice', true);
                                }}
                                disabled={isDetailMode}
                              />
                            </div>
                            <div className={styles.errorMessage}>
                              {errors.expectedPrice && touched.expectedPrice ? (
                                <>
                                  <IoWarning className={styles.errorIcon} size={15} />
                                  <span>{errors.expectedPrice}</span>
                                </>
                              ) : null}
                            </div>
                          </div>
                          {/* )} */}
                        </div>
                      </div>
                    </section>

                    <section className={`${styles.sectionCard} ${styles.preferredLocationSection}`}>
                      <header className={styles.sectionHeader}>
                        <div>
                          <h2 className={styles.sectionTitle}>
                            Preferred Vendor Location
                          </h2>
                        </div>
                      </header>
                      <div className={styles.sectionCardBody}>
                        <div className={styles.fieldGroup}>
                          <div className={styles.locationInputWrapper}>
                            <i className={`bi bi-search ${styles.locationSearchIcon}`}></i>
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
                              disabled={isDetailMode || values.preferredLocations.length >= 5}
                            />
                          </div>
                          {errors.preferredLocations && typeof errors.preferredLocations === 'string' && (
                            <div className={styles.errorMessage}>
                              <IoWarning className={styles.errorIcon} size={15} />
                              <span>{errors.preferredLocations}</span>
                            </div>
                          )}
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
                                    disabled={isDetailMode}
                                  >
                                    <i className="bi bi-x"></i>
                                  </button>
                                </span>
                              ))}
                            </div>
                          )}
                          {values.preferredLocations.length > 0 && (
                            <div className={styles.locationCount}>
                              {values.preferredLocations.length} of 5 locations added
                            </div>
                          )}
                        </div>
                      </div>
                    </section>
                    {sourcing !== 'ppd' && (
                      <section className={styles.sectionCard}>
                        <h5 className={styles.sectionCardHeading}>
                          Delivery Address
                        </h5>
                        <div className={styles.sectionCardBody}>
                          <div className={styles.addressSelectorWrapper}>
                            <div className={styles.addressList}>
                              {addressesLoading ? (
                                <div className={styles.emptyAddressState}>
                                  <p>Loading addresses...</p>
                                </div>
                              ) : values.deliveryAddresses.length > 0 ? (
                                values.deliveryAddresses.map((address) => {
                                  const addressLine = [
                                    address.addressLine1,
                                    address.addressLine2,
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
                                  const fullAddressLine = [
                                    addressLine,
                                    regionLine,
                                    address.zipCode,
                                  ]
                                    .filter(Boolean)
                                    .join(', ');
                                  const contactLine = [
                                    address.contactName,
                                    address.contactPhone,
                                  ]
                                    .filter(Boolean)
                                    .join(', ');

                                  return (
                                    <div
                                      key={address.id}
                                      className={`${styles.addressCard} ${values.selectedDeliveryAddressId ===
                                        address.id
                                        ? styles.addressCardSelected
                                        : ''
                                        } ${isDetailMode ? styles.disabled : ''}`}
                                      role="button"
                                      tabIndex={isDetailMode ? -1 : 0}
                                      onClick={isDetailMode ? undefined : () => handleSelectAddress(address)}
                                      onKeyDown={isDetailMode ? undefined : (event) => {
                                        if (
                                          event.key === 'Enter' ||
                                          event.key === ' '
                                        ) {
                                          event.preventDefault();
                                          handleSelectAddress(address);
                                        }
                                      }}
                                      style={isDetailMode ? { pointerEvents: 'none', opacity: 0.6 } : {}}
                                    >
                                      <div className={styles.addressContent}>
                                        {address.addressLableName && (
                                          <div className={styles.addressTitle}>
                                            {address.addressLableName}
                                          </div>
                                        )}
                                        {address.addressLine1 && (
                                          <div className={styles.addressLine}>
                                            {address.addressLine1}
                                          </div>
                                        )}
                                        {address.addressLine2 && (
                                          <div className={styles.addressLine}>
                                            {address.addressLine2}
                                          </div>
                                        )}
                                        <div className={styles.addressLine}>
                                          {[address.city, address.state, address.country]
                                            .filter(Boolean)
                                            .join(', ')}
                                          {address.zipCode ? ` - ${address.zipCode}` : ''}
                                        </div>
                                        {(address.contactName || address.phoneNumber) && (
                                          <div className={styles.addressContact}>
                                            {[address.contactName, address.phoneNumber]
                                              .filter(Boolean)
                                              .join(' | ')}
                                          </div>
                                        )}
                                        {address.email && (
                                          <div className={styles.addressContact}>
                                            {address.email}
                                          </div>
                                        )}
                                      </div>
                                      <div className={styles.addressRadio}>
                                        {address.isDefault && (
                                          <span className={styles.addressDefaultBadge}>
                                            Default Address
                                          </span>
                                        )}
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
                                          disabled={isDetailMode}
                                        />
                                      </div>
                                    </div>
                                  );
                                })
                              ) : (
                                <div className={styles.emptyAddressState}>
                                  <p>No addresses added yet.</p>
                                </div>
                              )}
                            </div>
                            {errors.selectedDeliveryAddressId &&
                              touched.selectedDeliveryAddressId &&
                              !values.selectedDeliveryAddressId && (
                                <div className={styles.errorMessage}>
                                  <IoWarning className={styles.errorIcon} size={15} />
                                  <span>{errors.selectedDeliveryAddressId}</span>
                                </div>
                              )}
                            <button
                              type="button"
                              className={styles.addressAddButton}
                              onClick={() => setShowAddressForm(true)}
                              disabled={isDetailMode}
                            >
                              + Add New Address
                            </button>

                            {showAddressForm && (
                              <div className={styles.addressFormInline}>
                                <div className={styles.addressFormRow}>
                                  <div className={styles.addressFormField}>
                                    <label
                                      className={styles.addressFormLabel}
                                      htmlFor="newAddressLabelName"
                                    >
                                      Label Name <span className={styles.required}>*</span>
                                    </label>
                                    <input
                                      id="newAddressLabelName"
                                      type="text"
                                      className={styles.addressFormInput}
                                      value={newAddress.addressLableName}
                                      onChange={(event) =>
                                        handleNewAddressFieldChange(
                                          'addressLableName',
                                          event.target.value
                                        )
                                      }
                                      placeholder="e.g. Home, Office"
                                      disabled={isDetailMode}
                                    />
                                    {addressErrors.addressLableName && (
                                      <p className={styles.addressFormError}>
                                        {addressErrors.addressLableName}
                                      </p>
                                    )}
                                  </div>
                                  <div className={styles.addressFormField}>
                                    <label
                                      className={styles.addressFormLabel}
                                      htmlFor="newAddressLine1"
                                    >
                                      Address Line 1 <span className={styles.required}>*</span>
                                    </label>
                                    <input
                                      ref={addressLine1Ref}
                                      id="newAddressLine1"
                                      type="text"
                                      className={styles.addressFormInput}
                                      value={newAddress.addressLine1}
                                      onChange={(event) =>
                                        handleNewAddressFieldChange(
                                          'addressLine1',
                                          event.target.value
                                        )
                                      }
                                      placeholder="Start typing address..."
                                      disabled={isDetailMode}
                                    />
                                    {addressErrors.addressLine1 && (
                                      <p className={styles.addressFormError}>
                                        {addressErrors.addressLine1}
                                      </p>
                                    )}
                                  </div>
                                </div>
                                <div className={styles.addressFormRow}>
                                  <div className={styles.addressFormField}>
                                    <label
                                      className={styles.addressFormLabel}
                                      htmlFor="newAddressLine2"
                                    >
                                      Address Line 2
                                    </label>
                                    <input
                                      id="newAddressLine2"
                                      type="text"
                                      className={styles.addressFormInput}
                                      value={newAddress.addressLine2}
                                      onChange={(event) =>
                                        handleNewAddressFieldChange(
                                          'addressLine2',
                                          event.target.value
                                        )
                                      }
                                      disabled={isDetailMode}
                                    />
                                  </div>
                                </div>

                                <div className={styles.addressFormRow}>
                                  <div className={styles.addressFormField}>
                                    <label
                                      className={styles.addressFormLabel}
                                      htmlFor="newAddressCity"
                                    >
                                      City <span className={styles.required}>*</span>
                                    </label>
                                    <input
                                      id="newAddressCity"
                                      type="text"
                                      className={styles.addressFormInput}
                                      value={newAddress.city}
                                      onChange={(event) =>
                                        handleNewAddressFieldChange(
                                          'city',
                                          event.target.value
                                        )
                                      }
                                      disabled={isDetailMode}
                                    />
                                    {addressErrors.city && (
                                      <p className={styles.addressFormError}>
                                        {addressErrors.city}
                                      </p>
                                    )}
                                  </div>
                                  <div className={styles.addressFormField}>
                                    <label
                                      className={styles.addressFormLabel}
                                      htmlFor="newAddressState"
                                    >
                                      State / Province <span className={styles.required}>*</span>
                                    </label>
                                    <input
                                      id="newAddressState"
                                      type="text"
                                      className={styles.addressFormInput}
                                      value={newAddress.state}
                                      onChange={(event) =>
                                        handleNewAddressFieldChange(
                                          'state',
                                          event.target.value
                                        )
                                      }
                                      disabled={isDetailMode}
                                    />
                                    {addressErrors.state && (
                                      <p className={styles.addressFormError}>
                                        {addressErrors.state}
                                      </p>
                                    )}
                                  </div>
                                </div>

                                <div className={styles.addressFormRow}>
                                  <div className={styles.addressFormField}>
                                    <label
                                      className={styles.addressFormLabel}
                                      htmlFor="newAddressCountry"
                                    >
                                      Country <span className={styles.required}>*</span>
                                    </label>
                                    <input
                                      id="newAddressCountry"
                                      type="text"
                                      className={styles.addressFormInput}
                                      value={newAddress.country}
                                      onChange={(event) =>
                                        handleNewAddressFieldChange(
                                          'country',
                                          event.target.value
                                        )
                                      }
                                      disabled={isDetailMode}
                                    />
                                    {addressErrors.country && (
                                      <p className={styles.addressFormError}>
                                        {addressErrors.country}
                                      </p>
                                    )}
                                  </div>
                                  <div className={styles.addressFormField}>
                                    <label
                                      className={styles.addressFormLabel}
                                      htmlFor="newAddressZip"
                                    >
                                      Zip / Postal Code <span className={styles.required}>*</span>
                                    </label>
                                    <input
                                      id="newAddressZip"
                                      type="text"
                                      className={styles.addressFormInput}
                                      value={newAddress.zipCode}
                                      onChange={(event) =>
                                        handleNewAddressFieldChange(
                                          'zipCode',
                                          event.target.value
                                        )
                                      }
                                      disabled={isDetailMode}
                                    />
                                    {addressErrors.zipCode && (
                                      <p className={styles.addressFormError}>
                                        {addressErrors.zipCode}
                                      </p>
                                    )}
                                  </div>
                                </div>

                                <div className={styles.addressFormRow}>
                                  <div className={styles.addressFormField}>
                                    <label
                                      className={styles.addressFormLabel}
                                      htmlFor="newAddressContactName"
                                    >
                                      Contact Person <span className={styles.required}>*</span>
                                    </label>
                                    <input
                                      id="newAddressContactName"
                                      type="text"
                                      className={styles.addressFormInput}
                                      value={newAddress.contactName || ''}
                                      onChange={(event) =>
                                        handleNewAddressFieldChange(
                                          'contactName',
                                          event.target.value
                                        )
                                      }
                                      placeholder="Contact person name"
                                      disabled={isDetailMode}
                                    />
                                    {addressErrors.contactName && (
                                      <p className={styles.addressFormError}>
                                        {addressErrors.contactName}
                                      </p>
                                    )}
                                  </div>
                                  <div className={styles.addressFormField}>
                                    <label
                                      className={styles.addressFormLabel}
                                      htmlFor="newAddressPhoneNumber"
                                    >
                                      Contact Number <span className={styles.required}>*</span>
                                    </label>
                                    <input
                                      id="newAddressPhoneNumber"
                                      type="tel"
                                      className={styles.addressFormInput}
                                      value={newAddress.phoneNumber || ''}
                                      onChange={(event) =>
                                        handleNewAddressFieldChange(
                                          'phoneNumber',
                                          event.target.value
                                        )
                                      }
                                      placeholder="Contact number"
                                      disabled={isDetailMode}
                                    />
                                    {addressErrors.phoneNumber && (
                                      <p className={styles.addressFormError}>
                                        {addressErrors.phoneNumber}
                                      </p>
                                    )}
                                  </div>
                                </div>

                                <div className={styles.addressFormRow}>
                                  <div className={styles.addressFormField}>
                                    <label
                                      className={styles.addressFormLabel}
                                      htmlFor="newAddressEmail"
                                    >
                                      Email <span className={styles.required}>*</span>
                                    </label>
                                    <input
                                      id="newAddressEmail"
                                      type="email"
                                      className={styles.addressFormInput}
                                      value={newAddress.email || ''}
                                      onChange={(event) =>
                                        handleNewAddressFieldChange(
                                          'email',
                                          event.target.value
                                        )
                                      }
                                      placeholder="Email address"
                                      disabled={isDetailMode}
                                    />
                                    {addressErrors.email && (
                                      <p className={styles.addressFormError}>
                                        {addressErrors.email}
                                      </p>
                                    )}
                                  </div>
                                </div>

                                <div className={styles.addressFormActions}>
                                  <label className={styles.addressDefaultCheckboxLabel}>
                                    <input
                                      type="checkbox"
                                      className={styles.addressDefaultCheckbox}
                                      checked={newAddress.isDefault || false}
                                      onChange={(event) =>
                                        setNewAddress((prev) => ({
                                          ...prev,
                                          isDefault: event.target.checked,
                                        }))
                                      }
                                      disabled={isDetailMode}
                                    />
                                    Set as default
                                  </label>
                                  <div className={styles.addressFormActionButtons}>
                                    <button
                                      type="button"
                                      className={styles.addressFormCancel}
                                      onClick={handleCancelNewAddress}
                                    >
                                      Cancel
                                    </button>
                                    <button
                                      type="button"
                                      className={styles.addressFormSave}
                                      onClick={handleSaveNewAddress}
                                    >
                                      Save Address
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </section>
                    )}
                    <div className={styles.footerBar}>
                      <div className={styles.footerDateField}>
                        <div className={styles.footerDatePicker}>
                          <div className={styles.footerDatePickerWrapper}>
                            <ReactDatePicker
                              showIcon={false}
                              minDate={getMinRfqExpiryDate()}
                              autoComplete="off"
                              placeholderText="RFQ Expiry Date*"
                              name="expiryDate"
                              dateFormat="dd/MM/yyyy"
                              selected={
                                values.expiryDate
                                  ? new Date(values.expiryDate as any)
                                  : null
                              }
                              onChange={(date: any) => {
                                setFieldValue('expiryDate', date);
                              }}
                              onBlur={() => {
                                setFieldValue('expiryDate', values.expiryDate);
                                setFieldTouched('expiryDate', true);
                              }}
                              disabled={isDetailMode}
                            />
                            <i className={`bi bi-calendar3 ${styles.datePickerIconRight}`}></i>
                          </div>
                          {errors.expiryDate && touched.expiryDate && (
                            <div className={styles.errorMessage}>
                              <IoWarning className={styles.errorIcon} size={15} />
                              <span>{errors.expiryDate}</span>
                            </div>
                          )}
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
                        {!isDetailMode && (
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
                        )}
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
            title="RFQ has been raised successfully!"
            variant="card"
            showButton={false}
            successHandler={() => {
              setOpen(false);
              router.push('/app/new-rfq');
            }}
          />
        )}
      </>
    </>
  );
};

export default ViewRaisedDetails;
