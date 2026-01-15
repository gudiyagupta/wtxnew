'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ChevronDown } from 'lucide-react';
import { PageHeader } from '@wtx/shared/ui';
import { useQuery, useLazyQuery, useMutation } from '@apollo/client';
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
} from '../../graphql/queries/new-rfq/third-party';
import styles from './ArrangeTransport.module.css';

// Constants
const DEBOUNCE_DELAY = 500;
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
  packageIndex?: number; // Index in order's packageDimensions array
  remainingBoxCount?: number; // Max available boxes
}

interface AddressOption {
  id: number;
  name: string;
  label: string;
  address?: string;
}

interface OrderData {
  id?: string;
  ppdPo?: {
    poId?: string;
  };
  pickupAddress?: {
    addressLine1?: string;
    addressLine2?: string;
    city?: string;
    state?: string;
    country?: string;
    postalCode?: string;
    pincode?: string;
  };
  deliveryAddress?: {
    addressLine1?: string;
    addressLine2?: string;
    city?: string;
    state?: string;
    country?: string;
    postalCode?: string;
    pincode?: string;
  };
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

const formatDateForAPI = (date: Date): string => {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = String(date.getFullYear()).slice(-2);
  return `${day}${month}${year}`;
};

const formatTimeForAPI = (date: Date): string => {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
};

const extractServiceTypeArray = (serviceType?: string): string[] => {
  if (!serviceType) return ['FEDEX'];
  
  const serviceTypeUpper = serviceType.toUpperCase();
  if (serviceTypeUpper.includes('FEDEX')) return ['FEDEX'];
  if (serviceTypeUpper.includes('UPS')) return ['UPS'];
  if (serviceTypeUpper.includes('DHL')) return ['DHL'];
  return [serviceType];
};

const mapFedExRate = (rate: any, index: number): ShippingService => {
  let totalCharge = 0;
  if (rate.ratedShipmentDetails?.length > 0) {
    const accountRate = rate.ratedShipmentDetails.find(
      (detail: any) => detail.rateType === 'ACCOUNT'
    );
    totalCharge = accountRate?.totalNetFedExCharge ?? rate.ratedShipmentDetails[0]?.totalNetFedExCharge ?? 0;
  }

  let expectedDelivery = 'Delivery date unavailable';
  if (rate.commit) {
    if (rate.commit.label && rate.commit.label !== 'Delivery date unavailable') {
      expectedDelivery = rate.commit.label;
    } else if (rate.commit.commitMessageDetails) {
      expectedDelivery = rate.commit.commitMessageDetails;
    }
  }

  let serviceName = rate.serviceName || rate.serviceType || 'FedEx Service';
  if (rate.serviceDescription?.names?.length > 0) {
    const mediumName = rate.serviceDescription.names.find((n: any) => n.type === 'medium');
    serviceName = mediumName?.value ?? rate.serviceDescription.names[0]?.value ?? serviceName;
  }

  return {
    type: serviceName,
    expectedDelivery: "10-14 days Cost-effective shipping",
    cost: `$${totalCharge.toFixed(2)}`,
    id: `fedex-${rate.serviceType || rate.serviceDescription?.code || index}`,
  };
};

const mapUpsRate = (rate: any, index: number): ShippingService => {
  const totalPrice = (rate.price || 0) + (rate.fuelSurcharge || 0);
  return {
    type: rate.serviceType || 'UPS Service',
    expectedDelivery: rate.date || 'Delivery date unavailable',
    cost: `$${totalPrice.toFixed(2)}`,
    id: `ups-${rate.serviceType || index}`,
  };
};

const mapDhlRate = (rate: any, index: number): ShippingService => {
  const totalPrice = (rate.price || 0) + (rate.fuelSurcharge || 0);
  return {
    type: rate.serviceType || 'DHL Service',
    expectedDelivery: rate.date || 'Delivery date unavailable',
    cost: `$${totalPrice.toFixed(2)}`,
    id: `dhl-${rate.serviceType || index}`,
  };
};

const ArrangeTransport: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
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

