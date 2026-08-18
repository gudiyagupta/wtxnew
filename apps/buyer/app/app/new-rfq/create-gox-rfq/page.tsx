'use client';

import React, { useState, useEffect, useRef } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import toast from 'react-hot-toast';
import { useQuery, useMutation, useLazyQuery } from '@apollo/client';
import { Storage } from 'aws-amplify';
import Cookies from 'js-cookie';
import SucessModal from '../../../../components/modal/success-modal';
import axios from 'axios';
import { PUBLIC_AI_TOP_MATCH } from 'apps/buyer/constants/env';
import { FormInput } from 'apps/buyer/components/new-rfq/create-gox-rfq';
import { DatePickerField } from 'apps/buyer/components/new-rfq/create-gox-rfq';
import { RichTextEditor } from 'apps/buyer/components/new-rfq/create-gox-rfq';
import { DocumentUpload } from 'apps/buyer/components/new-rfq/create-gox-rfq';
import { PackageDimensionsForm } from 'apps/buyer/components/new-rfq/create-gox-rfq';
import { LocationTagsInput } from 'apps/buyer/components/new-rfq/create-gox-rfq';
import { AddressSelector } from 'apps/buyer/components/new-rfq/create-gox-rfq';
import { TransportTypeSelect } from 'apps/buyer/components/new-rfq/create-gox-rfq';
import { OrderDropdown } from 'apps/buyer/components/new-rfq/create-gox-rfq';
import { RequiredPackagesModal } from 'apps/buyer/components/new-rfq/create-gox-rfq';
import { useOrderPackageAssignments } from 'apps/buyer/components/new-rfq/create-gox-rfq';
import type { RequiredPackageData } from 'apps/buyer/components/new-rfq/create-gox-rfq';
import type { Package, PackageType } from 'apps/buyer/components/new-rfq/create-gox-rfq';
import { FIELD_KEY_MAP } from 'apps/buyer/components/new-rfq/create-gox-rfq';
import type { Address } from 'apps/buyer/components/new-rfq/create-gox-rfq';
import type { Order } from 'apps/buyer/components/new-rfq/create-gox-rfq';
import {
  GER_ADDRESS,
  SAVE_ADDRESS,
  CREATE_GOX_RFQ,
  GET_TRANSX_RFQ_DETAIL,
  GET_ALL_SELLER_PPD_ORDER_LIST,
  GET_BUYER_LIVESTOCK_ORDERS,
  CONNECT_GOX_RFQ_ORDER,
  GET_PACKAGE_TYPES,
} from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import './styles.css';
import { TopHeader } from 'apps/buyer/components/new-rfq/common/topHeader';
import { IoWarning, IoCalendarOutline, IoArrowForward } from 'react-icons/io5';
import ReactDatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import styles from '../create-rfq/raise-open-rfq.module.css';
import {
  ShipmentTypeSelectModal,
  DEFAULT_SHIPMENT_TYPE_OPTIONS,
  type ShipmentTypeOption,
} from 'apps/buyer/components/new-rfq/common/shipment-type-select-modal';
import {
  formatCalendarDateTimeUtcForApi,
  getMinRfqExpiryDate,
} from '@wtx/helper';

// Small "?" badge that reveals a helper tooltip on hover.
const HelpBadge = ({ text }: { text: string }) => {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <span
      style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '18px',
          height: '18px',
          borderRadius: '50%',
          backgroundColor: '#000000',
          color: '#ffffff',
          fontSize: '12px',
          fontWeight: 'bold',
          flexShrink: 0,
          lineHeight: 1,
          marginLeft: '4px',
          cursor: 'help',
        }}
      >
        ?
      </span>
      {showTooltip && (
        <span
          role="tooltip"
          style={{
            position: 'absolute',
            bottom: '100%',
            left: '50%',
            transform: 'translateX(-50%)',
            marginBottom: '6px',
            backgroundColor: '#333',
            color: '#fff',
            padding: '8px 12px',
            borderRadius: '4px',
            fontSize: '12px',
            fontWeight: 'normal',
            lineHeight: 1.4,
            width: '220px',
            textAlign: 'center',
            zIndex: 1000,
          }}
        >
          {text}
          <span
            style={{
              position: 'absolute',
              top: '100%',
              left: '50%',
              transform: 'translateX(-50%)',
              border: '5px solid transparent',
              borderTopColor: '#333',
            }}
          />
        </span>
      )}
    </span>
  );
};

interface Document {
  id?: string | null;
  name: string | null;
  file?: File;
  url?: string | null;
  type?: string | null;
}

interface FormValues {
  requirementTitle: string;
  requirementDetails: string;
  expectedPickupDate: Date | null;
  expectedDeliveryDate: Date | null;
  expectedPrice: string;
  transportType: string;
  preferredVendorLocations: string[];
  pickupAddressId: string;
  deliveryAddressId: string;
  rfqExpiryDate: Date | null;
  livestockHeadcount: string;
  livestockAverageWeight: string;
  livestockSpecies: string;
  livestockBreed: string;
  livestockSellerPO: string; // Dummy field for Formik validation
}

interface LivestockOrderOption {
  id: string;
  title: string;
  sellerPoId: string;
  item: {
    quantity: number | null;
    weight: number | null;
    categoryName: string;
    subcategoryName: string;
  };
}

