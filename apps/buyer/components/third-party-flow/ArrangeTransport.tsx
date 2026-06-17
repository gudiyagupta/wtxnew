'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import { PageHeader, TradeDocumentsSection, TradeDocument, UploadTradeDocumentPayload } from '@wtx/shared/ui';
import { useApolloClient, useQuery, useLazyQuery, useMutation } from '@apollo/client';
import { Storage } from 'aws-amplify';
import toast from 'react-hot-toast';
import DatePickerField from './DatePickerField';
import TimePickerField from './TimePickerField';
import PackageQuantityControl from './PackageQuantityControl';
import ShippingProviderTable, { ShippingService } from './ShippingProviderTable';
import useShipment from '../../app/app/rfq/shipment-option/useShipment';
import CenteredLoader from '../loader/CenteredLoader';
import {
  THIRD_PARTY_ORDER_DETAIL,
  CHECK_PICKUP_AVAILABILITY,
  GET_RATES,
  CREATE_PICKUP_DATE,
  UPDATE_ORDER_ADDRESS,
  ATTACH_FEDEX_PRE_DOCUMENT,
} from '../../graphql/queries/new-rfq/third-party';
import { SAVE_SHIPMENT_API } from '../../graphql/mutation/shipment';
import { GER_ADDRESS, GET_TRADE_DOCUMENTS_LIST } from '../../graphql/queries/new-rfq/new-rfq';
import Cookies from 'js-cookie';
import styles from './ArrangeTransport.module.css';
import AttachmentViewer from 'apps/buyer/components/message/attachment-viewer';

// Constants
const DEFAULT_SERVICE_TYPE = 'FEDEX_GROUND';
const ADDRESS_LABEL_MAX_LENGTH = 40;
const ADDRESS_TRUNCATE_LENGTH = 37;

interface Package {
  id: string;
  length: number;
  width: number;
  height: number;
  weight: number;
  quantity: number;
  unit?: string;
  measurementUnit?: string;
  dimensionUnit?: string;
  weightUnit?: string;
  packageIndex?: number; // Index in order's packageDimensions array
  remainingBoxCount?: number; // Max available boxes
  allocatedBoxCount?: number;
  boxCount?: number;
}

interface AddressOption {
  id: number;
  name: string;
  label: string;
  address?: string;
}

interface OrderData {
  id?: string;
  childPoId?: string;
  ppdPo?: {
    poId?: string;
  };
  item?: {
    quantity?: number;
  };
  buyer?: {
    fullName?: string;
    email?: string;
    phone?: string;
  };
  seller?: {
    businessName?: string;
    email?: string;
    phone?: string;
  };
  pickupAddress?: {
    addressLine1?: string;
    addressLine2?: string;
    city?: string;
    state?: string;
    country?: string;
    postalCode?: string;
    pincode?: string;
    phone?: string;
  };
  deliveryAddress?: Array<{
    addressLine1?: string;
    addressLine2?: string;
    city?: string;
    state?: string;
    country?: string;
    postalCode?: string;
    pincode?: string;
    phone?: string;
  }>;
  packageDimensions?: Array<{
    length: number;
    width: number;
    height: number;
    weight: number;
    unit?: string;
    dimensionUnit?: string;
    measurementUnit?: string;
    remainingBoxCount: number;
    allocatedBoxCount?: number;
    boxCount?: number;
  }>;
  serviceType?: string;
  pickupDate?: string;
}

interface PickupSuggestion {
  readyTime?: string;
  closeTime?: string;
  pickupDate?: string;
  cutOffTime?: string;
  isRequestedDate?: boolean;
}

interface FedExRateDetail {
  rateType?: string;
  totalNetFedExCharge?: number;
}

interface FedExRateData {
  ratedShipmentDetails?: FedExRateDetail[];
}

interface RateAddressInput {
  postalCode?: string | null;
  county?: string | null;
}

interface RequestedPackageLineItemInput {
  weight: {
    units: string;
    value: string;
  };
  length: number;
  width: number;
  height: number;
}

interface PickupAvailabilityAddressInput {
  streetLines: string[];
  city?: string | null;
  stateOrProvinceCode?: string | null;
  postalCode?: string | null;
  countryCode?: string | null;
  residential: boolean;
}

interface PickupAvailabilityShipmentAttributesInput {
  serviceType: string;
  weight: {
    units: string;
    value: number;
  };
}

// Helper functions
const formatAddressLabel = (address: {
  addressLine1?: string;
  city?: string;
  state?: string;
  country?: string;
}): string => {
  return [address.addressLine1, address.city, address.state, address.country]
    .filter(Boolean)
    .join(', ');
};

const getPrimaryDeliveryAddress = (deliveryAddress?: Array<any>): any | null => {
  if (!Array.isArray(deliveryAddress) || deliveryAddress.length === 0) return null;
  return deliveryAddress[0];
};

const isValidDate = (date: Date | null | undefined): date is Date => {
  if (!date) {
    return false;
  }

  return !Number.isNaN(date.getTime());
};

const formatDateForAPI = (date: Date): string => {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = String(date.getFullYear()).slice(-2);
  return `${day}${month}${year}`;
};

const formatTimeForAPI = (date: Date): string => {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
};

const formatDateForAvailabilityMatch = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const convertTimeToMinutes = (timeValue?: string): number | null => {
  if (!timeValue) return null;

  const [hours, minutes] = timeValue
    .split(':')
    .map((value) => Number.parseInt(value, 10));

  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) {
    return null;
  }

  return hours * 60 + minutes;
};

const formatDateForPopup = (dateValue?: string): string => {
  if (!dateValue) return '';

  const parsedDate = new Date(dateValue);
  if (Number.isNaN(parsedDate.getTime())) {
    return dateValue;
  }

  return parsedDate.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const parseCostAmount = (cost?: string): number => {
  const parsedAmount = Number(String(cost ?? '').replace(/[^0-9.]/g, ''));
  return Number.isFinite(parsedAmount) ? parsedAmount : 0;
};

const normalizeWeightUnit = (unit?: string | null): string => {
  return (unit || 'KG').toUpperCase();
};

const getCountryRelationship = (
  pickupCountry?: string | null,
  deliveryCountry?: string | null
): 'DOMESTIC' | 'INTERNATIONAL' => {
  return pickupCountry && deliveryCountry && pickupCountry !== deliveryCountry
    ? 'INTERNATIONAL'
    : 'DOMESTIC';
};

const getPostalCodeValue = (address?: {
  zipCode?: string;
  postalCode?: string;
  pincode?: string;
} | null): string | null => {
  return address?.zipCode || address?.postalCode || address?.pincode || null;
};

const getStreetLines = (address?: {
  addressLine1?: string;
  addressLine2?: string;
} | null): string[] => {
  return [address?.addressLine1, address?.addressLine2].filter(
    (line): line is string => Boolean(line?.trim())
  );
};

const extractServiceTypeArray = (serviceType?: string): string[] => {
  if (!serviceType) return ['FEDEX'];
  
  const serviceTypeUpper = serviceType.toUpperCase();
  if (serviceTypeUpper.includes('FEDEX')) return ['FEDEX'];
  if (serviceTypeUpper.includes('UPS')) return ['UPS'];
  if (serviceTypeUpper.includes('DHL')) return ['DHL'];
  return [serviceType];
};

const buildFedExExpectedDelivery = (rate: any): string => {
  const commit = rate?.commit;
  let transitDescription = '';
  let commitDate: Date | null = null;

  if (commit && typeof commit === 'object') {
    const rawDate = commit?.dateDetail?.dayFormat?.toString();
    if (rawDate) {
      const parsedDate = new Date(rawDate);
      if (!Number.isNaN(parsedDate.getTime())) {
        commitDate = parsedDate;
      }
    }

    transitDescription = commit?.transitDays?.description?.toString() || '';
  }

  let minDays: number | null = null;
  let maxDays: number | null = null;

  if (transitDescription) {
    const rangeMatch = transitDescription.match(/(\d+)\s*-\s*(\d+)/);
    if (rangeMatch) {
      minDays = Number.parseInt(rangeMatch[1], 10);
      maxDays = Number.parseInt(rangeMatch[2], 10);
    } else {
      const singleMatch = transitDescription.match(/(\d+)/);
      if (singleMatch) {
        minDays = Number.parseInt(singleMatch[1], 10);
        maxDays = minDays;
      }
    }
  }

  if ((minDays === null || maxDays === null) && commitDate) {
    const today = new Date();
    const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const end = new Date(
      commitDate.getFullYear(),
      commitDate.getMonth(),
      commitDate.getDate()
    );
    const diffDays = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays >= 0) {
      minDays = diffDays;
      maxDays = diffDays;
    }
  }

  if (minDays === null || maxDays === null) {
    return 'N/A';
  }

  return `${minDays}-${maxDays} days Cost-effective shipping`;
};