  // Package state
  const [packages, setPackages] = useState<Package[]>([]);
  const [orderData, setOrderData] = useState<OrderData | null>(null);

  // Provider selection state
  const [selectedProvider, setSelectedProvider] = useState<string>('');
  const [selectedService, setSelectedService] = useState<ShippingService | null>(null);

  // Rates state
  const [fedExServices, setFedExServices] = useState<ShippingService[]>([]);
  const [upsServices, setUpsServices] = useState<ShippingService[]>([]);
  const [dhlServices, setDhlServices] = useState<ShippingService[]>([]);
  const [fedExRatesData, setFedExRatesData] = useState<any[]>([]); // Store original FedEx rate data

  // Loading states
  const [loadingRates, setLoadingRates] = useState(false);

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
          setPickupAddress(formatAddressLabel(order.pickupAddress));
        }

        // Map delivery address
        if (order.deliveryAddress) {
          setDeliveryAddress(formatAddressLabel(order.deliveryAddress));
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
              quantity: pkg.remainingBoxCount || 0,
              unit: pkg.unit || pkg.dimensionUnit || 'IN',
              packageIndex: index,
              remainingBoxCount: pkg.remainingBoxCount || 0,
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

  // Check pickup availability
  const [checkPickupAvailability, { loading: checkingAvailability }] = useLazyQuery(
    CHECK_PICKUP_AVAILABILITY,
    {
      onCompleted: (data) => {
        if (!data?.checkPickupAvailability?.success) {
          toast.error(data?.checkPickupAvailability?.message || 'Failed to check pickup availability');
          return;
        }

        const result = data.checkPickupAvailability.data;
        
        // Show success message if date/time is available
        if (result.available && result.requestedDateAvailable) {
          toast.success('Pickup date and time are available');
        }
        
        // Handle if requested date/time is not available
        if (!result.requestedDateAvailable && result.suggestedTimes?.length > 0) {
          const suggested = result.suggestedTimes[0];
          if (suggested.pickupDate) {
            setPickupDate(new Date(suggested.pickupDate));
          }
          if (suggested.readyTime) {
            setFromTime(new Date(`2000-01-01T${suggested.readyTime}`));
          }
          if (suggested.closeTime) {
            setToTime(new Date(`2000-01-01T${suggested.closeTime}`));
          }
          toast.error('Requested date/time not available. Updated with suggested times.');
        }
        
        // Show alerts if any
        if (result.alerts?.length > 0) {
          result.alerts.forEach((alert: string) => toast.error(alert));
        }
      },
      onError: (error) => {
        console.error('Error checking pickup availability:', error);
        toast.error('Failed to check pickup availability');
      },
    }
  );

  // Get rates
  const [getRates, { loading: loadingGetRates }] = useLazyQuery(GET_RATES, {
    onCompleted: (data) => {
      if (!data?.getRates?.success || !data?.getRates?.data) {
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

  // Address options from order data
  const pickupAddressOptions: AddressOption[] = useMemo(() => {
    if (!orderData?.pickupAddress) return [];
    const label = formatAddressLabel(orderData.pickupAddress);
    return [
      {
        id: 1,
        name: 'pickup',
        label: label.length > ADDRESS_LABEL_MAX_LENGTH 
          ? `${label.substring(0, ADDRESS_TRUNCATE_LENGTH)}...` 
          : label,
        address: label,
      },
    ];
  }, [orderData?.pickupAddress]);

  const deliveryAddressOptions: AddressOption[] = useMemo(() => {
    if (!orderData?.deliveryAddress) return [];
    const label = formatAddressLabel(orderData.deliveryAddress);
    return [
      {
        id: 1,
        name: 'delivery',
        label: label.length > ADDRESS_LABEL_MAX_LENGTH 
          ? `${label.substring(0, ADDRESS_TRUNCATE_LENGTH)}...` 
          : label,
        address: label,
      },
    ];
  }, [orderData?.deliveryAddress]);

  // Check pickup availability when ALL date/time fields are set (with debounce)
  useEffect(() => {
    // Only check if we have ALL required fields: pickup date, ready time, AND close time
    if (!pickupDate || !fromTime || !toTime) return;

    // Get poId from orderData first, fallback to searchParams
    const finalPoId = orderData?.ppdPo?.poId || poId;
    
    // Validate poId
    if (!finalPoId?.trim()) {
      console.error('poId is missing or empty');
      return;
    }

    // Debounce the API call
    const timeoutId = setTimeout(() => {
      try {
        checkPickupAvailability({
          variables: {
            input: {
              poId: finalPoId.trim(),
              pickupDate: formatDateForAPI(pickupDate),
              readyTime: formatTimeForAPI(fromTime),
              closeTime: formatTimeForAPI(toTime),
              serviceType: DEFAULT_SERVICE_TYPE,
            },
          },
        });
      } catch (error) {
        console.error('Error formatting date/time for pickup availability check:', error);
        toast.error('Error formatting date/time. Please try again.');
      }
    }, DEBOUNCE_DELAY);

    return () => clearTimeout(timeoutId);
  }, [pickupDate, fromTime, toTime, poId, orderData?.ppdPo?.poId, checkPickupAvailability]);



  // Package quantity handlers
  const handleQuantityChange = useCallback((packageId: string, delta: number) => {
    setPackages((prev) =>
      prev.map((pkg) => {
        if (pkg.id !== packageId) return pkg;
        const newQuantity = pkg.quantity + delta;
        const maxQuantity = pkg.remainingBoxCount || pkg.quantity;
        return {
          ...pkg,
          quantity: Math.max(0, Math.min(newQuantity, maxQuantity)),
        };
      })
    );
  }, []);

  // Create pickup mutation
  const [createPickup, { loading: creatingPickup }] = useMutation(CREATE_PICKUP_DATE, {
    onCompleted: (data) => {
      if (data?.createPickup?.success) {
        toast.success('Pickup created successfully');
        window.location.href = `/app/active-order/arrange-transport/confirm-booking?poId=${poId}`;
      } else {
        toast.error(data?.createPickup?.message || 'Failed to create pickup');
      }
    },
    onError: (error) => {
      console.error('Error creating pickup:', error);
      toast.error('Failed to create pickup');
    },
  });

  // Provider selection handlers
  const handleProviderSelect = useCallback(async (provider: string, service: ShippingService) => {
    setSelectedProvider(provider);
    setSelectedService(service);

    // If FedEx is selected, call createPickup API
    if (provider === 'FedEx') {
      // Get poId from orderData first, fallback to searchParams
      const finalPoId = orderData?.ppdPo?.poId || poId;
      
      if (!finalPoId?.trim()) {
        toast.error('Order ID is missing');
        return;
      }

      if (!pickupDate) {
        toast.error('Please select a pickup date');
        return;
      }

      if (!fromTime || !toTime) {
        toast.error('Please select ready time and close time');
        return;
      }

      // Find the corresponding original FedEx rate to get totalNetFedExCharge
      const serviceIndex = fedExServices.findIndex(s => s.id === service.id);
      let totalNetFedExCharge = 0;
      
      if (serviceIndex >= 0 && fedExRatesData[serviceIndex]) {
        const rate = fedExRatesData[serviceIndex];
        if (rate.ratedShipmentDetails?.length > 0) {
          const accountRate = rate.ratedShipmentDetails.find(
            (detail: any) => detail.rateType === 'ACCOUNT'
          );
          totalNetFedExCharge = accountRate?.totalNetFedExCharge ?? rate.ratedShipmentDetails[0]?.totalNetFedExCharge ?? 0;
        }
      }

      // Format dates and times for API
      const formattedPickupDate = formatDateForAPI(pickupDate);
      const formattedReadyTime = formatTimeForAPI(fromTime);
      const formattedCloseTime = formatTimeForAPI(toTime);

      try {
        // Call createPickup API
        const { data: pickupData } = await createPickup({
          variables: {
            input: {
              poId: finalPoId.trim(),
              pickupDate: formattedPickupDate,
              readyTime: formattedReadyTime,
              closeTime: formattedCloseTime,
              remarks: note || null,
              serviceType: 'FEDEX_GROUND',
            },
          },
        });

        // Prepare data to save in localStorage
        const pickupDataToStore = {
          poId: finalPoId.trim(),
          pickupDate: formattedPickupDate,
          readyTime: formattedReadyTime,
          closeTime: formattedCloseTime,
          notes: note || null,
          totalNetFedExCharge: totalNetFedExCharge,
          serviceType: 'FEDEX_GROUND',
          pickupConfirmationCode: pickupData?.createPickup?.data?.pickupConfirmationCode || null,
          location: pickupData?.createPickup?.data?.location || null,
        };

        // Save to localStorage
        const storageKey = `fedexPickupData_${finalPoId.trim()}`;
        localStorage.setItem(storageKey, JSON.stringify(pickupDataToStore));

        // Also save with a generic key for easy access
        localStorage.setItem('lastFedexPickupData', JSON.stringify(pickupDataToStore));

        console.log('Pickup data saved to localStorage:', pickupDataToStore);
       
      } catch (error) {
        console.error('Error in handleProviderSelect:', error);
        // Error is already handled by mutation onError
      }
    }
  }, [orderData?.ppdPo?.poId, poId, pickupDate, fromTime, toTime, note, fedExServices, fedExRatesData, createPickup]);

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

    if (!pickupDate) {
      toast.error('Please select a pickup date');
      return;
    }

    // Build packageQuantities array
    const packageQuantities = packages
      .filter((pkg) => pkg.quantity > 0)
      .map((pkg) => ({
        packageIndex: pkg.packageIndex ?? 0,
        requestedBoxCount: pkg.quantity,
      }));

    if (packageQuantities.length === 0) {
      toast.error('Please select at least one package');
      return;
    }

    setLoadingRates(true);

    try {
      getRates({
        variables: {
          input: {
            poId: finalPoId.trim(),
            estimatedPickupDate: formatDateForAPI(pickupDate),
            serviceType: extractServiceTypeArray(orderData?.serviceType),
            sortBy: 'cost',
            packageQuantities,
          },
        },
      });
    } catch (error) {
      console.error('Error formatting data for get rates:', error);
      toast.error('Error formatting data. Please try again.');
      setLoadingRates(false);
    }
  }, [orderData?.ppdPo?.poId, orderData?.serviceType, poId, pickupDate, packages, getRates]);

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
  const pickupDate = localStorage.getItem('pickupDate');
  if (pickupDate) {
    setPickupDate(new Date(pickupDate));
  }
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
  const isLoading = loadingRates || loadingGetRates || checkingAvailability;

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
              <div className={styles.addressContent}>
                <span className={styles.addressText}>
                  {pickupAddressOptions[0]?.label || 'Firm Name 58 Eastport Manor Road Ju...'}
                </span>
                <ChevronDown size={16} className={styles.chevronIcon} />
              </div>
            </div>
            <div className={styles.addressDivider}></div>
            <div className={styles.addressSection}>
              <div className={styles.addressTitle}>Delivery Details</div>
              <div className={styles.addressContent}>
                <span className={styles.addressText}>
                  {deliveryAddressOptions[0]?.label || 'Firm Name 58 Eastport Manor Road Juleau Uni...'}
                </span>
                <ChevronDown size={16} className={styles.chevronIcon} />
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
                  min={0}
                />
              </div>
              ))
            )}
          </div>
          <button
            type="button"
            onClick={handleGetQuotes}
            className={styles.getQuotesButton}
            disabled={isLoading}
          >
            {isLoading ? 'Loading rates...' : 'Get quotes'}
          </button>
        </section>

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