const CreateGoxPage = () => {
  const router = useRouter();
  const pathname = usePathname();
  const [buyerId, setBuyerId] = useState('');
  const [token, setToken] = useState('');
  const [packages, setPackages] = useState<Package[]>([
    {
      id: 1,
      packageTypeId: '',
      packageTypeName: '',
      dimensionUnit: 'CM',
      length: '',
      width: '',
      height: '',
      diameter: '',
      weightUnit: 'KG',
      weight: '',
      numberOfBoxes: '',
    },
  ]);
  const [packageErrors, setPackageErrors] = useState<
    Record<number, Partial<Record<keyof Package, string>>>
  >({});
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showPickupAddressForm, setShowPickupAddressForm] = useState(false);
  const [showDeliveryAddressForm, setShowDeliveryAddressForm] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);
  const [open, setOpen] = useState(false);
  const [expectedPrice, setExpectedPrice] = useState('');
  const searchParams = useSearchParams();
  const ppdPoId = searchParams.get('ppdPoId');
  const ppdPOIDForRawMaterial = searchParams.get('ppdPOIDForRawMaterial');
  const ppdId = searchParams.get('ppdId');
  const productTypeParam = searchParams.get('productType');
  const isProductTypeLivestock = productTypeParam?.toLowerCase() === 'livestock';
  const productIdIndexParam = searchParams.get('productIdIndex');
  const productIdIndex =
    productIdIndexParam !== null && !Number.isNaN(parseInt(productIdIndexParam, 10))
      ? parseInt(productIdIndexParam, 10)
      : null;
  const rfqId = searchParams.get('rfqId');
  const mode = searchParams.get('mode');
  const isDetailMode = Boolean(mode === 'detail' && rfqId);
  const [isShipmentTypeModalOpen, setIsShipmentTypeModalOpen] = useState(false);
  const [shipmentTypeKey, setShipmentTypeKey] = useState(0);
  const shipmentTypeParam = searchParams.get('shipmentType');

  const defaultShipmentType =
    isProductTypeLivestock
      ? DEFAULT_SHIPMENT_TYPE_OPTIONS.find((option) => option.id === 'livestock') ||
        DEFAULT_SHIPMENT_TYPE_OPTIONS[0]
      : DEFAULT_SHIPMENT_TYPE_OPTIONS.find((option) => option.id === 'general-cargo') ||
        DEFAULT_SHIPMENT_TYPE_OPTIONS[0];
  const [selectedShipmentType, setSelectedShipmentType] = useState<ShipmentTypeOption>(
    DEFAULT_SHIPMENT_TYPE_OPTIONS.find((option) => option.id === shipmentTypeParam) ||
      defaultShipmentType
  );
  const isLivestockShipmentType = selectedShipmentType.id === 'livestock'
  // Show livestock order selector when it's livestock shipment type and not in detail mode
  // OR when we have ppdPoId with productType=livestock
  const shouldShowLivestockOrderSelector =
    isLivestockShipmentType &&
    !isDetailMode &&
    !(ppdPOIDForRawMaterial || ppdId);
  const shipmentTypeEnumMap: Record<
    string,
    'Agricultural' | 'Livestock' | 'GeneralCargo'
  > = {
    'agricultural-goods': 'Agricultural',
    livestock: 'Livestock',
    'general-cargo': 'GeneralCargo',
  };

  const updateShipmentTypeInUrl = (shipmentTypeId: string) => {
    const nextParams = new URLSearchParams(searchParams.toString());
    nextParams.set('shipmentType', shipmentTypeId);
    router.replace(`${pathname}?${nextParams.toString()}`);
  };

  // Sync local state with URL when page loads (handles browser back/forward)
  useEffect(() => {
    const param = searchParams.get('shipmentType');
    if (param && param !== selectedShipmentType.id) {
      const option = DEFAULT_SHIPMENT_TYPE_OPTIONS.find(o => o.id === param);
      if (option) {
        setSelectedShipmentType(option);
        setShipmentTypeKey(prev => prev + 1);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // Order dropdown state
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderSearchTerm, setOrderSearchTerm] = useState('');
  const [orderSkip, setOrderSkip] = useState(0);
  const [orderLimit] = useState(10);
  const [hasMoreOrders, setHasMoreOrders] = useState(true);
  const [isOrderDropdownOpen, setIsOrderDropdownOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [livestockOrders, setLivestockOrders] = useState<LivestockOrderOption[]>(
    []
  );
  const [selectedLivestockOrderId, setSelectedLivestockOrderId] = useState('');
  const [livestockOrderTouched, setLivestockOrderTouched] = useState(false);
  const [isRequiredPackagesModalOpen, setIsRequiredPackagesModalOpen] = useState(false);
  const [boxCountError, setBoxCountError] = useState<{
    available: number;
    selected: number;
  } | null>(null);
  // Highlights the Required Packages button after the mismatch modal is closed
  const [highlightRequiredPackages, setHighlightRequiredPackages] =
    useState(false);
  const requiredPackagesButtonRef = useRef<HTMLButtonElement>(null);
  const packageSectionRef = useRef<HTMLDivElement>(null);
  const highlightTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [pendingPickupAddressId, setPendingPickupAddressId] = useState<
    string | null
  >(null);
  const selectedLivestockOrder = livestockOrders.find(
    (order) => order.sellerPoId === selectedLivestockOrderId
  );
  const shouldLockLivestockPrefilledFields = Boolean(
    isLivestockShipmentType && selectedLivestockOrder
  );
  // Values carried over from the seller PO stay read-only, but the PO can leave
  // any of them empty - an unfilled field is the buyer's to complete here
  const isLivestockFieldLocked = (
    field: keyof LivestockOrderOption['item']
  ) => {
    if (!shouldLockLivestockPrefilledFields) return false;

    const prefilledValue = selectedLivestockOrder?.item?.[field];
    if (prefilledValue === null || prefilledValue === undefined) return false;

    return String(prefilledValue).trim() !== '';
  };
  // Helper function to reset address form
  const resetAddressForm = (): Omit<Address, 'id'> => ({
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    country: '',
    zipCode: '',
    addressLableName: '',
    contactName: '',
    contactPhone: '',
    email: '',
    isDefault: false,
  });

  const [newPickupAddress, setNewPickupAddress] = useState<Omit<Address, 'id'>>(
    resetAddressForm()
  );
  const [newDeliveryAddress, setNewDeliveryAddress] = useState<
    Omit<Address, 'id'>
  >(resetAddressForm());
  const [pickupAddressErrors, setPickupAddressErrors] = useState<
    Partial<Record<keyof Omit<Address, 'id'>, string>>
  >({});
  const [deliveryAddressErrors, setDeliveryAddressErrors] = useState<
    Partial<Record<keyof Omit<Address, 'id'>, string>>
  >({});
  const pickupAddressLine1Ref = useRef<HTMLInputElement>(null);
  const deliveryAddressLine1Ref = useRef<HTMLInputElement>(null);
  // Helper function to parse Google Places address components
  const parseAddressComponents = (addressComponents: any[]) => {
    let country = '';
    let state = '';
    let city = '';
    let postalCode = '';
    const addressLineParts: string[] = [];
    const addressLine2Parts: string[] = [];

    for (const item of addressComponents) {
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

    return {
      addressLine1: addressLineParts.join(' ') || '',
      addressLine2: addressLine2Parts.join(' '),
      city,
      state,
      country,
      zipCode: postalCode,
    };
  };

  // Helper function to initialize Google Places Autocomplete
  const initializeAutocomplete = (
    inputRef: React.RefObject<HTMLInputElement>,
    onPlaceSelect: (address: ReturnType<typeof parseAddressComponents>) => void
  ) => {
    if (!inputRef.current) return;

    const autocomplete = new (window as any).google.maps.places.Autocomplete(
      inputRef.current,
      {
        fields: ['address_components', 'formatted_address'],
      }
    );

    autocomplete.addListener('place_changed', () => {
      const place = autocomplete.getPlace();
      if (place && place.address_components) {
        const parsedAddress = parseAddressComponents(place.address_components);
        parsedAddress.addressLine1 =
          parsedAddress.addressLine1 || place.formatted_address || '';
        onPlaceSelect(parsedAddress);
      }
    });

    return () => {
      if ((window as any).google?.maps?.event) {
        (window as any).google.maps.event.clearInstanceListeners(autocomplete);
      }
    };
  };

  // Fetch addresses from API
  const {
    data: addressesData,
    loading: addressesLoading,
    refetch: refetchAddresses,
  } = useQuery(GER_ADDRESS, {
    skip: !buyerId,
  });

  // Fetch package types
  const { data: packageTypesData, loading: packageTypesLoading } = useQuery(GET_PACKAGE_TYPES);
  const packageTypes: PackageType[] = (packageTypesData?.getPackageTypes?.data ?? []).filter((t: PackageType) => t.isActive);

  // Auto-select livestock order when ppdPoId is provided in URL
  useEffect(() => {
    if (!ppdPoId || !isLivestockShipmentType || isDetailMode) return;

    // Wait for livestock orders to be fetched
    if (livestockOrders.length === 0) return;

    // Check if the ppdPoId matches any livestock order's sellerPoId
    const matchingOrder = livestockOrders.find(
      (order) => order.sellerPoId === ppdPoId
    );

    if (matchingOrder) {
      setSelectedLivestockOrderId(matchingOrder.sellerPoId);
    }
  }, [ppdPoId, livestockOrders, isLivestockShipmentType, isDetailMode]);

  const [saveAddressMutation] = useMutation(SAVE_ADDRESS);
  const [createGoxRfqMutation, { loading: creatingRfq }] =
    useMutation(CREATE_GOX_RFQ);
  const [connectOrderToRFQMutation, { loading: connectingOrderToRfq }] =
    useMutation(CONNECT_GOX_RFQ_ORDER);

  // Order dropdown query
  const [fetchOrders, { loading: ordersLoading }] = useLazyQuery(
    GET_ALL_SELLER_PPD_ORDER_LIST,
    {
      fetchPolicy: 'network-only',
      onCompleted: (data) => {
        if (data?.getAllOrderWithoutTransx?.success) {
          const newOrders = data.getAllOrderWithoutTransx.items || [];
          if (orderSkip === 0) {
            setOrders(newOrders);
          } else {
            setOrders((prev) => [...prev, ...newOrders]);
          }
          setHasMoreOrders(
            data.getAllOrderWithoutTransx.pagination?.hasMore || false
          );
        }
      },
      onError: (error) => {
        console.error('Error fetching orders:', error);
        toast.error('Failed to load orders');
      },
    }
  );
  const [fetchBuyerLivestockOrders, { loading: buyerLivestockOrdersLoading }] =
    useLazyQuery(GET_BUYER_LIVESTOCK_ORDERS, {
      fetchPolicy: 'network-only',
      onCompleted: (data) => {
        if (data?.getBuyerLivestockOrders?.success) {
          const mappedOrders: LivestockOrderOption[] = (
            data?.getBuyerLivestockOrders?.items || []
          ).map((item: any) => ({
            id: item?.id || '',
            title: item?.title || 'Untitled',
            sellerPoId: item?.sellerPo?.poId || item?.id || '',
            item: {
              quantity:
                typeof item?.item?.quantity === 'number'
                  ? item.item.quantity
                  : null,
              weight:
                typeof item?.item?.weight === 'number' ? item.item.weight : null,
              categoryName: item?.item?.categoryName || '',
              subcategoryName: item?.item?.subcategoryName || '',
            },
          }));
          setLivestockOrders(mappedOrders.filter((item) => item.sellerPoId));
          return;
        }
        setLivestockOrders([]);
      },
      onError: (error) => {
        console.error('Error fetching buyer livestock orders:', error);
        toast.error('Failed to load livestock orders');
      },
    });

  // Fetch RFQ details when in detail mode
  const {
    data: transxRFQDetailData,
    loading: transxRFQDetailLoading,
    error: transxRFQDetailError,
  } = useQuery(GET_TRANSX_RFQ_DETAIL, {
    variables: {
      input: {
        rfqId: rfqId || null,
        quoteId: null,
      },
    },
    skip: !isDetailMode,
    fetchPolicy: 'network-only',
  });

  useEffect(() => {
    const userId = Cookies.get('userId') || '';
    const authToken = Cookies.get('token') || '';
    setBuyerId(userId);
    setToken(authToken);
  }, []);

  useEffect(() => {
    if (!buyerId || !shouldShowLivestockOrderSelector) {
      setLivestockOrders([]);
      setSelectedLivestockOrderId('');
      return;
    }

    fetchBuyerLivestockOrders();
  }, [buyerId, shouldShowLivestockOrderSelector, fetchBuyerLivestockOrders]);

  // Map Transx RFQ data to form values
  const mapTransxRFQDataToForm = (data: any): Partial<FormValues> => {
    if (!data?.getTransxRFQDetails?.data) return {};

    const rfqData = data.getTransxRFQDetails.data;
    const formData: Partial<FormValues> = {
      requirementTitle: rfqData.title || '',
      requirementDetails: rfqData.additionalNotes || '',
      expectedPrice:
        rfqData.exceptedAmount !== undefined && rfqData.exceptedAmount !== null
          ? String(rfqData.exceptedAmount)
          : '',
      transportType: isLivestockShipmentType ? 'Road' : rfqData.transportedBy || '',
      preferredVendorLocations: rfqData.preferredLocation
        ? typeof rfqData.preferredLocation === 'string'
          ? [rfqData.preferredLocation.trim()].filter(Boolean)
          : Array.isArray(rfqData.preferredLocation)
          ? rfqData.preferredLocation
          : []
        : [],
      expectedPickupDate: rfqData.expectedPickupDate
        ? (() => {
            try {
              const date = new Date(rfqData.expectedPickupDate);
              return isNaN(date.getTime()) ? null : date;
            } catch {
              return null;
            }
          })()
        : null,
      expectedDeliveryDate: rfqData.expectedDeliveryDate
        ? (() => {
            try {
              const date = new Date(rfqData.expectedDeliveryDate);
              return isNaN(date.getTime()) ? null : date;
            } catch {
              return null;
            }
          })()
        : null,
      rfqExpiryDate: rfqData.expiryDate
        ? (() => {
            try {
              const date = new Date(rfqData.expiryDate);
              return isNaN(date.getTime()) ? null : date;
            } catch {
              return null;
            }
          })()
        : null,
    };

    return formData;
  };

  // Initialize addresses as empty arrays - will be populated from API
  const [pickupAddresses, setPickupAddresses] = useState<Address[]>([]);
  const [deliveryAddresses, setDeliveryAddresses] = useState<Address[]>([]);

  // Load addresses from API when data is available
  useEffect(() => {
    // Don't overwrite addresses if we're in detail mode and have detail addresses
    if (isDetailMode && transxRFQDetailData) {
      return;
    }

    if (addressesData?.getMyAddresses?.items) {
      const apiAddresses: Address[] = addressesData.getMyAddresses.items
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
          addressLableName: addr.addressLableName || '',
          contactName: addr.contactName || '',
          contactPhone: addr.contactPhone || addr.phoneNumber || '',
          email: addr.email || '',
          isDefault: addr.isDefault === true || addr.isDefault === 'true',
          latitude: addr.latitude ?? null,
          longitude: addr.longitude ?? null,
          title:
            `${addr.city || ''}, ${addr.state || ''}`.replace(
              /^,\s*|,\s*$/g,
              ''
            ) || 'Address',
        }));

      setPickupAddresses(apiAddresses);
      setDeliveryAddresses(apiAddresses);
    } else if (
      addressesData?.getMyAddresses &&
      addressesData.getMyAddresses.items?.length === 0
    ) {
      // Clear addresses if API returns empty array
      setPickupAddresses([]);
      setDeliveryAddresses([]);
    }
  }, [addressesData, isDetailMode, transxRFQDetailData]);

  // Set pending pickup address when it's added to the list
  useEffect(() => {
    if (pendingPickupAddressId && formRef.current) {
      const addressExists = pickupAddresses.some(
        (addr) => addr.id === pendingPickupAddressId
      );
      if (addressExists) {
        // Clear error first, then set value and mark as touched
        formRef.current.setFieldError('pickupAddressId', undefined);
        formRef.current.setFieldValue(
          'pickupAddressId',
          pendingPickupAddressId
        );
        formRef.current.setFieldTouched('pickupAddressId', true);

        // Double-check to ensure error is cleared after a brief delay
        requestAnimationFrame(() => {
          if (formRef.current && pendingPickupAddressId) {
            formRef.current.setFieldError('pickupAddressId', undefined);
          }
        });

        setPendingPickupAddressId(null);
      }
    }
  }, [pickupAddresses, pendingPickupAddressId]);

  // Initialize Google Places Autocomplete for pickup address
  useEffect(() => {
    if (!showPickupAddressForm || !pickupAddressLine1Ref.current) return;

    const checkGoogle = setInterval(() => {
      if (
        typeof window !== 'undefined' &&
        (window as any).google?.maps?.places
      ) {
        clearInterval(checkGoogle);
        initializeAutocomplete(pickupAddressLine1Ref, (address) => {
          setNewPickupAddress((prev) => ({ ...prev, ...address }));
        });
      }
    }, 100);

    return () => {
      clearInterval(checkGoogle);
    };
  }, [showPickupAddressForm]);

  // Initialize Google Places Autocomplete for delivery address
  useEffect(() => {
    if (!showDeliveryAddressForm || !deliveryAddressLine1Ref.current) return;

    const checkGoogle = setInterval(() => {
      if (
        typeof window !== 'undefined' &&
        (window as any).google?.maps?.places
      ) {
        clearInterval(checkGoogle);
        initializeAutocomplete(deliveryAddressLine1Ref, (address) => {
          setNewDeliveryAddress((prev) => ({ ...prev, ...address }));
        });
      }
    }, 100);

    return () => {
      clearInterval(checkGoogle);
    };
  }, [showDeliveryAddressForm]);

  const handleNewPickupAddressFieldChange = (
    field: keyof typeof newPickupAddress,
    value: string
  ) => {
    setNewPickupAddress((prev) => ({ ...prev, [field]: value }));
    if (pickupAddressErrors[field]) {
      setPickupAddressErrors((prev) => {
        const updated = { ...prev };
        delete updated[field];
        return updated;
      });
    }
  };

  const handleNewDeliveryAddressFieldChange = (
    field: keyof typeof newDeliveryAddress,
    value: string
  ) => {
    setNewDeliveryAddress((prev) => ({ ...prev, [field]: value }));
    if (deliveryAddressErrors[field]) {
      setDeliveryAddressErrors((prev) => {
        const updated = { ...prev };
        delete updated[field];
        return updated;
      });
    }
  };

  // Helper function to validate address
  const validateAddress = (
    address: Omit<Address, 'id'>
  ): Partial<Record<keyof Omit<Address, 'id'>, string>> => {
    const requiredFields: (keyof Omit<Address, 'id'>)[] = [
      'addressLableName',
      'addressLine1',
      'city',
      'state',
      'country',
      'zipCode',
      'contactName',
      'contactPhone',
      'email',
    ];
    const validationErrors: Partial<Record<keyof Omit<Address, 'id'>, string>> =
      {};

    requiredFields.forEach((field) => {
      if (!address[field] || !(address[field] as string)?.trim()) {
        validationErrors[field] = 'This field is required.';
      }
    });

    return validationErrors;
  };

  // Helper function to save address
  const saveAddress = async (
    address: Omit<Address, 'id'>,
    setFieldValue?: (field: string, value: any) => void,
    addressFieldName?: 'pickupAddressId' | 'deliveryAddressId'
  ) => {
    const validationErrors = validateAddress(address);
    if (Object.keys(validationErrors).length) {
      return { errors: validationErrors, success: false };
    }

    try {
      setSavingAddress(true);
      const { data: saveAddressData } = await saveAddressMutation({
        variables: {
          input: {
            addressLableName: address.addressLableName?.trim() || null,
            addressLine1: address.addressLine1.trim(),
            addressLine2: address.addressLine2?.trim() || null,
            city: address.city.trim(),
            state: address.state.trim(),
            country: address.country.trim(),
            zipCode: address.zipCode.trim(),
            contactName: address.contactName?.trim() || null,
            contactPhone: address.contactPhone?.trim() || null,
            email: address.email?.trim() || null,
            phoneNumber: address.contactPhone?.trim() || null,
            isDefault: address.isDefault ?? false,
          },
        },
      });

      if (saveAddressData?.addMyAddress?.success) {
        toast.success('Address saved successfully!');
        await refetchAddresses();

        // Auto-select the newly saved address if setFieldValue is provided
        if (
          saveAddressData?.addMyAddress?.address?.id &&
          setFieldValue &&
          addressFieldName
        ) {
          const newAddressId = `buyer-address-${saveAddressData.addMyAddress.address.id}`;
          setFieldValue(addressFieldName, newAddressId);
        }

        return { success: true };
      } else {
        toast.error(
          saveAddressData?.addMyAddress?.message || 'Failed to save address'
        );
        return { success: false };
      }
    } catch (error: any) {
      console.error('Error saving address:', error);
      toast.error(error.message || 'Failed to save address');
      return { success: false };
    } finally {
      setSavingAddress(false);
    }
  };

  const handleSavePickupAddress = async (
    setFieldValue?: (field: string, value: any) => void
  ) => {
    const validationErrors = validateAddress(newPickupAddress);
    if (Object.keys(validationErrors).length) {
      setPickupAddressErrors(validationErrors);
      return;
    }

    const result = await saveAddress(
      newPickupAddress,
      setFieldValue,
      'pickupAddressId'
    );
    if (result.success) {
      setNewPickupAddress(resetAddressForm());
      setPickupAddressErrors({});
      setShowPickupAddressForm(false);
    }
  };

  const handleSaveDeliveryAddress = async (
    setFieldValue?: (field: string, value: any) => void
  ) => {
    const validationErrors = validateAddress(newDeliveryAddress);
    if (Object.keys(validationErrors).length) {
      setDeliveryAddressErrors(validationErrors);
      return;
    }

    const result = await saveAddress(
      newDeliveryAddress,
      setFieldValue,
      'deliveryAddressId'
    );
    if (result.success) {
      setNewDeliveryAddress(resetAddressForm());
      setDeliveryAddressErrors({});
      setShowDeliveryAddressForm(false);
    }
  };

  const handleCancelPickupAddress = () => {
    setShowPickupAddressForm(false);
    setNewPickupAddress(resetAddressForm());
    setPickupAddressErrors({});
  };

  const handleCancelDeliveryAddress = () => {
    setShowDeliveryAddressForm(false);
    setNewDeliveryAddress(resetAddressForm());
    setDeliveryAddressErrors({});
  };

  const handleRemoveAddress = (
    addressId: string,
    type: 'pickup' | 'delivery'
  ) => {
    if (
      addressId.startsWith('buyer-address-') ||
      addressId.startsWith('temp-address-')
    ) {
      toast.error(
        'This address is linked to your profile and cannot be removed.'
      );
      return;
    }

    // Only allow removal for delivery addresses, not pickup addresses
    if (type === 'delivery') {
      setDeliveryAddresses((prev) =>
        prev.filter((addr) => addr.id !== addressId)
      );
    }
  };

  const validationSchema = Yup.object().shape({
    requirementTitle: Yup.string()
      .trim()
      .required('Requirement title is required'),
    // .min(3, 'Requirement title must be at least 3 characters'),
    requirementDetails: Yup.string()
      .trim()
      .required('Requirement details are required')
      .min(10, 'Requirement details must be at least 10 characters'),
    expectedPickupDate: Yup.date()
      .nullable()
      .required('Expected pickup date is required')
      .typeError('Please select a valid pickup date'),
    expectedDeliveryDate: Yup.date()
      .nullable()
      .required('Expected delivery date is required')
      .typeError('Please select a valid delivery date')
      .min(
        Yup.ref('expectedPickupDate'),
        'Delivery date must be after pickup date'
      ),
    expectedPrice: Yup.number()
      .typeError('Expected price must be a number')
      .positive('Expected price must be greater than 0')
      .required('Expected price is required'),
    transportType: Yup.string().required('Transport type is required'),
    preferredVendorLocations: Yup.array()
      .of(Yup.string())
      .required('Preferred vendor location is required'),
    pickupAddressId: Yup.string()
      .required('Pickup address is required')
      .test(
        'pickup-address-selected',
        'Please select a pickup address',
        (value) => {
          return value !== null && value !== undefined && value !== '';
        }
      ),
    deliveryAddressId: Yup.string()
      .required('Delivery address is required')
      .test(
        'delivery-address-selected',
        'Please select a delivery address',
        (value) => {
          return value !== null && value !== undefined && value !== '';
        }
      ),
    rfqExpiryDate: Yup.date()
      .nullable()
      .required('RFQ expiry date is required')
      .typeError('Please select a valid expiry date')
      .min(getMinRfqExpiryDate(), 'RFQ expiry date must be a future date'),
    livestockHeadcount: isLivestockShipmentType
      ? Yup.number()
          .typeError('Number of animals must be a number')
          .integer('Number of animals must be a whole number')
          .positive('Number of animals must be greater than 0')
          .required('Number of animals is required')
      : Yup.mixed().notRequired(),
    livestockAverageWeight: isLivestockShipmentType
      ? Yup.number()
          .transform((value, originalValue) =>
            originalValue === '' ? null : value
          )
          .nullable()
          .typeError('Average weight must be a number')
          .positive('Average weight must be greater than 0')
      : Yup.mixed().notRequired(),
    livestockSpecies: isLivestockShipmentType
      ? Yup.string().trim().notRequired()
      : Yup.mixed().notRequired(),
    livestockBreed: isLivestockShipmentType
      ? Yup.string().trim().notRequired()
      : Yup.mixed().notRequired(),
    livestockSellerPO: isLivestockShipmentType && shouldShowLivestockOrderSelector
      ? Yup.string()
          .required('Please select a seller PO id')
          .test('livestock-seller-po', 'Please select a seller PO id', (value) => {
            return Boolean(value && value.trim() !== '');
          })
      : Yup.mixed().notRequired(),
  });

  const initialValues: FormValues = {
    requirementTitle: '',
    requirementDetails: '',
    expectedPickupDate: null,
    expectedDeliveryDate: null,
    expectedPrice: '',
    transportType: isLivestockShipmentType ? 'Road' : '',
    preferredVendorLocations: [],
    pickupAddressId: '',
    deliveryAddressId: '',
    rfqExpiryDate: null,
    livestockHeadcount: '',
    livestockAverageWeight: '',
    livestockSpecies: '',
    livestockBreed: '',
    livestockSellerPO: '',
  };

  // Update form values, packages, addresses, and documents when detail data loads
  useEffect(() => {
    if (isDetailMode && transxRFQDetailData?.getTransxRFQDetails?.data) {
      const rfqData = transxRFQDetailData.getTransxRFQDetails.data;

      // Map packages from deliveryData
      if (rfqData.deliveryData && rfqData.deliveryData.length > 0) {
        const mappedPackages: Package[] = rfqData.deliveryData.map(
          (delivery: any, index: number) => {
            const pkg = delivery.PackageDimesions || {};
            return {
              id: index + 1,
              packageTypeId: '',
              packageTypeName: pkg.packageTypeName || '',
              dimensionUnit: pkg.measurementUnit || pkg.dimensionUnit || 'CM',
              length: pkg.length ? String(pkg.length) : '',
              width: pkg.width ? String(pkg.width) : '',
              height: pkg.height ? String(pkg.height) : '',
              diameter: pkg.diameter ? String(pkg.diameter) : '',
              weightUnit: pkg.unit || 'KG',
              weight: pkg.weight ? String(pkg.weight) : '',
              numberOfBoxes: pkg.boxCount ? String(pkg.boxCount) : '',
            };
          }
        );
        if (mappedPackages.length > 0) {
          setPackages(mappedPackages);
        }
      } else if (rfqData.PackageDimesions) {
        // Fallback to PackageDimesions if deliveryData is not available
        const pkg = rfqData.PackageDimesions;
        setPackages([
          {
            id: 1,
            packageTypeId: '',
            packageTypeName: pkg.packageTypeName || '',
            dimensionUnit: pkg.measurementUnit || pkg.dimensionUnit || 'CM',
            length: pkg.length ? String(pkg.length) : '',
            width: pkg.width ? String(pkg.width) : '',
            height: pkg.height ? String(pkg.height) : '',
            diameter: pkg.diameter ? String(pkg.diameter) : '',
            weightUnit: pkg.unit || 'KG',
            weight: pkg.weight ? String(pkg.weight) : '',
            numberOfBoxes: pkg.boxCount ? String(pkg.boxCount) : '',
          },
        ]);
      }

      // Map documents/attachments
      if (rfqData.attachments && rfqData.attachments.length > 0) {
        const mappedDocuments: Document[] = rfqData.attachments.map(
          (att: any) => ({
            id: att.id || att.name || null,
            name: att.name || att.desc || null,
            url: att.url || null,
            type: att.type || null,
          })
        );
        setDocuments(mappedDocuments);
      }

      // Map addresses
      const detailAddresses: Address[] = [];
      let pickupAddressId = '';
      let deliveryAddressId = '';

      if (rfqData.pickupAddress) {
        const pickupAddr: Address = {
          id: `detail-pickup-address-${Date.now()}`,
          addressLine1: rfqData.pickupAddress.addressLine1 || '',
          addressLine2: rfqData.pickupAddress.addressLine2 || '',
          city: rfqData.pickupAddress.city || '',
          state: rfqData.pickupAddress.state || '',
          country: rfqData.pickupAddress.country || '',
          zipCode: rfqData.pickupAddress.zipCode || '',
          latitude: rfqData.pickupAddress.latitude ?? null,
          longitude: rfqData.pickupAddress.longitude ?? null,
          title:
            `${rfqData.pickupAddress.city || ''}, ${
              rfqData.pickupAddress.state || ''
            }`.replace(/^,\s*|,\s*$/g, '') || 'Pickup Address',
        };
        detailAddresses.push(pickupAddr);
        pickupAddressId = pickupAddr.id;
      }

      if (rfqData.deliveryAddress) {
        const deliveryAddr: Address = {
          id: `detail-delivery-address-${Date.now()}`,
          addressLine1: rfqData.deliveryAddress.addressLine1 || '',
          addressLine2: rfqData.deliveryAddress.addressLine2 || '',
          city: rfqData.deliveryAddress.city || '',
          state: rfqData.deliveryAddress.state || '',
          country: rfqData.deliveryAddress.country || '',
          zipCode: rfqData.deliveryAddress.zipCode || '',
          latitude: rfqData.deliveryAddress.latitude ?? null,
          longitude: rfqData.deliveryAddress.longitude ?? null,
          title:
            `${rfqData.deliveryAddress.city || ''}, ${
              rfqData.deliveryAddress.state || ''
            }`.replace(/^,\s*|,\s*$/g, '') || 'Delivery Address',
        };
        detailAddresses.push(deliveryAddr);
        deliveryAddressId = deliveryAddr.id;
      }

      // Also check deliveryData for addresses
      if (rfqData.deliveryData && rfqData.deliveryData.length > 0) {
        rfqData.deliveryData.forEach((delivery: any, index: number) => {
          if (delivery.deliveryAddress) {
            const deliveryAddr: Address = {
              id: `detail-delivery-data-address-${index}-${Date.now()}`,
              addressLine1: delivery.deliveryAddress.addressLine1 || '',
              addressLine2: delivery.deliveryAddress.addressLine2 || '',
              city: delivery.deliveryAddress.city || '',
              state: delivery.deliveryAddress.state || '',
              country: delivery.deliveryAddress.country || '',
              zipCode: delivery.deliveryAddress.zipCode || '',
              latitude: delivery.deliveryAddress.latitude ?? null,
              longitude: delivery.deliveryAddress.longitude ?? null,
              title:
                `${delivery.deliveryAddress.city || ''}, ${
                  delivery.deliveryAddress.state || ''
                }`.replace(/^,\s*|,\s*$/g, '') || 'Delivery Address',
            };
            if (!detailAddresses.find((addr) => addr.id === deliveryAddr.id)) {
              detailAddresses.push(deliveryAddr);
            }
            if (!deliveryAddressId) {
              deliveryAddressId = deliveryAddr.id;
            }
          }
        });
      }

      // Set addresses first, then set form values
      if (detailAddresses.length > 0) {
        const pickupAddrs = detailAddresses.filter((addr) =>
          addr.id.includes('pickup')
        );
        const deliveryAddrs = detailAddresses.filter(
          (addr) => !addr.id.includes('pickup')
        );

        // Set addresses in state using functional update
        setPickupAddresses((prev) => {
          const existing = prev.filter(
            (addr) => !addr.id.startsWith('detail-')
          );
          return [...existing, ...pickupAddrs];
        });
        setDeliveryAddresses((prev) => {
          const existing = prev.filter(
            (addr) => !addr.id.startsWith('detail-')
          );
          return [...existing, ...deliveryAddrs];
        });

        // Store address IDs to set in form after addresses are in state
        // Use a small delay to ensure state is updated
        requestAnimationFrame(() => {
          if (formRef.current) {
            if (pickupAddressId) {
              formRef.current.setFieldValue('pickupAddressId', pickupAddressId);
            }
            if (deliveryAddressId) {
              formRef.current.setFieldValue(
                'deliveryAddressId',
                deliveryAddressId
              );
            }
          }
        });
      }
    }
  }, [isDetailMode, transxRFQDetailData]);

  const handlePackageChange = (
    index: number,
    field: keyof Package,
    value: string
  ) => {
    const updatedPackages = [...packages];
    updatedPackages[index] = {
      ...updatedPackages[index],
      [field]: value,
    };
    setPackages(updatedPackages);

    // Clear error for this field if value is provided
    if (value && value.trim()) {
      setPackageErrors((prev) => {
        const updated = { ...prev };
        if (updated[index]) {
          const packageErrors = { ...updated[index] };
          delete packageErrors[field];
          if (Object.keys(packageErrors).length === 0) {
            delete updated[index];
          } else {
            updated[index] = packageErrors;
          }
        }
        return updated;
      });
    }
  };

  const handleTypeChange = (
    index: number,
    packageTypeId: string,
    packageTypeName: string
  ) => {
    const selectedType = packageTypes.find((t) => t.id === packageTypeId);
    const resetFields: Partial<Package> = {
      packageTypeId,
      packageTypeName,
      length: '',
      width: '',
      height: '',
      diameter: '',
      weight: '',
      numberOfBoxes: '',
    };
    if (selectedType) {
      selectedType.fields.forEach((field) => {
        if (field.fieldType === 'dropdown' && field.options?.length) {
          const mappedKey = (FIELD_KEY_MAP[field.key] || field.key) as Exclude<keyof Package, 'id'>;
          resetFields[mappedKey] = field.options[0];
        }
      });
    }
    const updatedPackages = [...packages];
    updatedPackages[index] = { ...updatedPackages[index], ...resetFields };
    setPackages(updatedPackages);
    setPackageErrors((prev) => {
      const updated = { ...prev };
      delete updated[index];
      return updated;
    });
  };

  // Always generate an id that is not already in use. Deriving it from
  // packages.length produces duplicate ids once a package has been removed,
  // which collides the React keys and leaves the cards showing stale numbers.
  const getNextPackageId = (existing: Package[]) =>
    existing.reduce((max, pkg) => Math.max(max, pkg.id), 0) + 1;

  const handleAddPackage = () => {
    const newPackage: Package = {
      id: getNextPackageId(packages),
      packageTypeId: '',
      packageTypeName: '',
      dimensionUnit: 'CM',
      length: '',
      width: '',
      height: '',
      diameter: '',
      weightUnit: 'KG',
      weight: '',
      numberOfBoxes: '',
    };
    setPackages([...packages, newPackage]);
  };

  const validatePackages = (): boolean => {
    const errors: Record<number, Partial<Record<keyof Package, string>>> = {};
    let hasErrors = false;

    packages.forEach((pkg, index) => {
      const pkgErrors: Partial<Record<keyof Package, string>> = {};

      if (!pkg.packageTypeId) {
        pkgErrors.packageTypeId = 'Package type is required';
        hasErrors = true;
      } else {
        const selectedType = packageTypes.find((t) => t.id === pkg.packageTypeId);
        if (selectedType) {
          selectedType.fields.forEach((field) => {
            if (field.fieldType === 'number') {
              const mappedKey = (FIELD_KEY_MAP[field.key] || field.key) as keyof Package;
              const val = pkg[mappedKey] as string;
              if (!val || !String(val).trim()) {
                pkgErrors[mappedKey] = `${field.label} is required`;
                hasErrors = true;
              }
            }
          });
        }
      }

      if (Object.keys(pkgErrors).length > 0) {
        errors[index] = pkgErrors;
      }
    });

    setPackageErrors(errors);
    return !hasErrors;
  };

  const handleRemovePackage = (index: number) => {
    if (packages.length > 1) {
      setPackages(packages.filter((_, i) => i !== index));
      // Clear errors for removed package
      setPackageErrors((prev) => {
        const updated = { ...prev };
        delete updated[index];
        // Reindex remaining errors
        const reindexed: Record<
          number,
          Partial<Record<keyof Package, string>>
        > = {};
        Object.keys(updated).forEach((key) => {
          const oldIndex = parseInt(key);
          if (oldIndex > index) {
            reindexed[oldIndex - 1] = updated[oldIndex];
          } else {
            reindexed[oldIndex] = updated[oldIndex];
          }
        });
        return reindexed;
      });
    } else {
      toast.error('At least one package is required');
    }
  };

  const handleUploadDocx = async (
    e: React.ChangeEvent<HTMLInputElement>,
    values: FormValues,
    setFieldValue: (field: string, value: any) => void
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

      if (documents.length >= maxFiles) {
        toast.error('You can upload a maximum of 3 files.');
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

        const newFile: Document = {
          id: result.key,
          name: result.key,
          type: file.type.split('/')[0],
          url: cleanUrl,
        };

        setDocuments([...documents, newFile]);
        toast.success('Uploaded');
      } catch (error) {
        toast.error(
          'File upload failed. Please check your file format and size, then try again.'
        );
      } finally {
        setIsLoading(false);
        toast.dismiss(toastId);
        // Reset file input
        if (e.target) {
          e.target.value = '';
        }
      }
    }
  };

  const handleRemoveDocument = (index: number) => {
    setDocuments(documents.filter((_, i) => i !== index));
  };

  const handleAddLocation = (
    location: string,
    setFieldValue: (field: string, value: any) => void,
    setFieldTouched: (field: string, touched?: boolean) => void,
    preferredVendorLocations: string[]
  ) => {
    if (location && !preferredVendorLocations.includes(location)) {
      setFieldValue('preferredVendorLocations', [
        ...preferredVendorLocations,
        location,
      ]);
      setFieldTouched('preferredVendorLocations', true);
    }
  };

  const handleRemoveLocation = (
    index: number,
    setFieldValue: (field: string, value: any) => void,
    setFieldTouched: (field: string, touched?: boolean) => void,
    preferredVendorLocations: string[]
  ) => {
    const newLocations = preferredVendorLocations.filter((_, i) => i !== index);
    setFieldValue('preferredVendorLocations', newLocations);
    setFieldTouched('preferredVendorLocations', true);
  };

  const handleExpectedPriceChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    setFieldValue: (field: string, value: any) => void
  ) => {
    const value = e.target.value;
    setExpectedPrice(value);
    setFieldValue('expectedPrice', value);
  };

  // Order dropdown handlers
  const handleOrderSearch = (searchTerm: string) => {
    setOrderSearchTerm(searchTerm);
    setOrderSkip(0);
    setHasMoreOrders(true);
    fetchOrders({
      variables: {
        input: {
          search: searchTerm || null,
          buyerId: buyerId || null,
          skip: 0,
          limit: orderLimit,
          asc: false,
        },
      },
    });
  };

  const handleLoadMoreOrders = () => {
    if (!ordersLoading && hasMoreOrders) {
      const nextSkip = orderSkip + orderLimit;
      setOrderSkip(nextSkip);
      fetchOrders({
        variables: {
          input: {
            search: orderSearchTerm || null,
            buyerId: buyerId || null,
            skip: nextSkip,
            limit: orderLimit,
            asc: false,
          },
        },
      });
    }
  };

  const handleOrderSelect = (
    order: Order,
    setFieldValue: (field: string, value: any) => void,
    setFieldTouched: (field: string, touched?: boolean) => void,
    setFieldError?: (field: string, message: string | undefined) => void
  ) => {
    try {
      if (
        !order.packageDimensions ||
        !Array.isArray(order.packageDimensions) ||
        order.packageDimensions.length === 0
      ) {
        toast.error('No package dimensions available for this order');
        return;
      }
      setSelectedOrder(order);
      // Map package dimensions - packageDimensions is an array
      if (
        order.packageDimensions &&
        Array.isArray(order.packageDimensions) &&
        order.packageDimensions.length > 0
      ) {
        const mappedPackages: Package[] = order.packageDimensions.map(
          (pkgItem: any, index: number) => {
            const matchedType = packageTypes.find(
              (t) =>
                t.name.toLowerCase() === (pkgItem.packageType || '').toLowerCase()
            );
            return {
              id: index + 1,
              packageTypeId: matchedType?.id ?? '',
              packageTypeName: matchedType?.name ?? '',
              dimensionUnit: pkgItem.measurementUnit || 'cm',
              length: pkgItem.length ? String(pkgItem.length) : '',
              width: pkgItem.width ? String(pkgItem.width) : '',
              height: pkgItem.height ? String(pkgItem.height) : '',
              diameter: pkgItem.barrelDimensions?.diameter
                ? String(pkgItem.barrelDimensions.diameter)
                : pkgItem.diameter
                ? String(pkgItem.diameter)
                : '',
              weightUnit: pkgItem.unit || 'kg',
              weight: pkgItem.weight ? String(pkgItem.weight) : '',
              numberOfBoxes: pkgItem.boxCount ? String(pkgItem.boxCount) : '',
            };
          }
        );

        if (mappedPackages.length > 0) {
          setPackages(mappedPackages);
        }
      }

      // Map pickup address
      if (order.pickupAddress) {
        const pickupAddr = order.pickupAddress;
        const mappedAddress: Address = {
          id: '', // Will be set after checking/adding
          addressLine1: pickupAddr.addressLine1 || '',
          addressLine2: pickupAddr.addressLine2 || '',
          city: pickupAddr.city || '',
          state: pickupAddr.state || '',
          country: pickupAddr.country || '',
          zipCode: pickupAddr.zipCode || '',
          contactName: pickupAddr.contactName || '',
          contactPhone: pickupAddr.contactPhone || '',
          latitude: pickupAddr.latitude ?? null,
          longitude: pickupAddr.longitude ?? null,
          title:
            `${pickupAddr.city || ''}, ${pickupAddr.state || ''}`.replace(
              /^,\s*|,\s*$/g,
              ''
            ) || 'Pickup Address',
        };

        // Check if address already exists by comparing key fields
        const existingAddress = pickupAddresses.find(
          (addr) =>
            addr.addressLine1 === mappedAddress.addressLine1 &&
            addr.city === mappedAddress.city &&
            addr.state === mappedAddress.state &&
            addr.zipCode === mappedAddress.zipCode
        );

        if (existingAddress) {
          // Address exists - select it immediately
          // Use formRef to ensure consistent state updates
          if (formRef.current) {
            formRef.current.setFieldError('pickupAddressId', undefined);
            formRef.current.setFieldValue(
              'pickupAddressId',
              existingAddress.id
            );
            formRef.current.setFieldTouched('pickupAddressId', true);
          } else {
            // Fallback to prop methods
            if (setFieldError) {
              setFieldError('pickupAddressId', undefined);
            }
            setFieldValue('pickupAddressId', existingAddress.id);
            setFieldTouched('pickupAddressId', true);
          }
        } else {
          // Address doesn't exist - add it and select
          const addressId = `order-pickup-${Date.now()}-${Math.random()
            .toString(36)
            .substr(2, 9)}`;
          mappedAddress.id = addressId;

          // Add address to state first
          setPickupAddresses((prev) => [...prev, mappedAddress]);

          // Set pending address ID - useEffect will handle setting the form value
          setPendingPickupAddressId(addressId);
        }
      }

      setIsOrderDropdownOpen(false);
    } catch (error) {
      console.error('Error selecting order:', error);
      toast.error('Failed to prefill order data');
    }
  };

  const toggleOrderDropdown = () => {
    if (!isOrderDropdownOpen && orders.length === 0 && !ordersLoading) {
      // Initial load when opening dropdown
      handleOrderSearch('');
    }
    setIsOrderDropdownOpen(!isOrderDropdownOpen);
  };

  // Handle package selection from Required Packages modal
  const handleRequiredPackageSelect = (packagesData: {
    packageTypeName: string;
    dimensionUnit: string;
    length: string;
    width: string;
    height: string;
    diameter: string;
    weightUnit: string;
    weight: string;
    numberOfBoxes: string;
  }[]) => {
    // Check if the first package is the empty initial one (all fields empty)
    const firstPackageIsEmpty =
      packages.length === 1 &&
      !packages[0].packageTypeId &&
      !packages[0].length &&
      !packages[0].diameter &&
      !packages[0].weight &&
      !packages[0].numberOfBoxes;

    // A package the buyer typed in is wrong when its details exist nowhere in
    // the order's unassigned packages. Picking the correct package of that type
    // from the modal updates that entry instead of leaving a duplicate behind.
    const replacedPackageIds = new Set<number>();
    const takeWrongPackageId = (packageTypeName: string) => {
      if (firstPackageIsEmpty || mismatchAvailablePackages.length === 0) {
        return null;
      }
      const wrongPackage = packages.find(
        (pkg) =>
          !replacedPackageIds.has(pkg.id) &&
          (pkg.packageTypeName ?? '').toLowerCase() ===
            (packageTypeName ?? '').toLowerCase() &&
          !mismatchAvailablePackages.some((availablePkg) =>
            isSamePackageSpec(pkg, availablePkg)
          )
      );
      if (!wrongPackage) return null;
      replacedPackageIds.add(wrongPackage.id);
      return wrongPackage.id;
    };

    // Create new packages from the array
    const startId = firstPackageIsEmpty ? 1 : getNextPackageId(packages);
    const newPackages: Package[] = packagesData.map((pkgData, index) => {
      const matchedType = packageTypes.find(
        (t) => t.name.toLowerCase() === pkgData.packageTypeName.toLowerCase()
      );
      const packageTypeName = matchedType?.name ?? pkgData.packageTypeName;
      const wrongPackageId = takeWrongPackageId(packageTypeName);
      return {
        id: wrongPackageId ?? startId + index,
        packageTypeId: matchedType?.id ?? '',
        packageTypeName,
        dimensionUnit: pkgData.dimensionUnit,
        length: pkgData.length,
        width: pkgData.width,
        height: pkgData.height,
        diameter: pkgData.diameter,
        weightUnit: pkgData.weightUnit,
        weight: pkgData.weight,
        numberOfBoxes: pkgData.numberOfBoxes,
      };
    });

    if (firstPackageIsEmpty) {
      // Replace the empty initial package with the new packages
      setPackages(newPackages);
    } else {
      // Update the wrong entries in place and append the remaining ones
      const replacementById = new Map(
        newPackages
          .filter((pkg) => replacedPackageIds.has(pkg.id))
          .map((pkg) => [pkg.id, pkg])
      );
      setPackages([
        ...packages.map((pkg) => replacementById.get(pkg.id) ?? pkg),
        ...newPackages.filter((pkg) => !replacedPackageIds.has(pkg.id)),
      ]);
      // Drop the validation errors left on the entries that were just replaced
      if (replacedPackageIds.size > 0) {
        setPackageErrors((prev) => {
          const updated = { ...prev };
          packages.forEach((pkg, index) => {
            if (replacedPackageIds.has(pkg.id)) {
              delete updated[index];
            }
          });
          return updated;
        });
      }
    }
    toast.success(`${packagesData.length} package(s) added from Required Packages`);
  };

  const matchTopRfq = async (values: FormValues, rfqId: any) => {
    try {
      await axios.post(
        `${PUBLIC_AI_TOP_MATCH}rfq/match`,
        {
          title: values.requirementTitle,
          detailRequirements: values.requirementDetails,
          preferredLocation:
            values.preferredVendorLocations.length > 0
              ? values.preferredVendorLocations.join(', ')
              : null,
          expiryDate: values.rfqExpiryDate
            ? values.rfqExpiryDate.toISOString()
            : null,
          createdAt: new Date().toISOString(),
          id: rfqId,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `${token}`,
          },
        }
      );
    } catch (error: any) {
      console.error(
        'Quote Recommended API Error:',
        error.response?.data || error.message
      );
      // Don't throw error - this is optional functionality
    }
  };

  const getSelectedBoxesTotal = (items: Package[]) => {
    return items.reduce((sum, pkg) => {
      const value = Number(pkg.numberOfBoxes);
      return Number.isFinite(value) ? sum + value : sum;
    }, 0);
  };

  const getAvailableBoxesFromOrder = (order: Order | null) => {
    if (!order) return null;
    if (typeof order.remainingBoxes === 'number') {
      return order.remainingBoxes;
    }
    if (Array.isArray(order.packageDimensions)) {
      const total = order.packageDimensions.reduce((sum, pkg) => {
        if (typeof pkg.remainingBoxCount === 'number') {
          return sum + pkg.remainingBoxCount;
        }
        if (
          typeof pkg.boxCount === 'number' &&
          typeof pkg.allocatedBoxCount === 'number'
        ) {
          return sum + Math.max(pkg.boxCount - pkg.allocatedBoxCount, 0);
        }
        if (typeof pkg.boxCount === 'number') {
          return sum + pkg.boxCount;
        }
        return sum;
      }, 0);
      return total;
    }
    return null;
  };

  // The backend rejects the RFQ with a different wording for every way the
  // entered packages can differ from the order's unassigned packages - wrong
  // dimensions, wrong weight, wrong package type, or more boxes/bags/barrels
  // than are left to assign. All of them belong in the Package Information
  // Mismatch modal, so the message is matched on the package wording it carries
  // instead of one fixed sentence. Anything else keeps its own error toast.
  const isPackageMismatchMessage = (message?: string | null) => {
    if (!message) return false;
    const normalized = message.toLowerCase();
    const mentionsPackages =
      /(package|item|box|bag|barrel|container|dimension|measurementunit|weight|quantity)/.test(
        normalized
      );
    if (!mentionsPackages) return false;
    return /(match|mismatch|available|remaining|exceed|left to assign|unassigned|not enough|insufficient|cannot find|can not find|can't find)/.test(
      normalized
    );
  };

  const getMutationErrorMessage = (error: any): string | null => {
    if (!error) return null;
    if (typeof error === 'string') return error;
    const graphQLErrors = error.graphQLErrors;
    if (Array.isArray(graphQLErrors) && graphQLErrors.length > 0) {
      return graphQLErrors
        .map((entry: any) => entry?.message)
        .filter(Boolean)
        .join(' ');
    }
    const networkErrors = error?.networkError?.result?.errors;
    if (Array.isArray(networkErrors) && networkErrors.length > 0) {
      return networkErrors
        .map((entry: any) => entry?.message)
        .filter(Boolean)
        .join(' ');
    }
    return error?.message || null;
  };

  const showBoxCountExceededModal = () => {
    const availableBoxes = getAvailableBoxesFromOrder(selectedOrder);
    const selectedBoxes = getSelectedBoxesTotal(packages);
    const safeAvailable =
      typeof availableBoxes === 'number' ? availableBoxes : 0;
    setBoxCountError({ available: safeAvailable, selected: selectedBoxes });
  };

  /* ---- Package information mismatch modal (view helpers only) ---- */
  const formatMismatchSize = (
    values: Array<string | number | null | undefined>,
    unit?: string | null
  ) => {
    const parts = values
      .map((value) =>
        value === null || value === undefined ? '' : String(value).trim()
      )
      .filter((value) => value !== '');
    if (parts.length === 0) return null;
    const suffix = unit ? ` ${String(unit).toLowerCase()}` : '';
    return `${parts.join(' × ')}${suffix}`;
  };

  const formatMismatchWeight = (
    weight?: string | number | null,
    unit?: string | null
  ) => {
    const value =
      weight === null || weight === undefined ? '' : String(weight).trim();
    if (value === '') return null;
    return `${value}${unit ? ` ${String(unit).toLowerCase()}` : ''}`;
  };

  const isSameMeasurement = (
    a: string | number | null | undefined,
    b: string | number | null | undefined
  ) => {
    const numA = Number(a);
    const numB = Number(b);
    const hasA = a !== '' && a !== null && a !== undefined;
    const hasB = b !== '' && b !== null && b !== undefined;
    if (hasA && hasB && Number.isFinite(numA) && Number.isFinite(numB)) {
      return numA === numB;
    }
    return (
      String(a ?? '')
        .trim()
        .toLowerCase() ===
      String(b ?? '')
        .trim()
        .toLowerCase()
    );
  };

  // Compares a buyer entered package with an unassigned package of the order,
  // following the same type aware rules used by the Required Packages modal
  const isSamePackageSpec = (
    pkg: Package,
    availablePkg: RequiredPackageData
  ) => {
    if (
      !pkg.packageTypeName ||
      pkg.packageTypeName.toLowerCase() !==
        (availablePkg.packageType ?? '').toLowerCase()
    ) {
      return false;
    }
    const weightMatches =
      isSameMeasurement(pkg.weight, availablePkg.weight) &&
      isSameMeasurement(pkg.weightUnit, availablePkg.weightUnit);
    if (availablePkg.packageType === 'Bag') {
      return weightMatches;
    }
    if (availablePkg.packageType === 'Barrel') {
      return (
        weightMatches &&
        isSameMeasurement(pkg.diameter, availablePkg.length) &&
        isSameMeasurement(pkg.height, availablePkg.height) &&
        isSameMeasurement(pkg.dimensionUnit, availablePkg.dimensionUnit)
      );
    }
    return (
      weightMatches &&
      isSameMeasurement(pkg.length, availablePkg.length) &&
      isSameMeasurement(pkg.width, availablePkg.width) &&
      isSameMeasurement(pkg.height, availablePkg.height) &&
      isSameMeasurement(pkg.dimensionUnit, availablePkg.dimensionUnit)
    );
  };

  // Unassigned packages of the order, from the same API the Required Packages
  // modal uses. Kept loaded so a buyer entered package can be told apart from a
  // wrong one, both for the mismatch modal and for the Required Packages picker.
  const {
    data: mismatchPackagesResponse,
    loading: mismatchPackagesLoading,
  } = useOrderPackageAssignments(ppdPoId);

  const mismatchAvailablePackages =
    mismatchPackagesResponse?.data?.packagesLeftToAssign ?? [];
  const mismatchEnteredPackages = boxCountError ? packages : [];
  const hasSingleMismatchPackage = mismatchEnteredPackages.length <= 1;

  const matchingAvailableCount = mismatchAvailablePackages.reduce(
    (sum, availablePkg) =>
      mismatchEnteredPackages.some((pkg) =>
        isSamePackageSpec(pkg, availablePkg)
      )
        ? sum + (Number(availablePkg.boxCount) || 0)
        : sum,
    0
  );

  const listedUnassignedCount = mismatchAvailablePackages.reduce(
    (sum, availablePkg) => sum + (Number(availablePkg.boxCount) || 0),
    0
  );
  const apiUnassignedCount =
    mismatchPackagesResponse?.data?.unassignedCount ?? 0;
  let totalUnassignedCount = apiUnassignedCount;
  if (totalUnassignedCount <= 0) totalUnassignedCount = listedUnassignedCount;
  if (totalUnassignedCount <= 0) {
    totalUnassignedCount = boxCountError?.available ?? 0;
  }

  // Closes the mismatch modal, brings the package section into view and glows
  // the Required Packages button so the buyer knows where to look next
  const handleReviewPackageDetails = () => {
    setBoxCountError(null);
    if (highlightTimerRef.current) {
      clearTimeout(highlightTimerRef.current);
    }
    setHighlightRequiredPackages(true);
    setTimeout(() => {
      const target =
        requiredPackagesButtonRef.current || packageSectionRef.current;
      target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 0);
    highlightTimerRef.current = setTimeout(() => {
      setHighlightRequiredPackages(false);
      highlightTimerRef.current = null;
    }, 4000);
  };

  useEffect(
    () => () => {
      if (highlightTimerRef.current) {
        clearTimeout(highlightTimerRef.current);
      }
    },
    []
  );

  // An entered package is flagged when no unassigned package of the order
  // shares its specification with enough quantity left
  const isEnteredPackageMatched = (pkg: Package) =>
    mismatchAvailablePackages.some(
      (availablePkg) =>
        isSamePackageSpec(pkg, availablePkg) &&
        (Number(availablePkg.boxCount) || 0) >= (Number(pkg.numberOfBoxes) || 0)
    );

  const handleSubmit = async (values: FormValues) => {
    // Mark livestock order as touched if it's required
    if (isLivestockShipmentType && shouldShowLivestockOrderSelector) {
      setLivestockOrderTouched(true);
      if (!selectedLivestockOrderId) {
        // Set Formik error so it displays properly
        if (formRef.current) {
          formRef.current.setFieldError('livestockSellerPO', 'Please select a seller PO id');
          formRef.current.setSubmitting(false);
        }
        return;
      }
    }

    // Validate packages
    if (!isLivestockShipmentType && !validatePackages()) {
      toast.error('Please fill all required package dimension fields');
      return;
    }

    if (!isLivestockShipmentType) {
      const availableBoxes = getAvailableBoxesFromOrder(selectedOrder);
      const selectedBoxes = getSelectedBoxesTotal(packages);
      if (availableBoxes !== null && selectedBoxes > availableBoxes) {
        setBoxCountError({ available: availableBoxes, selected: selectedBoxes });
        return;
      }
    }

    try {
      // Get selected addresses
      const selectedPickupAddress = pickupAddresses.find(
        (addr) => addr.id === values.pickupAddressId
      );
      const selectedDeliveryAddress = deliveryAddresses.find(
        (addr) => addr.id === values.deliveryAddressId
      );

      if (!selectedPickupAddress) {
        toast.error('Please select a pickup address');
        return;
      }

      if (!selectedDeliveryAddress) {
        toast.error('Please select a delivery address');
        return;
      }

      // Format dates to ISO string
      const formatDate = (date: Date | null): string | null => {
        if (!date) return null;
        return date.toISOString();
      };

      // Prepare attachments array
      const attachments = documents.map((doc) => ({
        id: doc.id || null,
        name: doc.name || null,
        type: doc.type || null,
        url: doc.url || null,
      }));

      // If no documents, send empty array with one null object
      const formattedAttachments = attachments.length > 0 ? attachments : null;

      // Join preferred vendor locations into a single string (or use first one)
      const preferredLocation =
        values.preferredVendorLocations.length > 0
          ? values.preferredVendorLocations.join(', ')
          : null;
      const preferredLocationDetails =
        values.preferredVendorLocations.length > 0
          ? values.preferredVendorLocations.map((loc: string) => {
              const parts = loc.split(',').map((p: string) => p.trim());
              return { city: parts[0] || '', state: parts[1] || '', country: parts[2] || '' };
            })
          : null;

      const parseIntOrNull = (value?: string): number | null => {
        const trimmedValue = value?.trim();
        if (!trimmedValue) return null;
        const parsed = Number(trimmedValue);
        if (!Number.isFinite(parsed) || !Number.isInteger(parsed)) {
          return null;
        }
        return parsed;
      };

      const parseFloatOrNull = (value?: string): number | null => {
        const trimmedValue = value?.trim();
        if (!trimmedValue) return null;
        const parsed = Number.parseFloat(trimmedValue);
        return Number.isNaN(parsed) ? null : parsed;
      };

      const additionalNotes = values.requirementDetails?.trim() || null;

      const selectedShipmentTypeEnum =
        shipmentTypeEnumMap[selectedShipmentType.id] || 'GeneralCargo';
      const linkedPpdPoId =
        ppdPOIDForRawMaterial ||
        ppdPoId ||
        selectedLivestockOrderId ||
        null;
      const livestockInput = isLivestockShipmentType
        ? {
            headcount: parseIntOrNull(values.livestockHeadcount),
            avgWeightPerAnimal: parseFloatOrNull(values.livestockAverageWeight),
            species: values.livestockSpecies?.trim() || null,
            breed: values.livestockBreed?.trim() || null,
          }
        : {};

      // Prepare deliveryData with package dimensions
      const toNum = (v?: string) => (v?.trim() && !isNaN(Number(v)) ? Number(v) : null);
      const deliveryData = isLivestockShipmentType
        ? null
        : packages.map((pkg) => {
            const type = pkg.packageTypeName?.toUpperCase();
            const packageTypeEnum = type
              ? type.charAt(0) + type.slice(1).toLowerCase()
              : null;
            const isBox = type === 'BOX';
            const isBag = type === 'BAG';
            const isBarrel = type === 'BARREL';
            const isContainer = type === 'CONTAINER';
            return {
              packageData: [
                {
                  packageType: packageTypeEnum,
                  boxDimensions: isBox ? {
                    dimensionUnit: pkg.dimensionUnit || null,
                    length: toNum(pkg.length),
                    width: toNum(pkg.width),
                    height: toNum(pkg.height),
                    weightUnit: pkg.weightUnit || null,
                    weightPerBox: toNum(pkg.weight),
                    numberOfBoxes: toNum(pkg.numberOfBoxes),
                  } : null,
                  bagDimensions: isBag ? {
                    weightUnit: pkg.weightUnit || null,
                    weightPerBag: toNum(pkg.weight),
                    numberOfBags: toNum(pkg.numberOfBoxes),
                  } : null,
                  barrelDimensions: isBarrel ? {
                    dimensionUnit: pkg.dimensionUnit || null,
                    diameter: toNum(pkg.diameter),
                    height: toNum(pkg.height),
                    weightUnit: pkg.weightUnit || null,
                    weightPerBarrel: toNum(pkg.weight),
                    numberOfBarrels: toNum(pkg.numberOfBoxes),
                  } : null,
                  containerDimensions: isContainer ? {
                    dimensionUnit: pkg.dimensionUnit || null,
                    length: toNum(pkg.length),
                    width: toNum(pkg.width),
                    height: toNum(pkg.height),
                    weightUnit: pkg.weightUnit || null,
                    weightPerContainer: toNum(pkg.weight),
                    numberOfContainers: toNum(pkg.numberOfBoxes),
                  } : null,
                },
              ],
            };
          });

      // Prepare API input
      const input = {
        ...((linkedPpdPoId && productIdIndex) && { ppdPOIDForRawMaterial: linkedPpdPoId }),
         ...(!productIdIndex && { ppdPoId: linkedPpdPoId}),
        
        ...(productIdIndex !== null && { productIdIndex }),
        additionalNotes: additionalNotes,
        attachments: formattedAttachments,
        transportedBy: isLivestockShipmentType
          ? 'Road'
          : values.transportType || null,
        title: values.requirementTitle || null,
        preferredLocation: preferredLocation,
        preferredLocationDetails: preferredLocationDetails,
        expectedPickupDate: formatCalendarDateTimeUtcForApi(values.expectedPickupDate),
        expectedDeliveryDate: formatCalendarDateTimeUtcForApi(values.expectedDeliveryDate),
        exceptedAmount: values.expectedPrice
          ? String(values.expectedPrice).trim() || null
          : null,
        expiryDate: formatCalendarDateTimeUtcForApi(values.rfqExpiryDate),
        integrityTracker: false,
        shipmentType: selectedShipmentTypeEnum,
        inTransitTradePermission: false,
        ...livestockInput,
        deliveryData: deliveryData,
        pickupAddress: {
          addressLine1: selectedPickupAddress.addressLine1 || null,
          addressLine2: selectedPickupAddress.addressLine2 || null,
          city: selectedPickupAddress.city || null,
          country: selectedPickupAddress.country || null,
          state: selectedPickupAddress.state || null,
          zipCode: selectedPickupAddress.zipCode || null,
          contactName: selectedPickupAddress.contactName || null,
          contactPhone: selectedPickupAddress.contactPhone || null,
          latitude: selectedPickupAddress.latitude ?? null,
          longitude: selectedPickupAddress.longitude ?? null,
          addressLableName: selectedPickupAddress.addressLableName || null,
          email: selectedPickupAddress.email || null,
          isDefault: selectedPickupAddress.isDefault ?? null,
          phoneNumber: selectedPickupAddress.contactPhone || null,
        },
        deliveryAddress: {
          addressLine1: selectedDeliveryAddress.addressLine1 || null,
          addressLine2: selectedDeliveryAddress.addressLine2 || null,
          city: selectedDeliveryAddress.city || null,
          country: selectedDeliveryAddress.country || null,
          state: selectedDeliveryAddress.state || null,
          zipCode: selectedDeliveryAddress.zipCode || null,
          contactName: selectedDeliveryAddress.contactName || null,
          contactPhone: selectedDeliveryAddress.contactPhone || null,
          latitude: selectedDeliveryAddress.latitude ?? null,
          longitude: selectedDeliveryAddress.longitude ?? null,
          addressLableName: selectedDeliveryAddress.addressLableName || null,
          email: selectedDeliveryAddress.email || null,
          isDefault: selectedDeliveryAddress.isDefault ?? null,
          phoneNumber: selectedDeliveryAddress.contactPhone || null,
        },
      };
      // console.log("🚀 ~ handleSubmit ~ input:", input)

      // Call API
      const { data } = await createGoxRfqMutation({
        variables: {
          input: input,
        },
      });
      if (data?.createTransxRFQ?.success) {
        // if (isLivestockShipmentType) {
        //   const createdRfqIdFromResponse = data?.createTransxRFQ?.rfqId;
        //   const createdRfqData = data?.createTransxRFQ?.data;
        //   const createdRfqId =
        //     createdRfqIdFromResponse ||
        //     (typeof createdRfqData === 'string'
        //       ? createdRfqData
        //       : createdRfqData?.id || createdRfqData?.rfqId || null);

        //   if (!createdRfqId) {
        //     toast.error(
        //       'RFQ created, but failed to get RFQ id for order connection'
        //     );
        //     return;
        //   }

        //   const { data: connectData } = await connectOrderToRFQMutation({
        //     variables: {
        //       input: {
        //         rfqId: createdRfqId,
        //         ppdPoId: linkedPpdPoId,
        //       },
        //     },
        //   });

        //   if (!connectData?.connectOrderToRFQ?.success) {
        //     toast.error(
        //       connectData?.connectOrderToRFQ?.message ||
        //         'Failed to connect livestock order to RFQ'
        //     );
        //     return;
        //   }
        // }

        // toast.success(
        //   data.createTransxRFQ.message || 'RFQ created successfully!'
        // );
        setOpen(true);
        // Call quote recommended API after successful RFQ creation
        // const rfqId = data?.createTransxRFQ?.data
        // if (rfqId) {
        //   await matchTopRfq(values, rfqId)
        // }

        window.location.href = '/app/new-rfq';
      } else {
        const errorMessage = data?.createTransxRFQ?.message;
        if (isPackageMismatchMessage(errorMessage)) {
          showBoxCountExceededModal();
          return;
        }
        toast.error(errorMessage || 'Failed to create RFQ');
      }
    } catch (error: any) {
      console.error('Error creating RFQ:', error);
      const errorMessage =
        getMutationErrorMessage(error) || 'Failed to create RFQ';
      if (isPackageMismatchMessage(errorMessage)) {
        showBoxCountExceededModal();
        return;
      }
      toast.error(errorMessage);
    }
  };

  // Get initial values from API if in detail mode
  const getInitialValues = (): FormValues => {
    if (isDetailMode && transxRFQDetailData?.getTransxRFQDetails?.data) {
      const mappedData = mapTransxRFQDataToForm(transxRFQDetailData);
      return {
        ...initialValues,
        ...mappedData,
      };
    }
    return initialValues;
  };

  // Form ref to update values when API data loads
  const formRef = useRef<any>(null);

  useEffect(() => {
    if (!isLivestockShipmentType || !formRef.current) return;

    if (selectedLivestockOrder) {
      formRef.current.setFieldValue(
        'livestockHeadcount',
        selectedLivestockOrder.item.quantity !== null
          ? String(selectedLivestockOrder.item.quantity)
          : ''
      );
      formRef.current.setFieldValue(
        'livestockAverageWeight',
        selectedLivestockOrder.item.weight !== null
          ? String(selectedLivestockOrder.item.weight)
          : ''
      );
      formRef.current.setFieldValue(
        'livestockSpecies',
        selectedLivestockOrder.item.categoryName || ''
      );
      formRef.current.setFieldValue(
        'livestockBreed',
        selectedLivestockOrder.item.subcategoryName || ''
      );
      return;
    }

    if (shouldShowLivestockOrderSelector && !selectedLivestockOrderId) {
      formRef.current.setFieldValue('livestockHeadcount', '');
      formRef.current.setFieldValue('livestockAverageWeight', '');
      formRef.current.setFieldValue('livestockSpecies', '');
      formRef.current.setFieldValue('livestockBreed', '');
    }
  }, [
    isLivestockShipmentType,
    selectedLivestockOrder,
    selectedLivestockOrderId,
    shouldShowLivestockOrderSelector,
  ]);

  // Enforce Road Transport for livestock shipment type.
  useEffect(() => {
    if (!isLivestockShipmentType || !formRef.current) return;

    if (formRef.current.values?.transportType !== 'Road') {
      formRef.current.setFieldValue('transportType', 'Road');
      formRef.current.setFieldTouched('transportType', false);
    }
  }, [isLivestockShipmentType]);

  // Update form values when API data loads
  useEffect(() => {
    if (
      isDetailMode &&
      transxRFQDetailData?.getTransxRFQDetails?.data &&
      formRef.current
    ) {
      const mappedData = mapTransxRFQDataToForm(transxRFQDetailData);
      const rfqData = transxRFQDetailData.getTransxRFQDetails.data;

      // Set all form values except addresses and preferred locations (they are set separately)
      Object.keys(mappedData).forEach((key) => {
        if (
          mappedData[key as keyof FormValues] !== undefined &&
          key !== 'pickupAddressId' &&
          key !== 'deliveryAddressId' &&
          key !== 'preferredVendorLocations'
        ) {
          formRef.current?.setFieldValue(
            key,
            mappedData[key as keyof FormValues]
          );
        }
      });

      // Set preferred vendor locations explicitly - handle both string and array formats
      if (rfqData.preferredLocation) {
        const locations =
          typeof rfqData.preferredLocation === 'string'
            ? [rfqData.preferredLocation.trim()].filter(Boolean)
            : Array.isArray(rfqData.preferredLocation)
            ? rfqData.preferredLocation
            : [];
        if (locations.length > 0) {
          // Use setTimeout to ensure form is ready
          setTimeout(() => {
            if (formRef.current) {
              formRef.current.setFieldValue(
                'preferredVendorLocations',
                locations
              );
            }
          }, 100);
        }
      } else if (
        mappedData.preferredVendorLocations &&
        mappedData.preferredVendorLocations.length > 0
      ) {
        // Fallback to mappedData if preferredLocation is not directly available
        setTimeout(() => {
          if (formRef.current) {
            formRef.current.setFieldValue(
              'preferredVendorLocations',
              mappedData.preferredVendorLocations
            );
          }
        }, 100);
      }

      // Update expected price state
      if (mappedData.expectedPrice !== undefined) {
        setExpectedPrice(mappedData.expectedPrice);
      }
    }
  }, [isDetailMode, transxRFQDetailData]);

  // Set address form values after addresses are available
  useEffect(() => {
    if (
      isDetailMode &&
      formRef.current &&
      pickupAddresses.length > 0 &&
      deliveryAddresses.length > 0
    ) {
      // Find detail addresses
      const detailPickupAddr = pickupAddresses.find((addr) =>
        addr.id.startsWith('detail-pickup-')
      );
      const detailDeliveryAddr = deliveryAddresses.find(
        (addr) =>
          addr.id.startsWith('detail-delivery-') ||
          addr.id.startsWith('detail-delivery-data-')
      );

      if (detailPickupAddr && !formRef.current.values.pickupAddressId) {
        formRef.current.setFieldValue('pickupAddressId', detailPickupAddr.id);
      }
      if (detailDeliveryAddr && !formRef.current.values.deliveryAddressId) {
        formRef.current.setFieldValue(
          'deliveryAddressId',
          detailDeliveryAddr.id
        );
      }
    }
  }, [isDetailMode, pickupAddresses, deliveryAddresses]);

  const getReturnUrl = () => {
    const returnTo = sessionStorage.getItem('returnToActiveOrder');
    return returnTo || '/app/new-rfq';
  };

  const clearReturnUrl = () => {
    sessionStorage.removeItem('returnToActiveOrder');
  };

  const returnUrlRef = useRef<string | null>(null);

  useEffect(() => {
    returnUrlRef.current = sessionStorage.getItem('returnToActiveOrder');
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }

    const redirectTimer = setTimeout(() => {
      setOpen(false);
      const returnUrl = getReturnUrl();
      clearReturnUrl();
      window.location.href = returnUrl;      
      router.push(returnUrl);
    }, 3000);

    return () => clearTimeout(redirectTimer);
  }, [open, router]);

  const handleShipmentTypeSelect = (shipmentType: ShipmentTypeOption) => {
    setIsShipmentTypeModalOpen(false);
    setSelectedShipmentType(shipmentType);
    // Force Formik to reinitialize by changing the key
    setShipmentTypeKey((prev) => prev + 1);
    // Update URL after state update
    setTimeout(() => {
      updateShipmentTypeInUrl(shipmentType.id);
    }, 0);
  };

  return (
    <div className="create-gox-page">
      <div className="create-gox-container">
        <Formik
          key={shipmentTypeKey}
          innerRef={formRef}
          initialValues={getInitialValues()}
          validationSchema={validationSchema}
          onSubmit={(values) => handleSubmit(values)}
          enableReinitialize={true}
        >
          {({
            values,
            errors,
            touched,
            setFieldValue,
            handleChange,
            handleBlur,
            setFieldTouched,
            setFieldError,
          }) => (
            <Form>
              <TopHeader title="GOX Solutions" backoption={true} />
              <div className="create-gox-card mb-4 mt-4">
                <h5 className="create-gox-card-heading">Select Shipment Type</h5>
                <div className="create-gox-card-content">
                  <div className="gox-shipment-row">
                    <div className="gox-shipment-left">
                      <div className="gox-shipment-icon">
                        <IoArrowForward size={20} />
                      </div>
                      <div className="gox-shipment-texts">
                        <h6 className="gox-shipment-title">
                          {selectedShipmentType.title}
                        </h6>
                        <p className="gox-shipment-description">
                          {selectedShipmentType.description}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="gox-shipment-change-btn"
                      onClick={() => setIsShipmentTypeModalOpen(true)}
                    >
                      Change
                    </button>
                  </div>
                </div>
              </div>
              {shouldShowLivestockOrderSelector && (
                <div className="create-gox-card mb-4">
                  <h5 className="create-gox-card-heading mb-4">
                    Select Livestock Seller PO
                  </h5>
                  <div className="create-gox-card-content">
                    {errors.livestockSellerPO && touched.livestockSellerPO && (
                      <div className={styles.errorMessage} style={{ marginBottom: '10px' }}>
                        <IoWarning className={styles.errorIcon} size={15} />
                        <span>{errors.livestockSellerPO}</span>
                      </div>
                    )}
                    <select
                      className={`address-form-input ${
                        touched.livestockSellerPO && errors.livestockSellerPO
                          ? styles.inputError
                          : ''
                      }`}
                      value={selectedLivestockOrderId}
                      onChange={(event) => {
                        setSelectedLivestockOrderId(event.target.value);
                        setFieldValue('livestockSellerPO', event.target.value);
                        setFieldTouched('livestockSellerPO', true);
                      }}
                      onBlur={() => {
                        setLivestockOrderTouched(true);
                        setFieldTouched('livestockSellerPO', true);
                      }}
                      disabled={buyerLivestockOrdersLoading || isDetailMode}
                    >
                      <option value="">
                        {buyerLivestockOrdersLoading
                          ? 'Loading livestock orders...'
                          : 'Select seller PO id'}
                      </option>
                      {livestockOrders.map((order) => (
                        <option key={order.sellerPoId} value={order.sellerPoId}>
                          {`${order.sellerPoId} : ${order.title || 'Untitled'}`}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
              {/* Requirement Title */}
              <div className="create-gox-card mb-4">
                <FormInput
                  name="requirementTitle"
                  placeholder="Enter a title for your requirement"
                  value={values.requirementTitle}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={
                    touched.requirementTitle && errors.requirementTitle
                      ? errors.requirementTitle
                      : undefined
                  }
                  required
                  disabled={isDetailMode}
                />
              </div>

              {/* Explain in Details */}
              <div className="create-gox-card mb-4">
                <h5 className="create-gox-card-heading mb-4">
                  Explain in Details
                </h5>
                <div className="create-gox-card-content">
                  <div className={`${styles.fieldGroup} ${styles.noMargin}`}>
                    {errors.requirementDetails &&
                      touched.requirementDetails && (
                        <div className={styles.errorMessage}>
                          <IoWarning className={styles.errorIcon} size={15} />
                          <span>{errors.requirementDetails}</span>
                        </div>
                      )}
                    <textarea
                      id="detailRequirements"
                      name="detailRequirements"
                      className={`${styles.textareaControl} ${
                        errors.requirementDetails && touched.requirementDetails
                          ? styles.inputError
                          : ''
                      }`}
                      rows={6}
                      placeholder="Type here*"
                      value={values.requirementDetails}
                      onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                        setFieldValue('requirementDetails', e.target.value)
                      }
                      onBlur={() => {
                        setFieldValue(
                          'detailRequirements',
                          values.requirementDetails
                        );
                        setFieldTouched('requirementDetails', true);
                      }}
                      disabled={isDetailMode}
                    />
                  </div>

                  <DocumentUpload
                    files={documents}
                    onFileUpload={(e) =>
                      handleUploadDocx(e, values, setFieldValue)
                    }
                    onRemove={handleRemoveDocument}
                    maxFiles={6}
                    disabled={isLoading || isDetailMode}
                    styles={styles}
                  />
                </div>
              </div>

              {/* Specify Needs */}
              <section className={styles.sectionCard}>
                <h5 className={styles.sectionCardHeading}>Specify Needs</h5>
                <div className={styles.sectionCardBody}>
                  <div className={styles.specifyNeedsGrid}>
                    <div className={styles.specifyNeedsItem}>
                      {errors.expectedPickupDate &&
                        touched.expectedPickupDate && (
                          <div className={styles.errorMessage}>
                            <IoWarning className={styles.errorIcon} size={15} />
                            <span>{errors.expectedPickupDate}</span>
                          </div>
                        )}
                      <div
                        className={`${styles.specifyPillContainer} ${
                          errors.expectedPickupDate &&
                          touched.expectedPickupDate
                            ? styles.pillError
                            : ''
                        }`}
                      >
                        <div className={styles.expectedDatePickerInline}>
                          <ReactDatePicker
                            placeholderText="Expected Pickup Date*"
                            dateFormat="dd/MM/yyyy"
                            selected={
                              values.expectedPickupDate
                                ? new Date(values.expectedPickupDate as any)
                                : null
                            }
                            onChange={(date) => {
                              setFieldValue('expectedPickupDate', date);
                            }}
                            onBlur={() => {
                              setFieldTouched('expectedPickupDate', true);
                            }}
                            minDate={new Date()}
                            disabled={isDetailMode}
                          />
                        </div>
                        <div className={styles.datePickerSeparator}></div>
                        <div className={styles.datePickerIconWrapper}>
                          <span className={styles.datePickerPlaceholder}>
                            DDMMYY
                          </span>
                          <IoCalendarOutline
                            className={styles.datePickerIcon}
                            size={20}
                          />
                        </div>
                      </div>
                    </div>

                    <div className={styles.specifyNeedsItem}>
                      {errors.expectedDeliveryDate &&
                        touched.expectedDeliveryDate && (
                          <div className={styles.errorMessage}>
                            <IoWarning className={styles.errorIcon} size={15} />
                            <span>{errors.expectedDeliveryDate}</span>
                          </div>
                        )}
                      <div
                        className={`${styles.specifyPillContainer} ${
                          errors.expectedDeliveryDate &&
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
                              setFieldValue('expectedDeliveryDate', date);
                            }}
                            onBlur={() => {
                              setFieldTouched('expectedDeliveryDate', true);
                            }}
                            minDate={values.expectedPickupDate || new Date()}
                            disabled={isDetailMode}
                          />
                        </div>
                        <div className={styles.datePickerSeparator}></div>
                        <div className={styles.datePickerIconWrapper}>
                          <span className={styles.datePickerPlaceholder}>
                            DDMMYY
                          </span>
                          <IoCalendarOutline
                            className={styles.datePickerIcon}
                            size={20}
                          />
                        </div>
                      </div>
                    </div>

                    <div className={styles.specifyNeedsItem}>
                      {errors.expectedPrice && touched.expectedPrice && (
                        <div className={styles.errorMessage}>
                          <IoWarning className={styles.errorIcon} size={15} />
                          <span>{errors.expectedPrice}</span>
                        </div>
                      )}
                      <div
                        className={`${styles.specifyPillContainer} ${
                          errors.expectedPrice && touched.expectedPrice
                            ? styles.pillError
                            : ''
                        }`}
                      >
                        {String(expectedPrice ?? '').trim() !== '' && (
                          <span className={styles.currencyPrefix}>$</span>
                        )}
                        <input
                          type="number"
                          id="expectedPrice"
                          name="expectedPrice"
                          className={styles.specifyInputFull}
                          placeholder="Expected Price ($)*"
                          value={expectedPrice}
                          onChange={(event) =>
                            handleExpectedPriceChange(event, setFieldValue)
                          }
                          onBlur={() => {
                            setFieldValue('expectedPrice', expectedPrice);
                            setFieldTouched('expectedPrice', true);
                          }}
                          disabled={isDetailMode}
                        />
                      </div>
                    </div>

                    <div className={styles.specifyNeedsItem}>
                      {errors.transportType && touched.transportType && (
                        <div className={styles.errorMessage}>
                          <IoWarning className={styles.errorIcon} size={15} />
                          <span>{errors.transportType}</span>
                        </div>
                      )}
                      <div
                        className={`${styles.specifyPillContainer} ${
                          styles.integrityTrackerPill
                        } ${
                          errors.transportType && touched.transportType
                            ? styles.pillError
                            : ''
                        }`}
                      >
                        <div className={styles.integrityTrackerLabelGroup}>
                          <span className={styles.specifyLabelInline}>
                            Prefer Transport type
                          </span>
                          <HelpBadge text="Select the transport mode for this shipment to receive relevant quotes." />
                        </div>
                        <select
                          className={styles.specifySelectInline}
                          name="transportType"
                          value={isLivestockShipmentType ? 'Road' : values.transportType || ''}
                          onChange={(event) => {
                            if (isLivestockShipmentType) return;
                            setFieldValue('transportType', event.target.value);
                          }}
                          onBlur={() => {
                            setFieldTouched('transportType', true);
                          }}
                          disabled={isDetailMode || isLivestockShipmentType}
                        >
                          <option value="" disabled>
                            Select*
                          </option>
                          <option value="Road">Road Transport</option>
                          <option value="Air">Air Transport</option>
                          <option value="Sea">Sea Transport</option>
                          <option value="Rail">Rail Transport</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {isLivestockShipmentType && (
                <div className="create-gox-card my-4">
                  <h5 className="create-gox-card-heading">Livestock Transport Details</h5>
                  <div className="create-gox-card-content">
                    <div className="livestock-grid">
                      <div className="livestock-field">
                        <label className="livestock-label" htmlFor="livestockHeadcount">
                          Number of Animals (Headcount)*
                        </label>
                        <input
                          type="number"
                          id="livestockHeadcount"
                          name="livestockHeadcount"
                          className={`livestock-input ${
                            errors.livestockHeadcount && touched.livestockHeadcount
                              ? 'livestock-input-error'
                              : ''
                          }`}
                          placeholder="e.g. 50"
                          value={values.livestockHeadcount || ''}
                          onChange={(event) =>
                            setFieldValue('livestockHeadcount', event.target.value)
                          }
                          onBlur={() => setFieldTouched('livestockHeadcount', true)}
                          disabled={
                            isDetailMode || isLivestockFieldLocked('quantity')
                          }
                        />
                        <p className="livestock-error">
                          {errors.livestockHeadcount && touched.livestockHeadcount
                            ? String(errors.livestockHeadcount)
                            : ''}
                        </p>
                      </div>

                      <div className="livestock-field">
                        <label
                          className="livestock-label"
                          htmlFor="livestockAverageWeight"
                        >
                          Average Weight per Animal (kg)
                        </label>
                        <input
                          type="number"
                          id="livestockAverageWeight"
                          name="livestockAverageWeight"
                          className={`livestock-input ${
                            errors.livestockAverageWeight &&
                            touched.livestockAverageWeight
                              ? 'livestock-input-error'
                              : ''
                          }`}
                          placeholder="e.g. 450"
                          value={values.livestockAverageWeight || ''}
                          onChange={(event) =>
                            setFieldValue('livestockAverageWeight', event.target.value)
                          }
                          onBlur={() => setFieldTouched('livestockAverageWeight', true)}
                          disabled={
                            isDetailMode || isLivestockFieldLocked('weight')
                          }
                        />
                        <p className="livestock-error">
                          {errors.livestockAverageWeight &&
                          touched.livestockAverageWeight
                            ? String(errors.livestockAverageWeight)
                            : ''}
                        </p>
                      </div>

                      <div className="livestock-field">
                        <label className="livestock-label" htmlFor="livestockSpecies">
                          Species
                        </label>
                        <input
                          type="text"
                          id="livestockSpecies"
                          name="livestockSpecies"
                          className="livestock-input"
                          placeholder="e.g. Cattle"
                          value={values.livestockSpecies || ''}
                          onChange={(event) =>
                            setFieldValue('livestockSpecies', event.target.value)
                          }
                          onBlur={() => setFieldTouched('livestockSpecies', true)}
                          disabled={
                            isDetailMode || isLivestockFieldLocked('categoryName')
                          }
                        />
                        <p className="livestock-error"></p>
                      </div>

                      <div className="livestock-field">
                        <label className="livestock-label" htmlFor="livestockBreed">
                          Breed
                        </label>
                        <input
                          type="text"
                          id="livestockBreed"
                          name="livestockBreed"
                          className="livestock-input"
                          placeholder="e.g. Angus"
                          value={values.livestockBreed || ''}
                          onChange={(event) =>
                            setFieldValue('livestockBreed', event.target.value)
                          }
                          onBlur={() => setFieldTouched('livestockBreed', true)}
                          disabled={
                            isDetailMode || isLivestockFieldLocked('subcategoryName')
                          }
                        />
                        <p className="livestock-error"></p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {!isLivestockShipmentType && (
                <div className="create-gox-card my-4" ref={packageSectionRef}>
                 <div className="create-gox-card-content">
                  <PackageDimensionsForm
                    packages={packages}
                    packageTypes={packageTypes}
                    packageTypesLoading={packageTypesLoading}
                    onChange={isDetailMode ? () => {} : handlePackageChange}
                    onTypeChange={isDetailMode ? (_i: number, _id: string, _n: string) => undefined : handleTypeChange}
                    onAdd={isDetailMode ? () => {} : handleAddPackage}
                    onRemove={isDetailMode ? () => {} : handleRemovePackage}
                    packageErrors={packageErrors}
                    orderDropdown={
                      !isDetailMode ? (
                        ppdPoId ? (
                          <button
                            type="button"
                            ref={requiredPackagesButtonRef}
                            className={`required-packages-button${
                              highlightRequiredPackages
                                ? ' required-packages-button--highlight'
                                : ''
                            }`}
                            onClick={() => setIsRequiredPackagesModalOpen(true)}
                          >
                            <i className="bi bi-box-seam"></i>
                            Required Packages
                          </button>
                        ) : (
                          <OrderDropdown
                            orders={orders}
                            loading={ordersLoading}
                            hasMore={hasMoreOrders}
                            onSearch={handleOrderSearch}
                            onLoadMore={handleLoadMoreOrders}
                            onSelect={(order) =>
                              handleOrderSelect(
                                order,
                                setFieldValue,
                                setFieldTouched,
                                setFieldError
                              )
                            }
                            isOpen={isOrderDropdownOpen}
                            onToggle={toggleOrderDropdown}
                          />
                        )
                      ) : undefined
                    }
                  />
                </div>
                </div>
              )}

              {/* Preferred Vendor Location */}
              <div className="create-gox-card mb-4">
                <h5 className="create-gox-card-heading mb-4">
                  Preferred Vendor Location
                </h5>
                <div className="create-gox-card-content">
                  <LocationTagsInput
                    // label='Preferred Vendor Location'
                    locations={values.preferredVendorLocations || []}
                    onAdd={
                      (location: string) => {
                        if (!isDetailMode) {
                          handleAddLocation(
                            location,
                            setFieldValue,
                            setFieldTouched,
                            values.preferredVendorLocations
                          );
                        }
                      }
                    }
                    onRemove={
                      (index: number) => {
                        if (!isDetailMode) {
                          handleRemoveLocation(
                            index,
                            setFieldValue,
                            setFieldTouched,
                            values.preferredVendorLocations
                          );
                        }
                      }
                    }
                    placeholder="Type a city, state, or country"
                    disabled={isDetailMode}
                    error={
                      touched.preferredVendorLocations &&
                      errors.preferredVendorLocations
                        ? String(errors.preferredVendorLocations)
                        : undefined
                    }
                  />
                </div>
              </div>

              {/* Pickup Address */}
              <div className="create-gox-card mb-4">
                <h5 className="create-gox-card-heading mb-4">Pickup Address</h5>
                <div className="create-gox-card-content">
                  <AddressSelector
                    radioGroupName="pickup"
                    addresses={pickupAddresses}
                    selectedAddress={values.pickupAddressId}
                    loading={addressesLoading}
                    showMyAddressButton={!isDetailMode}
                    onMyAddressClick={() => {
                      if (!isDetailMode) setShowPickupAddressForm(true);
                    }}
                    onSelect={(addressId: string) => {
                      if (!isDetailMode)
                        setFieldValue('pickupAddressId', addressId);
                    }}
                    onAddNew={() => {
                      if (!isDetailMode) setShowPickupAddressForm(true);
                    }}
                    error={
                      touched.pickupAddressId && errors.pickupAddressId
                        ? errors.pickupAddressId
                        : undefined
                    }
                  />
                  {showPickupAddressForm && (
                    <div className="address-form-inline">
                      <div className="address-form-row">
                        <div className="address-form-field">
                          <label
                            className="address-form-label"
                            htmlFor="pickupAddressLabelName"
                          >
                            Label Name <span className="required">*</span>
                          </label>
                          <input
                            id="pickupAddressLabelName"
                            type="text"
                            className="address-form-input"
                            value={newPickupAddress.addressLableName || ''}
                            onChange={(e) =>
                              handleNewPickupAddressFieldChange(
                                'addressLableName',
                                e.target.value
                              )
                            }
                            placeholder="e.g. Home, Office"
                          />
                          {pickupAddressErrors.addressLableName && (
                            <p className="address-form-error">
                              {pickupAddressErrors.addressLableName}
                            </p>
                          )}
                        </div>
                        <div className="address-form-field">
                          <label
                            className="address-form-label"
                            htmlFor="pickupAddressLine1"
                          >
                            Address Line 1 <span className="required">*</span>
                          </label>
                          <input
                            ref={pickupAddressLine1Ref}
                            id="pickupAddressLine1"
                            type="text"
                            className="address-form-input"
                            value={newPickupAddress.addressLine1}
                            onChange={(e) =>
                              handleNewPickupAddressFieldChange(
                                'addressLine1',
                                e.target.value
                              )
                            }
                            placeholder="Start typing address..."
                          />
                          {pickupAddressErrors.addressLine1 && (
                            <p className="address-form-error">
                              {pickupAddressErrors.addressLine1}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="address-form-row">
                        <div className="address-form-field">
                          <label
                            className="address-form-label"
                            htmlFor="pickupAddressLine2"
                          >
                            Address Line 2
                          </label>
                          <input
                            id="pickupAddressLine2"
                            type="text"
                            className="address-form-input"
                            value={newPickupAddress.addressLine2}
                            onChange={(e) =>
                              handleNewPickupAddressFieldChange(
                                'addressLine2',
                                e.target.value
                              )
                            }
                          />
                        </div>
                        <div className="address-form-field">
                          <label
                            className="address-form-label"
                            htmlFor="pickupCity"
                          >
                            City <span className="required">*</span>
                          </label>
                          <input
                            id="pickupCity"
                            type="text"
                            className="address-form-input"
                            value={newPickupAddress.city}
                            onChange={(e) =>
                              handleNewPickupAddressFieldChange(
                                'city',
                                e.target.value
                              )
                            }
                          />
                          {pickupAddressErrors.city && (
                            <p className="address-form-error">
                              {pickupAddressErrors.city}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="address-form-row">
                        <div className="address-form-field">
                          <label
                            className="address-form-label"
                            htmlFor="pickupState"
                          >
                            State / Province <span className="required">*</span>
                          </label>
                          <input
                            id="pickupState"
                            type="text"
                            className="address-form-input"
                            value={newPickupAddress.state}
                            onChange={(e) =>
                              handleNewPickupAddressFieldChange(
                                'state',
                                e.target.value
                              )
                            }
                          />
                          {pickupAddressErrors.state && (
                            <p className="address-form-error">
                              {pickupAddressErrors.state}
                            </p>
                          )}
                        </div>
                        <div className="address-form-field">
                          <label
                            className="address-form-label"
                            htmlFor="pickupCountry"
                          >
                            Country <span className="required">*</span>
                          </label>
                          <input
                            id="pickupCountry"
                            type="text"
                            className="address-form-input"
                            value={newPickupAddress.country}
                            onChange={(e) =>
                              handleNewPickupAddressFieldChange(
                                'country',
                                e.target.value
                              )
                            }
                          />
                          {pickupAddressErrors.country && (
                            <p className="address-form-error">
                              {pickupAddressErrors.country}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="address-form-row">
                        <div className="address-form-field">
                          <label
                            className="address-form-label"
                            htmlFor="pickupZip"
                          >
                            Zip / Postal Code{' '}
                            <span className="required">*</span>
                          </label>
                          <input
                            id="pickupZip"
                            type="text"
                            className="address-form-input"
                            value={newPickupAddress.zipCode}
                            onChange={(e) =>
                              handleNewPickupAddressFieldChange(
                                'zipCode',
                                e.target.value
                              )
                            }
                          />
                          {pickupAddressErrors.zipCode && (
                            <p className="address-form-error">
                              {pickupAddressErrors.zipCode}
                            </p>
                          )}
                        </div>
                        <div className="address-form-field">
                          <label
                            className="address-form-label"
                            htmlFor="pickupContactName"
                          >
                            Contact Person <span className="required">*</span>
                          </label>
                          <input
                            id="pickupContactName"
                            type="text"
                            className="address-form-input"
                            value={newPickupAddress.contactName || ''}
                            onChange={(e) =>
                              handleNewPickupAddressFieldChange(
                                'contactName',
                                e.target.value
                              )
                            }
                            placeholder="Contact person name"
                          />
                          {pickupAddressErrors.contactName && (
                            <p className="address-form-error">
                              {pickupAddressErrors.contactName}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="address-form-row">
                        <div className="address-form-field">
                          <label
                            className="address-form-label"
                            htmlFor="pickupContactPhone"
                          >
                            Contact Number <span className="required">*</span>
                          </label>
                          <input
                            id="pickupContactPhone"
                            type="tel"
                            className="address-form-input"
                            value={newPickupAddress.contactPhone || ''}
                            onChange={(e) =>
                              handleNewPickupAddressFieldChange(
                                'contactPhone',
                                e.target.value
                              )
                            }
                            placeholder="Contact number"
                          />
                          {pickupAddressErrors.contactPhone && (
                            <p className="address-form-error">
                              {pickupAddressErrors.contactPhone}
                            </p>
                          )}
                        </div>
                        <div className="address-form-field">
                          <label
                            className="address-form-label"
                            htmlFor="pickupEmail"
                          >
                            Email <span className="required">*</span>
                          </label>
                          <input
                            id="pickupEmail"
                            type="email"
                            className="address-form-input"
                            value={newPickupAddress.email || ''}
                            onChange={(e) =>
                              handleNewPickupAddressFieldChange(
                                'email',
                                e.target.value
                              )
                            }
                            placeholder="Email address"
                          />
                          {pickupAddressErrors.email && (
                            <p className="address-form-error">
                              {pickupAddressErrors.email}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="address-form-actions">
                        <label className="address-default-checkbox-label">
                          <input
                            type="checkbox"
                            className="address-default-checkbox"
                            checked={newPickupAddress.isDefault || false}
                            onChange={(e) =>
                              setNewPickupAddress((prev) => ({
                                ...prev,
                                isDefault: e.target.checked,
                              }))
                            }
                          />
                          Set as default
                        </label>
                        <div className="address-form-action-buttons">
                          <button
                            type="button"
                            className="address-form-cancel"
                            onClick={handleCancelPickupAddress}
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            className="address-form-save"
                            onClick={() => handleSavePickupAddress(setFieldValue)}
                            disabled={savingAddress}
                          >
                            {savingAddress ? 'Saving...' : 'Save Address'}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Delivery Address */}
              <div className="create-gox-card mb-4">
                <h5 className="create-gox-card-heading mb-4">
                  Delivery Address
                </h5>
                <div className="create-gox-card-content">
                  <AddressSelector
                    radioGroupName="delivery"
                    addresses={deliveryAddresses}
                    selectedAddress={values.deliveryAddressId}
                    loading={addressesLoading}
                    showMyAddressButton={false}
                    onMyAddressClick={() => {
                      if (!isDetailMode) setShowDeliveryAddressForm(true);
                    }}
                    onSelect={(addressId: string) => {
                      if (!isDetailMode)
                        setFieldValue('deliveryAddressId', addressId);
                    }}
                    onAddNew={() => {
                      if (!isDetailMode) setShowDeliveryAddressForm(true);
                    }}
                    onRemoveAddress={(addressId: string) => {
                      if (!isDetailMode)
                        handleRemoveAddress(addressId, 'delivery');
                    }}
                    error={
                      touched.deliveryAddressId && errors.deliveryAddressId
                        ? errors.deliveryAddressId
                        : undefined
                    }
                  />
                  {showDeliveryAddressForm && (
                    <div className="address-form-inline">
                      <div className="address-form-row">
                        <div className="address-form-field">
                          <label
                            className="address-form-label"
                            htmlFor="deliveryAddressLabelName"
                          >
                            Label Name <span className="required">*</span>
                          </label>
                          <input
                            id="deliveryAddressLabelName"
                            type="text"
                            className="address-form-input"
                            value={newDeliveryAddress.addressLableName || ''}
                            onChange={(e) =>
                              handleNewDeliveryAddressFieldChange(
                                'addressLableName',
                                e.target.value
                              )
                            }
                            placeholder="e.g. Home, Office"
                          />
                          {deliveryAddressErrors.addressLableName && (
                            <p className="address-form-error">
                              {deliveryAddressErrors.addressLableName}
                            </p>
                          )}
                        </div>
                        <div className="address-form-field">
                          <label
                            className="address-form-label"
                            htmlFor="deliveryAddressLine1"
                          >
                            Address Line 1 <span className="required">*</span>
                          </label>
                          <input
                            ref={deliveryAddressLine1Ref}
                            id="deliveryAddressLine1"
                            type="text"
                            className="address-form-input"
                            value={newDeliveryAddress.addressLine1}
                            onChange={(e) =>
                              handleNewDeliveryAddressFieldChange(
                                'addressLine1',
                                e.target.value
                              )
                            }
                            placeholder="Start typing address..."
                          />
                          {deliveryAddressErrors.addressLine1 && (
                            <p className="address-form-error">
                              {deliveryAddressErrors.addressLine1}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="address-form-row">
                        <div className="address-form-field">
                          <label
                            className="address-form-label"
                            htmlFor="deliveryAddressLine2"
                          >
                            Address Line 2
                          </label>
                          <input
                            id="deliveryAddressLine2"
                            type="text"
                            className="address-form-input"
                            value={newDeliveryAddress.addressLine2}
                            onChange={(e) =>
                              handleNewDeliveryAddressFieldChange(
                                'addressLine2',
                                e.target.value
                              )
                            }
                          />
                        </div>
                        <div className="address-form-field">
                          <label
                            className="address-form-label"
                            htmlFor="deliveryCity"
                          >
                            City <span className="required">*</span>
                          </label>
                          <input
                            id="deliveryCity"
                            type="text"
                            className="address-form-input"
                            value={newDeliveryAddress.city}
                            onChange={(e) =>
                              handleNewDeliveryAddressFieldChange(
                                'city',
                                e.target.value
                              )
                            }
                          />
                          {deliveryAddressErrors.city && (
                            <p className="address-form-error">
                              {deliveryAddressErrors.city}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="address-form-row">
                        <div className="address-form-field">
                          <label
                            className="address-form-label"
                            htmlFor="deliveryState"
                          >
                            State / Province <span className="required">*</span>
                          </label>
                          <input
                            id="deliveryState"
                            type="text"
                            className="address-form-input"
                            value={newDeliveryAddress.state}
                            onChange={(e) =>
                              handleNewDeliveryAddressFieldChange(
                                'state',
                                e.target.value
                              )
                            }
                          />
                          {deliveryAddressErrors.state && (
                            <p className="address-form-error">
                              {deliveryAddressErrors.state}
                            </p>
                          )}
                        </div>
                        <div className="address-form-field">
                          <label
                            className="address-form-label"
                            htmlFor="deliveryCountry"
                          >
                            Country <span className="required">*</span>
                          </label>
                          <input
                            id="deliveryCountry"
                            type="text"
                            className="address-form-input"
                            value={newDeliveryAddress.country}
                            onChange={(e) =>
                              handleNewDeliveryAddressFieldChange(
                                'country',
                                e.target.value
                              )
                            }
                          />
                          {deliveryAddressErrors.country && (
                            <p className="address-form-error">
                              {deliveryAddressErrors.country}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="address-form-row">
                        <div className="address-form-field">
                          <label
                            className="address-form-label"
                            htmlFor="deliveryZip"
                          >
                            Zip / Postal Code{' '}
                            <span className="required">*</span>
                          </label>
                          <input
                            id="deliveryZip"
                            type="text"
                            className="address-form-input"
                            value={newDeliveryAddress.zipCode}
                            onChange={(e) =>
                              handleNewDeliveryAddressFieldChange(
                                'zipCode',
                                e.target.value
                              )
                            }
                          />
                          {deliveryAddressErrors.zipCode && (
                            <p className="address-form-error">
                              {deliveryAddressErrors.zipCode}
                            </p>
                          )}
                        </div>
                        <div className="address-form-field">
                          <label
                            className="address-form-label"
                            htmlFor="deliveryContactName"
                          >
                            Contact Person <span className="required">*</span>
                          </label>
                          <input
                            id="deliveryContactName"
                            type="text"
                            className="address-form-input"
                            value={newDeliveryAddress.contactName || ''}
                            onChange={(e) =>
                              handleNewDeliveryAddressFieldChange(
                                'contactName',
                                e.target.value
                              )
                            }
                            placeholder="Contact person name"
                          />
                          {deliveryAddressErrors.contactName && (
                            <p className="address-form-error">
                              {deliveryAddressErrors.contactName}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="address-form-row">
                        <div className="address-form-field">
                          <label
                            className="address-form-label"
                            htmlFor="deliveryContactPhone"
                          >
                            Contact Number <span className="required">*</span>
                          </label>
                          <input
                            id="deliveryContactPhone"
                            type="tel"
                            className="address-form-input"
                            value={newDeliveryAddress.contactPhone || ''}
                            onChange={(e) =>
                              handleNewDeliveryAddressFieldChange(
                                'contactPhone',
                                e.target.value
                              )
                            }
                            placeholder="Contact number"
                          />
                          {deliveryAddressErrors.contactPhone && (
                            <p className="address-form-error">
                              {deliveryAddressErrors.contactPhone}
                            </p>
                          )}
                        </div>
                        <div className="address-form-field">
                          <label
                            className="address-form-label"
                            htmlFor="deliveryEmail"
                          >
                            Email <span className="required">*</span>
                          </label>
                          <input
                            id="deliveryEmail"
                            type="email"
                            className="address-form-input"
                            value={newDeliveryAddress.email || ''}
                            onChange={(e) =>
                              handleNewDeliveryAddressFieldChange(
                                'email',
                                e.target.value
                              )
                            }
                            placeholder="Email address"
                          />
                          {deliveryAddressErrors.email && (
                            <p className="address-form-error">
                              {deliveryAddressErrors.email}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="address-form-actions">
                        <label className="address-default-checkbox-label">
                          <input
                            type="checkbox"
                            className="address-default-checkbox"
                            checked={newDeliveryAddress.isDefault || false}
                            onChange={(e) =>
                              setNewDeliveryAddress((prev) => ({
                                ...prev,
                                isDefault: e.target.checked,
                              }))
                            }
                          />
                          Set as default
                        </label>
                        <div className="address-form-action-buttons">
                          <button
                            type="button"
                            className="address-form-cancel"
                            onClick={handleCancelDeliveryAddress}
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            className="address-form-save"
                            onClick={() =>
                              handleSaveDeliveryAddress(setFieldValue)
                            }
                            disabled={savingAddress}
                          >
                            {savingAddress ? 'Saving...' : 'Save Address'}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              {/* Form Actions */}
              <div className="create-gox-form-actions">
                <div className="create-gox-form-actions-inner">
                  <div className="create-gox-rfq-expiry-wrapper">
                    <DatePickerField
                      selected={values.rfqExpiryDate}
                      onChange={(date: Date | null) => {
                        if (!isDetailMode) setFieldValue('rfqExpiryDate', date);
                      }}
                      placeholder="RFQ Expiry Date"
                      minDate={getMinRfqExpiryDate()}
                      error={
                        touched.rfqExpiryDate && errors.rfqExpiryDate
                          ? String(errors.rfqExpiryDate)
                          : undefined
                      }
                      required
                      disabled={isDetailMode}
                    />
                  </div>
                  <div className="create-gox-form-buttons">
                    <button
                      type="button"
                      className="create-gox-cancel-button"
                      onClick={() => router.back()}
                    >
                      Cancel
                    </button>
                    {!isDetailMode && (
                      <button
                        type="submit"
                        className="create-gox-submit-button"
                        disabled={creatingRfq || connectingOrderToRfq}
                        onClick={() => { if (!isLivestockShipmentType) validatePackages(); }}
                      >
                        {creatingRfq || connectingOrderToRfq
                          ? 'Submitting...'
                          : 'Submit'}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <ShipmentTypeSelectModal
                isOpen={isShipmentTypeModalOpen}
                onClose={() => setIsShipmentTypeModalOpen(false)}
                onSelect={handleShipmentTypeSelect}
              />
            </Form>
          )}
        </Formik>
      </div>
      {open && (
        <SucessModal
          title="RFQ has been raised successfully!"
          variant="card"
          showButton={false}
          successHandler={() => {
            setOpen(false);
            clearReturnUrl();
            router.push(getReturnUrl());
          }}
        />
      )}
      {boxCountError && (
        <div
          className="box-count-modal-overlay"
          role="dialog"
          aria-modal="true"
        >
          <div className="box-count-modal package-mismatch-modal">
            <button
              type="button"
              className="box-count-modal-close"
              aria-label="Close"
              onClick={() => setBoxCountError(null)}
            >
              <i className="bi bi-x"></i>
            </button>
            <div className="box-count-modal-icon box-count-modal-icon--warning">
              <i className="bi bi-exclamation-triangle"></i>
            </div>
            <h4 className="box-count-modal-title">
              Package Information Mismatch
            </h4>
            <p className="package-mismatch-subtitle">
              The entered package information does not match the available
              packages for this order. Please review the details and update them
              to continue.
            </p>

            <div className="package-mismatch-body">
              <div className="package-mismatch-section">
                <h5 className="package-mismatch-section-title">
                  Entered Package Details
                </h5>
                <div className="package-mismatch-list">
                  {mismatchEnteredPackages.map((pkg, index) => {
                    const size = formatMismatchSize(
                      [pkg.length || pkg.diameter, pkg.width, pkg.height],
                      pkg.dimensionUnit
                    );
                    const weight = formatMismatchWeight(
                      pkg.weight,
                      pkg.weightUnit
                    );
                    const isMatched = isEnteredPackageMatched(pkg);
                    return (
                      <div
                        key={pkg.id ?? index}
                        className="package-mismatch-card package-mismatch-card--entered"
                      >
                        <span className="package-mismatch-card-icon">
                          <i className="bi bi-box-seam"></i>
                        </span>
                        <div className="package-mismatch-card-body">
                          <div className="package-mismatch-card-head">
                            <span className="package-mismatch-card-title">
                              {pkg.packageTypeName ||
                                `Package Type ${index + 1}`}
                            </span>
                            {!isMatched && (
                              <span className="package-mismatch-badge">
                                Does not match
                              </span>
                            )}
                          </div>
                          {(size || weight) && (
                            <p className="package-mismatch-card-meta">
                              {size && <span>Size: {size}</span>}
                              {size && weight && (
                                <span className="package-mismatch-meta-divider">
                                  |
                                </span>
                              )}
                              {weight && <span>Weight: {weight}</span>}
                            </p>
                          )}
                          <p className="package-mismatch-card-meta">
                            Quantity: {pkg.numberOfBoxes || 0}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {hasSingleMismatchPackage && (
                <div className="package-mismatch-tip">
                  <span className="package-mismatch-tip-icon">
                    <i className="bi bi-lightbulb-fill"></i>
                  </span>
                  <span>
                    Tip: Check the available package dimensions or weight and
                    update the details.
                  </span>
                </div>
              )}

              <div className="package-mismatch-section">
                <h5 className="package-mismatch-section-title">
                  Available Matching Packages
                </h5>
                {mismatchPackagesLoading ? (
                  <p className="package-mismatch-empty">
                    Loading available packages...
                  </p>
                ) : mismatchAvailablePackages.length > 0 ? (
                  <div className="package-mismatch-list">
                    {mismatchAvailablePackages.map((availablePkg, index) => {
                      const isBarrel = availablePkg.packageType === 'Barrel';
                      const size = formatMismatchSize(
                        isBarrel
                          ? [availablePkg.length, availablePkg.height]
                          : [
                              availablePkg.length,
                              availablePkg.width,
                              availablePkg.height,
                            ],
                        availablePkg.dimensionUnit
                      );
                      const weight = formatMismatchWeight(
                        availablePkg.weight,
                        availablePkg.weightUnit
                      );
                      return (
                        <div
                          key={availablePkg.id}
                          className="package-mismatch-card package-mismatch-card--available"
                        >
                          <span className="package-mismatch-card-icon">
                            <i className="bi bi-box-seam"></i>
                          </span>
                          <div className="package-mismatch-card-body">
                            <div className="package-mismatch-card-head">
                              <span className="package-mismatch-card-title">
                                {availablePkg.packageType ||
                                  availablePkg.packageName ||
                                  `Package Type ${index + 1}`}
                              </span>
                              <span className="package-mismatch-available">
                                <span className="package-mismatch-available-label">
                                  Available
                                </span>
                                <span className="package-mismatch-available-count">
                                  {availablePkg.boxCount}
                                </span>
                              </span>
                            </div>
                            {(size || weight) && (
                              <p className="package-mismatch-card-meta">
                                {size && <span>Size: {size}</span>}
                                {size && weight && (
                                  <span className="package-mismatch-meta-divider">
                                    |
                                  </span>
                                )}
                                {weight && <span>Weight: {weight}</span>}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="package-mismatch-empty">
                    No unassigned packages are available for this order.
                  </p>
                )}
              </div>

              <div className="package-mismatch-section">
                <h5 className="package-mismatch-section-title">Summary</h5>
                <div className="package-mismatch-summary">
                  <div className="package-mismatch-summary-row">
                    <span className="package-mismatch-summary-label">
                      <i className="bi bi-box-seam"></i>
                      Matching packages available
                    </span>
                    <strong>{matchingAvailableCount}</strong>
                  </div>
                  <div className="package-mismatch-summary-row">
                    <span className="package-mismatch-summary-label">
                      <i className="bi bi-briefcase"></i>
                      Total unassigned packages in order
                    </span>
                    <strong>{totalUnassignedCount}</strong>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              className="box-count-modal-action package-mismatch-action"
              onClick={handleReviewPackageDetails}
            >
              Review Package Details
            </button>
          </div>
        </div>
      )}

      {/* Required Packages Modal */}
      <RequiredPackagesModal
        open={isRequiredPackagesModalOpen}
        onClose={() => setIsRequiredPackagesModalOpen(false)}
        poId={ppdPoId}
        currentPackages={packages}
        onSelectPackages={handleRequiredPackageSelect}
      />
    </div>
  );
};

export default CreateGoxPage;