const mapFedExRate = (rate: any, index: number): ShippingService => {
  let totalCharge = 0;
  if (rate.ratedShipmentDetails?.length > 0) {
    const accountRate = rate.ratedShipmentDetails.find(
      (detail: any) => detail.rateType === 'ACCOUNT'
    );
    totalCharge = accountRate?.totalNetFedExCharge ?? rate.ratedShipmentDetails[0]?.totalNetFedExCharge ?? 0;
  }

  let serviceName = rate.serviceName || rate.serviceType || 'FedEx Service';
  if (rate.serviceDescription?.names?.length > 0) {
    const mediumName = rate.serviceDescription.names.find((n: any) => n.type === 'medium');
    serviceName = mediumName?.value ?? rate.serviceDescription.names[0]?.value ?? serviceName;
  }

  return {
    type: serviceName,
    expectedDelivery: buildFedExExpectedDelivery(rate),
    cost: `$${totalCharge.toFixed(2)}`,
    id: `fedex-${rate.serviceType || rate.serviceDescription?.code || index}`,
    serviceType: rate.serviceType || DEFAULT_SERVICE_TYPE,
    fedexServiceSeparationKey: rate.fedexServiceSeparationKey,
  };
};

const mapUpsRate = (rate: any, index: number): ShippingService => {
  const totalPrice = (rate.price || 0) + (rate.fuelSurcharge || 0);
  return {
    type: rate.serviceType || 'UPS Service',
    expectedDelivery: rate.date || 'Delivery date unavailable',
    cost: `$${totalPrice.toFixed(2)}`,
    id: `ups-${rate.serviceType || index}`,
    serviceType: rate.serviceType || 'UPS',
  };
};

const mapDhlRate = (rate: any, index: number): ShippingService => {
  const totalPrice = (rate.price || 0) + (rate.fuelSurcharge || 0);
  return {
    type: rate.serviceType || 'DHL Service',
    expectedDelivery: rate.date || 'Delivery date unavailable',
    cost: `$${totalPrice.toFixed(2)}`,
    id: `dhl-${rate.serviceType || index}`,
    serviceType: rate.serviceType || 'DHL',
  };
};

function normalizeDocType(apiType: string): string {
  const lower = (apiType ?? '').toLowerCase();
  if (lower === 'other') return 'other_customs';
  return lower;
}
function formatTradeDocDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-US', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: 'numeric', minute: '2-digit', hour12: true,
    });
  } catch { return iso; }
}
function formatUploadedByRole(role: string): string {
  const map: Record<string, string> = { buyer: 'Buyer', seller: 'Seller', ppd: 'PPD', transx: 'GoX' };
  return map[(role ?? '').toLowerCase()] ?? role ?? '';
}

const ArrangeTransport: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const apolloClient = useApolloClient();
  const { fedExLogo, DHLlogo, UPSLogo } = useShipment();
  const poId = searchParams.get('ppdPoId') || '';

  // Schedule state
  const [pickupDate, setPickupDate] = useState<Date | null>(null);
  const [fromTime, setFromTime] = useState<Date | null>(null);
  const [toTime, setToTime] = useState<Date | null>(null);
  const [note, setNote] = useState('');

  // Address state
  const [pickupAddress, setPickupAddress] = useState<string>('');
  const [deliveryAddress, setDeliveryAddress] = useState<string>('');
  
  // Address dropdown state
  const [addresses, setAddresses] = useState<Array<{
    id: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    country: string;
    zipCode: string;
    phone?: string;
  }>>([]);
  const [selectedPickupAddressId, setSelectedPickupAddressId] = useState<string | null>(null);
  const [selectedDeliveryAddressId, setSelectedDeliveryAddressId] = useState<string | null>(null);
  const [showPickupDropdown, setShowPickupDropdown] = useState(false);
  const [showDeliveryDropdown, setShowDeliveryDropdown] = useState(false);
  
  // Get userId from cookies
  const userId = useMemo(() => Cookies.get('userId') || '', []);

  // Package state
  const [packages, setPackages] = useState<Package[]>([]);
  const [orderData, setOrderData] = useState<OrderData | null>(null);

  // Provider selection state
  const [selectedService, setSelectedService] = useState<ShippingService | null>(null);
  const [loadingServiceId, setLoadingServiceId] = useState<string | null>(null);

  // Rates state
  const [fedExServices, setFedExServices] = useState<ShippingService[]>([]);
  const [upsServices, setUpsServices] = useState<ShippingService[]>([]);
  const [dhlServices, setDhlServices] = useState<ShippingService[]>([]);
  const [fedExRatesData, setFedExRatesData] = useState<any[]>([]); // Store original FedEx rate data

  // Loading states
  const [loadingRates, setLoadingRates] = useState(false);
  // Helper function to match addresses
  const matchAddress = useCallback((orderAddress: any, addressList: Array<any>): string | null => {
    if (!orderAddress || !addressList.length) return null;

    const normalize = (value?: string) => (value || '').trim().toLowerCase();
    const orderZip = normalize(orderAddress.zipCode || orderAddress.postalCode || orderAddress.pincode);

    const exactMatch = addressList.find((addr) => {
      const addrZip = normalize(addr.zipCode);
      return (
        normalize(addr.addressLine1) === normalize(orderAddress.addressLine1) &&
        normalize(addr.city) === normalize(orderAddress.city) &&
        normalize(addr.state) === normalize(orderAddress.state) &&
        normalize(addr.country) === normalize(orderAddress.country) &&
        addrZip === orderZip
      );
    });

    if (exactMatch) return String(exactMatch.id);

    // Fallback without zip code (order data often lacks or formats it differently)
    const relaxedMatches = addressList.filter((addr) => (
      normalize(addr.addressLine1) === normalize(orderAddress.addressLine1) &&
      normalize(addr.city) === normalize(orderAddress.city) &&
      normalize(addr.state) === normalize(orderAddress.state) &&
      normalize(addr.country) === normalize(orderAddress.country)
    ));

    if (relaxedMatches.length === 1) return String(relaxedMatches[0].id);

    // Final fallback: match by address line + city (avoid null selection if only one strong candidate)
    const minimalMatches = addressList.filter((addr) => (
      normalize(addr.addressLine1) === normalize(orderAddress.addressLine1) &&
      normalize(addr.city) === normalize(orderAddress.city)
    ));

    return minimalMatches.length === 1 ? String(minimalMatches[0].id) : null;
  }, []);

  // Fetch addresses
  const { data: addressesData, loading: loadingAddresses } = useQuery(GER_ADDRESS, {
    skip: !userId,
    fetchPolicy: 'network-only',
    onCompleted: (data) => {
      if (data?.getMyAddresses?.success && Array.isArray(data.getMyAddresses.items)) {
        const fetchedAddresses = data.getMyAddresses.items.map((addr: any) => ({
          ...addr,
          id: String(addr.id),
        }));
        setAddresses(fetchedAddresses);
        
        // Match and set initial selected addresses from order data
        if (orderData) {
          if (orderData.pickupAddress) {
            const matchedPickupId = matchAddress(orderData.pickupAddress, fetchedAddresses);
            if (matchedPickupId) {
              setSelectedPickupAddressId(matchedPickupId);
            }
          }
          if (orderData.deliveryAddress) {
            const matchedDeliveryId = matchAddress(orderData.deliveryAddress, fetchedAddresses);
            if (matchedDeliveryId) {
              setSelectedDeliveryAddressId(matchedDeliveryId);
            }
          }
        }
      }
    },
    onError: (error) => {
      console.error('Error fetching addresses:', error);
      toast.error('Failed to load addresses');
    },
  });

  // Fetch order details
  const { data: orderDetailData, loading: loadingOrder, error: orderError } = useQuery(
    THIRD_PARTY_ORDER_DETAIL,
    {
      variables: { getOrderId: poId },
      skip: !poId,
      fetchPolicy: 'network-only',
      onCompleted: (data) => {
        if (!data?.getOrder?.success || !data?.getOrder?.data) return;
        
        const order = data.getOrder.data;
        setOrderData(order);

        // Map pickup address
        if (order.pickupAddress) {
          const pickupAddr = formatAddressLabel(order.pickupAddress);
          setPickupAddress(pickupAddr);
        }

        // Map delivery address
        const primaryDeliveryAddress = getPrimaryDeliveryAddress(order.deliveryAddress);
        if (primaryDeliveryAddress) {
          const deliveryAddr = formatAddressLabel(primaryDeliveryAddress);
          setDeliveryAddress(deliveryAddr);
        }
        
        // If addresses are already loaded, match them
        if (addresses.length > 0) {
          if (order.pickupAddress) {
            const matchedPickupId = matchAddress(order.pickupAddress, addresses);
            if (matchedPickupId) {
              setSelectedPickupAddressId(matchedPickupId);
            }
          }
          if (primaryDeliveryAddress) {
            const matchedDeliveryId = matchAddress(primaryDeliveryAddress, addresses);
            if (matchedDeliveryId) {
              setSelectedDeliveryAddressId(matchedDeliveryId);
            }
          }
        }

        // Map package dimensions - only show packages with remaining boxes
        if (Array.isArray(order.packageDimensions)) {
          const filteredPackages = order.packageDimensions
            .filter((pkg: any) => (pkg.remainingBoxCount || 0) > 0)
            .map((pkg: any, index: number) => ({
              id: `pkg-${index}`,
              length: pkg.length || 0,
              width: pkg.width || 0,
              height: pkg.height || 0,
              weight: pkg.weight || 0,
              quantity: Math.max(0, Number(pkg.remainingBoxCount ?? 0)),
              unit: pkg.unit || pkg.dimensionUnit || 'IN',
              measurementUnit: pkg.measurementUnit || pkg.unit || 'KG',
              dimensionUnit: pkg.dimensionUnit || pkg.unit || 'IN',
              weightUnit: pkg.unit || 'KG',
              packageIndex: index,
              remainingBoxCount: Math.max(0, Number(pkg.remainingBoxCount ?? 0)),
              allocatedBoxCount:
                Number(pkg.allocatedBoxCount) ||
                Math.max(
                  Number(pkg.boxCount ?? 0) - Number(pkg.remainingBoxCount ?? 0),
                  0
                ),
              boxCount: Math.max(0, Number(pkg.boxCount ?? 0)),
            }));
          setPackages(filteredPackages);
        }
      },
      onError: (error) => {
        console.error('Error fetching order details:', error);
        toast.error('Failed to load order details');
      },
    }
  );

  // Get rates
  const [getRates, { loading: loadingGetRates }] = useLazyQuery(GET_RATES, {
    onCompleted: (data) => {
      if (!data?.getRates?.success) {
        toast.error(
          data?.getRates?.message
            ? 'Invalid service and packaging combination. Please update and try again.'
            : 'Failed to get shipping rates'
        );
        setLoadingRates(false);
        return;
      }

      if (!data?.getRates?.data) {
        setLoadingRates(false);
        return;
      }

      // Reset all services
      setFedExServices([]);
      setUpsServices([]);
      setDhlServices([]);

      // Handle array response - get first item if array, otherwise use directly
      const ratesData = Array.isArray(data.getRates.data) 
        ? data.getRates.data[0] 
        : data.getRates.data;

      // Map rates for each provider
      const newFedExServices = Array.isArray(ratesData?.fedexRates) && ratesData.fedexRates.length > 0
        ? ratesData.fedexRates.map(mapFedExRate)
        : [];
      const newUpsServices = Array.isArray(ratesData?.upsRate) && ratesData.upsRate.length > 0
        ? ratesData.upsRate.map(mapUpsRate)
        : [];
      const newDhlServices = Array.isArray(ratesData?.dhlRate) && ratesData.dhlRate.length > 0
        ? ratesData.dhlRate.map(mapDhlRate)
        : [];

      // Store original FedEx rate data for accessing totalNetFedExCharge
      if (Array.isArray(ratesData?.fedexRates) && ratesData.fedexRates.length > 0) {
        setFedExRatesData(ratesData.fedexRates);
      }

      setFedExServices(newFedExServices);
      setUpsServices(newUpsServices);
      setDhlServices(newDhlServices);

      setLoadingRates(false);
      const hasRates = newFedExServices.length > 0 || newUpsServices.length > 0 || newDhlServices.length > 0;
      if (hasRates) {
        toast.success('Rates loaded successfully');
      } else {
        toast.error('No rates available');
      }
    },
    onError: (error) => {
      console.error('Error getting rates:', error);
      toast.error('Failed to get shipping rates');
      setLoadingRates(false);
    },
  });

  // Update order address mutation
  const [updateOrderAddress, { loading: updatingAddress }] = useMutation(UPDATE_ORDER_ADDRESS, {
    onCompleted: (data) => {
      if (data?.updateOrderAddresses?.success) {
        toast.success('Address updated successfully');
      } else {
        toast.error(data?.updateOrderAddresses?.message || 'Failed to update address');
      }
    },
    onError: (error) => {
      console.error('Error updating order address:', error);
      toast.error('Failed to update address');
    },
  });

  const [saveShipment] = useMutation(SAVE_SHIPMENT_API, {
    onError: (error) => {
      console.error('Error saving shipment:', error);
      toast.error('Failed to save shipment details');
    },
  });

  const [attachFedexPreDocMutation] = useMutation(ATTACH_FEDEX_PRE_DOCUMENT);

  const { data: preTradeDocsData, refetch: refetchPreTradeDocs } = useQuery(
    GET_TRADE_DOCUMENTS_LIST,
    {
      variables: { input: { orderId: poId ?? '' } },
      skip: !poId,
      fetchPolicy: 'cache-and-network',
    }
  );

  const preTradeDocuments: TradeDocument[] = (
    preTradeDocsData?.getTradeDocumentsList?.data ?? []
  ).map((doc: any): TradeDocument => ({
    id: doc.id,
    name: doc.document?.name ?? 'Unknown',
    documentType: normalizeDocType(doc.documentType ?? ''),
    uploadedBy: formatUploadedByRole(doc.uploadedBy ?? ''),
    uploadedByRole: '',
    uploadedAt: doc.createdAt ? formatTradeDocDate(doc.createdAt) : '',
    url: doc.document?.url ?? '',
  }));

  const handlePreDocUpload = async (payload: UploadTradeDocumentPayload) => {
    const toastId = toast.loading('Uploading document...');
    try {
      const ext = payload.file.name.split('.').pop() ?? 'bin';
      const s3Key = `trade-docs/WTX-${Date.now()}.${ext}`;
      const stored = await Storage.put(s3Key, payload.file, { contentType: payload.file.type });
      const signedUrl = await Storage.get(stored.key, { level: 'public' });
      const cleanUrl = (signedUrl as string).split('?')[0];
      const { data: uploadData } = await attachFedexPreDocMutation({
        variables: {
          input: {
            orderId: poId,
            documentType: payload.documentType.toUpperCase(),
            document: {
              id: stored.key,
              url: cleanUrl,
              name: payload.file.name,
              type: payload.file.type,
            },
            notes: payload.notes || null,
          },
        },
      });
      if (uploadData?.attachFedexPreDocument?.success) {
        toast.success('Document uploaded successfully');
        refetchPreTradeDocs?.();
      } else {
        toast.error(uploadData?.attachFedexPreDocument?.message || 'Upload failed');
      }
    } catch (err: any) {
      toast.error(err?.message || 'Upload failed');
    } finally {
      toast.dismiss(toastId);
    }
  };

  // Format address for display
  const formatAddressDisplay = useCallback((address: {
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    country: string;
    zipCode: string;
  }): string => {
    return [address.addressLine1, address.city, address.state, address.country]
      .filter(Boolean)
      .join(', ');
  }, []);

  // Handle address selection
  const handleAddressSelection = useCallback(async (
    addressId: string,
    addressType: 'pickup' | 'delivery'
  ) => {
    // Prevent duplicate calls - check if already selected
    if (addressType === 'pickup' && selectedPickupAddressId === addressId) return;
    if (addressType === 'delivery' && selectedDeliveryAddressId === addressId) return;

    const selectedAddress = addresses.find(addr => addr.id === addressId);
    if (!selectedAddress) return;

    const finalPoId = orderData?.ppdPo?.poId || poId;
    if (!finalPoId?.trim()) {
      toast.error('Order ID is missing');
      return;
    }

    // Update local state
    if (addressType === 'pickup') {
      setSelectedPickupAddressId(addressId);
      setPickupAddress(formatAddressDisplay(selectedAddress));
      setShowPickupDropdown(false);
    } else {
      setSelectedDeliveryAddressId(addressId);
      setDeliveryAddress(formatAddressDisplay(selectedAddress));
      setShowDeliveryDropdown(false);
    }

    // Prepare payload
    const addressPayload = {
      addressLine1: selectedAddress.addressLine1 || null,
      addressLine2: selectedAddress.addressLine2 || null,
      city: selectedAddress.city || null,
      country: selectedAddress.country || null,
      state: selectedAddress.state || null,
      zipCode: selectedAddress.zipCode || null,
    };

    try {
      await updateOrderAddress({
        variables: {
          input: {
            poId: finalPoId.trim(),
            ...(addressType === 'pickup' 
              ? { pickupAddress: addressPayload, deliveryAddress: null }
              : { deliveryAddress: addressPayload, pickupAddress: null }
            ),
          },
        },
      });
    } catch (error) {
      console.error('Error updating address:', error);
      // Error is handled by mutation onError
    }
  }, [addresses, orderData?.ppdPo?.poId, poId, formatAddressDisplay, selectedPickupAddressId, selectedDeliveryAddressId]);

  // Sync selected addresses when orderData or addresses change
  useEffect(() => {
    if (orderData && addresses.length > 0) {
      // Match pickup address
      if (orderData.pickupAddress && !selectedPickupAddressId) {
        const matchedPickupId = matchAddress(orderData.pickupAddress, addresses);
        if (matchedPickupId) {
          setSelectedPickupAddressId(matchedPickupId);
        }
      }
      
      // Match delivery address
      const primaryDeliveryAddress = getPrimaryDeliveryAddress(orderData.deliveryAddress);
      if (primaryDeliveryAddress && !selectedDeliveryAddressId) {
        const matchedDeliveryId = matchAddress(primaryDeliveryAddress, addresses);
        if (matchedDeliveryId) {
          setSelectedDeliveryAddressId(matchedDeliveryId);
        }
      }
    }
  }, [orderData, addresses, matchAddress, selectedPickupAddressId, selectedDeliveryAddressId]);

  // Handle click outside to close dropdowns
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      
      // Check if click is inside any address dropdown or content
      const isInsideDropdown = target.closest('[data-address-dropdown]') !== null;
      const isInsideContent = target.closest('[data-address-content]') !== null;
      
      if (!isInsideDropdown && !isInsideContent) {
        setShowPickupDropdown(false);
        setShowDeliveryDropdown(false);
      }
    };

    if (showPickupDropdown || showDeliveryDropdown) {
      // Use a small delay to allow the dropdown to render first
      const timeoutId = setTimeout(() => {
        document.addEventListener('mousedown', handleClickOutside);
      }, 10);
      
      return () => {
        clearTimeout(timeoutId);
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [showPickupDropdown, showDeliveryDropdown]);

  // Package quantity handlers
  const handleQuantityChange = useCallback((packageId: string, delta: number) => {
    setPackages((prev) =>
      prev.map((pkg) => {
        if (pkg.id !== packageId) return pkg;
        const currentQuantity = Number(pkg.quantity ?? 0);
        const parsedRemainingBoxCount = Number(pkg.remainingBoxCount ?? currentQuantity);
        const maxQuantity = Number.isFinite(parsedRemainingBoxCount)
          ? Math.max(0, parsedRemainingBoxCount)
          : currentQuantity;
        const minQuantity = maxQuantity > 0 ? 1 : 0;
        const newQuantity = currentQuantity + delta;
        return {
          ...pkg,
          quantity: Math.max(minQuantity, Math.min(newQuantity, maxQuantity)),
        };
      })
    );
  }, []);

  // Create pickup mutation
  const [createPickup] = useMutation(CREATE_PICKUP_DATE, {
    onError: (error) => {
      console.error('Error creating pickup:', error);
      toast.error('Failed to create pickup');
    },
  });

  const showUnavailablePickupDatesPopup = useCallback((
    suggestedTimes: PickupSuggestion[] = [],
    fallbackMessage?: string,
    includeRequestedDates = false
  ) => {
    const availableDatesMessage = suggestedTimes
      .filter(
        (suggested) => suggested && (includeRequestedDates || !suggested.isRequestedDate)
      )
      .map((suggested) => {
        const formattedDate = formatDateForPopup(suggested.pickupDate);
        const timeRange = suggested.readyTime && suggested.closeTime
          ? ` (${suggested.readyTime} - ${suggested.closeTime})`
          : '';

        return `${formattedDate}${timeRange}`.trim();
      })
      .filter(Boolean)
      .join(', ');

    if (availableDatesMessage) {
      toast.error(`Pickup is unavailable for the selected slot. Available dates: ${availableDatesMessage}`);
      return;
    }

    toast.error(fallbackMessage || 'Pickup is unavailable for the selected slot.');
  }, []);

  const getServiceCharge = useCallback((provider: string, service: ShippingService) => {
    if (provider !== 'FedEx') {
      return parseCostAmount(service.cost);
    }

    const serviceIndex = fedExServices.findIndex((fedExService) => fedExService.id === service.id);
    if (serviceIndex < 0 || !fedExRatesData[serviceIndex]?.ratedShipmentDetails?.length) {
      return parseCostAmount(service.cost);
    }

    const rate = fedExRatesData[serviceIndex] as FedExRateData;
    const rateDetails = rate.ratedShipmentDetails;
    if (!rateDetails?.length) {
      return parseCostAmount(service.cost);
    }

    const accountRate = rateDetails.find(
      (detail: FedExRateDetail) => detail.rateType === 'ACCOUNT'
    );

    return accountRate?.totalNetFedExCharge
      ?? rateDetails[0]?.totalNetFedExCharge
      ?? parseCostAmount(service.cost);
  }, [fedExServices, fedExRatesData]);

  const createPickupForSelectedService = useCallback(async (
    provider: string,
    service: ShippingService,
    finalPoId: string
  ) => {
    if (!pickupDate || !fromTime || !toTime) {
      return;
    }

    const formattedPickupDate = formatDateForAPI(pickupDate);
    const formattedReadyTime = formatTimeForAPI(fromTime);
    const formattedCloseTime = formatTimeForAPI(toTime);
    const selectedServiceType = service.serviceType || DEFAULT_SERVICE_TYPE;
    const totalNetFedExCharge = getServiceCharge(provider, service);
    const selectedPackages = packages.filter((pkg) => pkg.quantity > 0);
    const packageCount = selectedPackages.reduce((sum, pkg) => sum + (pkg.quantity || 0), 0);
    const alreadyAllocatedBoxCount = Array.isArray(orderData?.packageDimensions)
      ? orderData?.packageDimensions.reduce((sum: number, pkg: any) => {
          const allocatedBoxCount = Number(pkg?.allocatedBoxCount);
          if (Number.isFinite(allocatedBoxCount) && allocatedBoxCount > 0) {
            return sum + allocatedBoxCount;
          }

          return (
            sum +
            Math.max(
              Number(pkg?.boxCount ?? 0) - Number(pkg?.remainingBoxCount ?? 0),
              0
            )
          );
        }, 0)
      : 0;
    const splitBoxNos = Array.from(
      { length: packageCount },
      (_, index) => (alreadyAllocatedBoxCount ?? 0) + index + 1
    );
    const totalWeightValue = selectedPackages.reduce(
      (sum, pkg) => sum + ((pkg.weight || 0) * (pkg.quantity || 0)),
      0
    );
    const pickupContactName = orderData?.seller?.businessName || orderData?.buyer?.fullName || '';
    const pickupContactPhone = orderData?.seller?.phone || orderData?.pickupAddress?.phone || orderData?.buyer?.phone || '';
    const pickupContactEmail = orderData?.seller?.email || orderData?.buyer?.email || '';
    const pickupCountry = orderData?.pickupAddress?.country || null;
    const primaryDeliveryAddress = getPrimaryDeliveryAddress(orderData?.deliveryAddress);
    const deliveryCountry = primaryDeliveryAddress?.country || null;
    const countryRelationships = getCountryRelationship(pickupCountry, deliveryCountry);
    const selectedPickupAddress = addresses.find((address) => address.id === selectedPickupAddressId);
    const selectedDeliveryAddress = addresses.find((address) => address.id === selectedDeliveryAddressId);
    const pickupAddressSource = selectedPickupAddress || orderData?.pickupAddress || null;
    const deliveryAddressSource = selectedDeliveryAddress || primaryDeliveryAddress || null;
    const shipmentQuantity = Number(orderData?.item?.quantity ?? totalWeightValue ?? packageCount ?? 0);

    try {
      const { data: pickupData } = await createPickup({
        variables: {
          input: {
            poId: finalPoId.trim(),
            serviceType: selectedServiceType,
            ...(splitBoxNos.length > 0 ? { splitBoxNos } : {}),
            ...(service.fedexServiceSeparationKey
              ? { fedexServiceSeparationKey: service.fedexServiceSeparationKey }
              : {}),
            fedexCreatePickupRequest: {
              pickupDate: formattedPickupDate,
              readyTime: formattedReadyTime,
              closeTime: formattedCloseTime,
              originDetail: {
                pickupLocation: {
                  contact: {
                    personName: pickupContactName,
                    phoneNumber: pickupContactPhone,
                    emailAddress: pickupContactEmail,
                  },
                  address: {
                    streetLines: getStreetLines(pickupAddressSource),
                    city: pickupAddressSource?.city || null,
                    stateOrProvinceCode: pickupAddressSource?.state || null,
                    postalCode: getPostalCodeValue(pickupAddressSource),
                    countryCode: pickupAddressSource?.country || null,
                    residential: false,
                  },
                },
              },
              totalWeight: {
                units: normalizeWeightUnit(selectedPackages[0]?.weightUnit || selectedPackages[0]?.unit),
                value: totalWeightValue,
              },
              packageCount,
              countryRelationships,
              pickupType: 'ON_CALL',
              pickupNotificationDetail: {
                emailDetails: pickupContactEmail ? [{ emailAddress: pickupContactEmail }] : [],
                format: 'HTML',
              },
            },
          },
        },
      });

      if (!pickupData?.createPickup?.success) {
        toast.error(pickupData?.createPickup?.message || 'Failed to create pickup');
        return;
      }

      const childPoId = pickupData?.createPickup?.data?.childPoId || null;
      const saveShipmentInput = {
        ppdPoId: childPoId || finalPoId.trim(),
        quantity: shipmentQuantity,
        deliveryData: selectedPackages.map((pkg) => ({
          deliveryAddress: {
            streetLines: getStreetLines(deliveryAddressSource),
            city: deliveryAddressSource?.city || null,
            stateOrProvinceCode: deliveryAddressSource?.state || null,
            postalCode: getPostalCodeValue(deliveryAddressSource),
            countryCode: deliveryAddressSource?.country || null,
            residential: false,
            contactName: orderData?.buyer?.fullName || '',
            contactPhone: deliveryAddressSource?.phone || orderData?.buyer?.phone || '',
          },
          PackageDimesions: {
            boxCount: pkg.quantity || 0,
            height: pkg.height || 0,
            length: pkg.length || 0,
            width: pkg.width || 0,
            weight: pkg.weight || 0,
            measurementUnit: String(pkg.dimensionUnit || pkg.unit || 'CM').toLowerCase(),
            unit: normalizeWeightUnit(pkg.weightUnit || pkg.unit).toLowerCase(),
          },
        })),
        pickupAddress: {
          streetLines: getStreetLines(pickupAddressSource),
          city: pickupAddressSource?.city || null,
          stateOrProvinceCode: pickupAddressSource?.state || null,
          postalCode: getPostalCodeValue(pickupAddressSource),
          countryCode: pickupAddressSource?.country || null,
          residential: false,
          contactName: pickupContactName,
          contactPhone: pickupContactPhone,
        },
      };

      const { data: saveShipmentData } = await saveShipment({
        variables: {
          input: saveShipmentInput,
        },
      });

      if (!saveShipmentData?.saveShipment?.success) {
        toast.error(saveShipmentData?.saveShipment?.message || 'Failed to save shipment details');
        return;
      }

      const pickupDataToStore = {
        poId: finalPoId.trim(),
        pickupDate: formattedPickupDate,
        readyTime: formattedReadyTime,
        closeTime: formattedCloseTime,
        notes: note || null,
        packageCount,
        totalNetFedExCharge,
        serviceType: selectedServiceType,
        pickupConfirmationCode: pickupData?.createPickup?.data?.pickupConfirmationCode || null,
        location: pickupData?.createPickup?.data?.location || null,
        childPoId,
      };

      const storageKey = `fedexPickupData_${finalPoId.trim()}`;
      localStorage.setItem(storageKey, JSON.stringify(pickupDataToStore));
      localStorage.setItem('lastFedexPickupData', JSON.stringify(pickupDataToStore));
      toast.success('Pickup created successfully');
      window.location.href = `/app/active-order/arrange-transport/confirm-booking?poId=${finalPoId.trim()}`;
    } catch (error) {
      console.error('Error in createPickupForSelectedService:', error);
    }
  }, [
    pickupDate,
    fromTime,
    toTime,
    getServiceCharge,
    createPickup,
    saveShipment,
    note,
    packages,
    addresses,
    selectedPickupAddressId,
    selectedDeliveryAddressId,
    orderData?.item?.quantity,
    orderData?.seller,
    orderData?.buyer,
    orderData?.pickupAddress,
    orderData?.deliveryAddress,
  ]);

  // Provider selection handlers
  const handleProviderSelect = useCallback(async (provider: string, service: ShippingService) => {
    const serviceId = service.id || `${provider}-${service.type}`;
    setLoadingServiceId(serviceId);
    setSelectedService(service);

    const finalPoId = orderData?.ppdPo?.poId || poId;
    if (!finalPoId?.trim()) {
      toast.error('Order ID is missing');
      setLoadingServiceId(null);
      return;
    }

    if (!pickupDate) {
      toast.error('Please select a pickup date');
      setLoadingServiceId(null);
      return;
    }

    if (!fromTime || !toTime) {
      toast.error('Please select ready time and close time');
      setLoadingServiceId(null);
      return;
    }

    const selectedServiceType = service.serviceType || DEFAULT_SERVICE_TYPE;

    try {
      const selectedPickupAddress = addresses.find((address) => address.id === selectedPickupAddressId);
      const primaryDeliveryAddress = getPrimaryDeliveryAddress(orderData?.deliveryAddress);
      const selectedDeliveryAddress = addresses.find((address) => address.id === selectedDeliveryAddressId);
      const pickupAddressSource = selectedPickupAddress || orderData?.pickupAddress || null;
      const deliveryAddressSource = selectedDeliveryAddress || primaryDeliveryAddress || null;
      const selectedPackages = packages.filter((pkg) => pkg.quantity > 0);
      const weightSource = selectedPackages[0] || packages[0] || null;
      const pickupAddressInput: PickupAvailabilityAddressInput | null = pickupAddressSource
        ? {
            streetLines: getStreetLines(pickupAddressSource),
            city: pickupAddressSource.city || null,
            stateOrProvinceCode: pickupAddressSource.state || null,
            postalCode: getPostalCodeValue(pickupAddressSource),
            countryCode: pickupAddressSource.country || null,
            residential: false,
          }
        : null;
      const shipmentAttributes: PickupAvailabilityShipmentAttributesInput = {
        serviceType: selectedServiceType,
        weight: {
          units: normalizeWeightUnit(weightSource?.weightUnit || weightSource?.unit || weightSource?.measurementUnit),
          value: Number(weightSource?.weight || 0),
        },
      };
      const countryRelationship = pickupAddressSource?.country
        && deliveryAddressSource?.country
        && pickupAddressSource.country !== deliveryAddressSource.country
        ? 'INTERNATIONAL'
        : 'DOMESTIC';

      const { data } = await apolloClient.query({
        query: CHECK_PICKUP_AVAILABILITY,
        variables: {
          input: {
            pickupDate: formatDateForAPI(pickupDate),
            readyTime: formatTimeForAPI(fromTime),
            closeTime: formatTimeForAPI(toTime),
            ...(pickupAddressInput ? { pickupAddress: pickupAddressInput } : {}),
            shipmentAttributes,
            countryRelationship,
          },
        },
        fetchPolicy: 'network-only',
      });

      if (!data?.checkPickupAvailability?.success) {
        toast.error(data?.checkPickupAvailability?.message || 'Failed to check pickup availability');
        return;
      }

      const availabilityResult = data.checkPickupAvailability.data;
      availabilityResult?.alerts?.forEach((alert: string) => toast.error(alert));
      const suggestedTimes: PickupSuggestion[] = Array.isArray(availabilityResult?.suggestedTimes)
        ? availabilityResult.suggestedTimes
        : [];
      const requestedPickupDate = formatDateForAvailabilityMatch(pickupDate);
      const requestedReadyTime = formatTimeForAPI(fromTime);
      const requestedCloseTime = formatTimeForAPI(toTime);

      const requestedDateSuggestions = suggestedTimes.filter(
        (suggested: PickupSuggestion) => suggested?.pickupDate === requestedPickupDate
      );
      const requestedDateSuggestion = requestedDateSuggestions.find(
        (suggested: PickupSuggestion) => suggested?.isRequestedDate === true
      );

      if (!requestedDateSuggestions.length || !requestedDateSuggestion) {
        showUnavailablePickupDatesPopup(
          suggestedTimes,
          data?.checkPickupAvailability?.message,
          true
        );
        return;
      }

      const requestedReadyTimeMinutes = convertTimeToMinutes(requestedReadyTime);
      const requestedCloseTimeMinutes = convertTimeToMinutes(requestedCloseTime);

      const isRequestedSlotValid = requestedDateSuggestions.some(
        (suggested: PickupSuggestion) => {
          if (!suggested?.isRequestedDate) {
            return false;
          }

          const suggestedReadyTimeMinutes = convertTimeToMinutes(suggested.readyTime);
          const suggestedCloseTimeMinutes = convertTimeToMinutes(suggested.closeTime);

          if (
            requestedReadyTimeMinutes === null ||
            requestedCloseTimeMinutes === null ||
            suggestedReadyTimeMinutes === null ||
            suggestedCloseTimeMinutes === null
          ) {
            return false;
          }

          return (
            requestedReadyTimeMinutes >= suggestedReadyTimeMinutes &&
            requestedCloseTimeMinutes <= suggestedCloseTimeMinutes
          );
        }
      );

      if (!isRequestedSlotValid) {
        showUnavailablePickupDatesPopup(
          suggestedTimes,
          data?.checkPickupAvailability?.message,
          true
        );
        return;
      }

      await createPickupForSelectedService(provider, service, finalPoId);
    } catch (error) {
      console.error('Error checking pickup availability:', error);
      toast.error('Failed to check pickup availability');
    } finally {
      setLoadingServiceId(null);
    }
  }, [
    orderData?.ppdPo?.poId,
    orderData?.pickupAddress,
    orderData?.deliveryAddress,
    poId,
    pickupDate,
    fromTime,
    toTime,
    apolloClient,
    addresses,
    selectedPickupAddressId,
    selectedDeliveryAddressId,
    packages,
    showUnavailablePickupDatesPopup,
    createPickupForSelectedService,
  ]);

  const handleViewRateList = useCallback((provider: string, service: ShippingService) => {
    // TODO: Implement view rate list functionality
    console.log('View rate list for', provider, service);
  }, []);

  // Get quotes handler
  const handleGetQuotes = useCallback(() => {
    // Get poId from orderData first, fallback to searchParams
    const finalPoId = orderData?.ppdPo?.poId || poId;
    
    if (!finalPoId?.trim()) {
      toast.error('Order ID is missing');
      return;
    }

    // Build packageQuantities array
    const packageQuantities = packages
      .filter((pkg) => pkg.quantity > 0)
      .map((pkg) => ({
        packageIndex: pkg.packageIndex ?? 0,
        requestedBoxCount: pkg.quantity,
      }));

    const selectedPickupAddress = addresses.find((address) => address.id === selectedPickupAddressId);
    const selectedDeliveryAddress = addresses.find((address) => address.id === selectedDeliveryAddressId);
    const pickupRateAddress: RateAddressInput | null = selectedPickupAddress || orderData?.pickupAddress
      ? {
          postalCode: getPostalCodeValue(
            (selectedPickupAddress || orderData?.pickupAddress) as {
              zipCode?: string;
              postalCode?: string;
              pincode?: string;
            }
          ),
          county: (selectedPickupAddress?.country || orderData?.pickupAddress?.country || null),
        }
      : null;
    const primaryDeliveryAddress = getPrimaryDeliveryAddress(orderData?.deliveryAddress);
    const deliveryRateAddress: RateAddressInput | null = selectedDeliveryAddress || primaryDeliveryAddress
      ? {
          postalCode: getPostalCodeValue(
            (selectedDeliveryAddress || primaryDeliveryAddress) as {
              zipCode?: string;
              postalCode?: string;
              pincode?: string;
            }
          ),
          county: (selectedDeliveryAddress?.country || primaryDeliveryAddress?.country || null),
        }
      : null;
    const requestedPackageLineItems: RequestedPackageLineItemInput[] = packages
      .filter((pkg) => pkg.quantity > 0)
      .map((pkg) => ({
        weight: {
          units: normalizeWeightUnit(pkg?.weightUnit),
          value: String(pkg?.weight ?? 0),
        },
        length: pkg?.length || 0,
        width: pkg?.width || 0,
        height: pkg?.height || 0,
      }));

    if (packageQuantities.length === 0) {
      toast.error('Please select at least one package');
      return;
    }

    setLoadingRates(true);

    try {
      const getRatesInput = {
        ...(pickupRateAddress ? { pickup: pickupRateAddress } : {}),
        ...(deliveryRateAddress ? { delivery: deliveryRateAddress } : {}),
        requestedPackageLineItems,
        ...(pickupDate ? { estimatedPickupDate: formatDateForAPI(pickupDate) } : {}),
        serviceType: extractServiceTypeArray(orderData?.serviceType),
        sortBy: 'cost',
        packageQuantities,
      };

      getRates({
        variables: {
          input: getRatesInput,
        },
      });
    } catch (error) {
      console.error('Error formatting data for get rates:', error);
      toast.error('Error formatting data. Please try again.');
      setLoadingRates(false);
    }
  }, [
    addresses,
    selectedPickupAddressId,
    selectedDeliveryAddressId,
    orderData?.ppdPo?.poId,
    orderData?.pickupAddress,
    orderData?.deliveryAddress,
    orderData?.packageDimensions,
    orderData?.serviceType,
    poId,
    pickupDate,
    packages,
    getRates,
  ]);

  // Calculate total boxes and package types
  const { totalBoxes, packageTypeCount } = useMemo(() => ({
    totalBoxes: packages.reduce((sum, pkg) => sum + pkg.quantity, 0),
    packageTypeCount: packages.length,
  }), [packages]);

  // Memoize page title
  const pageTitle = useMemo(() => 
    `Arrange Transport ${poId ? `PO${poId.slice(-8)}` : ''}`,
    [poId]
  );

  const handleBack = useCallback(() => router.back(), [router]);
  useEffect(() => {
    const storedPickupDate = localStorage.getItem('pickupDate');
    if (!storedPickupDate) return;

    const parsedPickupDate = new Date(storedPickupDate);
    if (!isValidDate(parsedPickupDate)) {
      localStorage.removeItem('pickupDate');
      return;
    }

    setPickupDate(parsedPickupDate);
  }, []);
  if (loadingOrder) {
    return (
      <div className={styles.container}>
        <PageHeader title={pageTitle} onBack={handleBack} />
        <div className={styles.content}>
          <CenteredLoader message="Loading order details..." />
        </div>
      </div>
    );
  }

  if (orderError) {
    return (
      <div className={styles.container}>
        <PageHeader title={pageTitle} onBack={handleBack} />
        <div className={styles.content}>
          <div style={{ padding: '2rem', textAlign: 'center', color: 'red' }}>
            Error loading order details. Please try again.
          </div>
        </div>
      </div>
    );
  }

  const hasRates = fedExServices.length > 0 || upsServices.length > 0 || dhlServices.length > 0;
  const isRatesLoading = loadingRates || loadingGetRates;
  const isGetQuotesDisabled = isRatesLoading;
  const isInternational = !!orderData?.isInternational;

  return (
    <div className={styles.container}>
      <PageHeader title={pageTitle} onBack={handleBack} />

      <div className={styles.content}>
        {/* Schedule Time and Date Section */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Schedule Time and date</h2>
          <div className={styles.scheduleGrid}>
            <div className={styles.datePickerWrapper}>
              <label className={styles.fieldLabel}>
                Pickup Date <span className="text-danger">*</span>
              </label>
              <DatePickerField
                selected={pickupDate}
                onChange={setPickupDate}
                placeholder="DD/MM/YY"
              />
            </div>
            <div className={styles.timeRangeContainer}>
              <label className={styles.fieldLabel}>Time Range</label>
              <div className={styles.timeRangeBox}>
                <div className={styles.timeRangeLabel}>
                  Time Range
                </div>
                <div className={styles.timeRangeDivider}></div>
                <div className={styles.timeRangeField}>
                  <TimePickerField
                    selected={fromTime}
                    onChange={setFromTime}
                    placeholder="From time"
                    isInline={true}
                  />
                </div>
                <div className={styles.timeRangeDivider}></div>
                <div className={styles.timeRangeField}>
                  <TimePickerField
                    selected={toTime}
                    onChange={setToTime}
                    placeholder="To time"
                    isInline={true}
                  />
                </div>
              </div>
            </div>
            <div className={styles.noteContainer}>
              <label className={styles.fieldLabel} htmlFor="note">
                Add Note
              </label>
              <textarea
                id="note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add note"
                className={styles.noteInput}
                rows={3}
              />
            </div>
          </div>
        </section>

        {/* Pickup & Delivery Details Section */}
        <section className={styles.section}>
          <div className={styles.addressBox}>
            <div className={styles.addressSection}>
              <div className={styles.addressTitle}>Pickup Details</div>
              <div className={styles.addressDropdown} data-address-dropdown>
                <div 
                  className={styles.addressContent}
                  data-address-content
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowPickupDropdown(!showPickupDropdown);
                    setShowDeliveryDropdown(false);
                  }}
                >
                  <span className={styles.addressText}>
                    {pickupAddress || (loadingAddresses ? 'Loading addresses...' : 'Select pickup address')}
                  </span>
                  <ChevronDown 
                    size={16} 
                    className={`${styles.chevronIcon} ${showPickupDropdown ? styles.chevronIconOpen : ''}`} 
                  />
                </div>
                {showPickupDropdown && (
                  <div className={styles.addressDropdownList} data-address-dropdown>
                    {loadingAddresses ? (
                      <div className={styles.addressDropdownItem}>Loading addresses...</div>
                    ) : addresses.length === 0 ? (
                      <div className={styles.addressDropdownItem}>No addresses available</div>
                    ) : (
                      addresses.map((address) => {
                        const addressDisplay = formatAddressDisplay(address);
                        const truncatedDisplay = addressDisplay.length > ADDRESS_LABEL_MAX_LENGTH
                          ? `${addressDisplay.substring(0, ADDRESS_TRUNCATE_LENGTH)}...`
                          : addressDisplay;
                        return (
                          <div
                            key={address.id}
                            className={`${styles.addressDropdownItem} ${
                              selectedPickupAddressId === address.id ? styles.addressDropdownItemSelected : ''
                            }`}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (selectedPickupAddressId !== address.id) {
                                handleAddressSelection(address.id, 'pickup');
                              }
                            }}
                          >
                            <label htmlFor={`pickup-${address.id}`} className={styles.addressLabel}>
                              {truncatedDisplay}
                            </label>
                            <input
                              type="radio"
                              name="pickupAddress"
                              id={`pickup-${address.id}`}
                              checked={selectedPickupAddressId === address.id}
                              readOnly
                              className={styles.addressRadioButton}
                            />
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            </div>
            <div className={styles.addressDivider}></div>
            <div className={styles.addressSection}>
              <div className={styles.addressTitle}>Delivery Details</div>
              <div className={styles.addressDropdown} data-address-dropdown>
                <div 
                  className={styles.addressContent}
                  data-address-content
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowDeliveryDropdown(!showDeliveryDropdown);
                    setShowPickupDropdown(false);
                  }}
                >
                  <span className={styles.addressText}>
                    {deliveryAddress || (loadingAddresses ? 'Loading addresses...' : 'Select delivery address')}
                  </span>
                  <ChevronDown 
                    size={16} 
                    className={`${styles.chevronIcon} ${showDeliveryDropdown ? styles.chevronIconOpen : ''}`} 
                  />
                </div>
                {showDeliveryDropdown && (
                  <div className={styles.addressDropdownList} data-address-dropdown>
                    {loadingAddresses ? (
                      <div className={styles.addressDropdownItem}>Loading addresses...</div>
                    ) : addresses.length === 0 ? (
                      <div className={styles.addressDropdownItem}>No addresses available</div>
                    ) : (
                      addresses.map((address) => {
                        const addressDisplay = formatAddressDisplay(address);
                        const truncatedDisplay = addressDisplay.length > ADDRESS_LABEL_MAX_LENGTH
                          ? `${addressDisplay.substring(0, ADDRESS_TRUNCATE_LENGTH)}...`
                          : addressDisplay;
                        return (
                          <div
                            key={address.id}
                            className={`${styles.addressDropdownItem} ${
                              selectedDeliveryAddressId === address.id ? styles.addressDropdownItemSelected : ''
                            }`}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (selectedDeliveryAddressId !== address.id) {
                                handleAddressSelection(address.id, 'delivery');
                              }
                            }}
                          >
                            <label htmlFor={`delivery-${address.id}`} className={styles.addressLabel}>
                              {truncatedDisplay}
                            </label>
                            <input
                              type="radio"
                              name="deliveryAddress"
                              id={`delivery-${address.id}`}
                              checked={selectedDeliveryAddressId === address.id}
                              readOnly
                              className={styles.addressRadioButton}
                            />
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Choose Delivery Items Section */}
        <section className={styles.section}>
          <div className={styles.deliveryItemsHeader}>
            <h2 className={styles.sectionTitle}>Choose Delivery Items</h2>
            <div className={styles.packageInfo}>
              <span>Package Type {packageTypeCount}</span>
              <span className={styles.packageInfoSeparator}>|</span>
              <span>No. of Boxes {totalBoxes}</span>
            </div>
          </div>
          <div className={styles.packagesList}>
            {packages.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center' }}>
                {loadingOrder
                  ? 'Loading packages...'
                  : 'No packages available with remaining boxes'}
              </div>
            ) : (
              packages.map((pkg, index) => (
              <div key={pkg.id} className={styles.packageItem}>
                <div className={styles.packageDetails}>
                  <div className={styles.packageName}>Package {index + 1}</div>
                  <div className={styles.packageSpecs}>
                    Length {pkg.length}
                    {pkg.unit}, Width {pkg.width}
                    {pkg.unit}, Height {pkg.height}
                    {pkg.unit}, Weight {pkg.weight} Per box
                  </div>
                </div>
                <PackageQuantityControl
                  quantity={pkg.quantity}
                  onDecrease={() => handleQuantityChange(pkg.id, -1)}
                  onIncrease={() => handleQuantityChange(pkg.id, 1)}
                  min={(pkg.remainingBoxCount ?? 0) > 0 ? 1 : 0}
                />
              </div>
              ))
            )}
          </div>
          <button
            type="button"
            onClick={handleGetQuotes}
            className={styles.getQuotesButton}
            disabled={isGetQuotesDisabled}
          >
            {isRatesLoading ? 'Loading rates...' : 'Get quotes'}
          </button>
        </section>

        {/* International Trade Documents Section - pre-shipment upload */}
        {isInternational && (
          <TradeDocumentsSection
            orderStatus={orderData?.orderStatus ?? ''}
            documents={preTradeDocuments}
            canUpload={true}
            onUpload={handlePreDocUpload}
            forceVisible={true}
            AttachmentViewer={AttachmentViewer}
          />
        )}

        {/* Choose Providers and Package Section - Only show when rates are available */}
        {hasRates && (
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Choose Providers and Package</h2>
            <div className={styles.providersContainer}>
              {fedExServices.length > 0 && (
                <ShippingProviderTable
                  providerName="FedEx"
                  providerLogo={fedExLogo}
                  services={fedExServices}
                  onSelect={handleProviderSelect}
                  onViewRateList={handleViewRateList}
                  selectedServiceId={selectedService?.id}
                  loadingServiceId={loadingServiceId}
                />
              )}
              {upsServices.length > 0 && (
                <ShippingProviderTable
                  providerName="UPS"
                  providerLogo={UPSLogo}
                  services={upsServices}
                  onSelect={handleProviderSelect}
                  onViewRateList={handleViewRateList}
                  selectedServiceId={selectedService?.id}
                  loadingServiceId={loadingServiceId}
                />
              )}
              {dhlServices.length > 0 && (
                <ShippingProviderTable
                  providerName="DHL"
                  providerLogo={DHLlogo}
                  services={dhlServices}
                  onSelect={handleProviderSelect}
                  onViewRateList={handleViewRateList}
                  selectedServiceId={selectedService?.id}
                  loadingServiceId={loadingServiceId}
                />
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ArrangeTransport;

