'use client';

import React, { useState, useMemo, useEffect } from 'react';
import moment from 'moment';
import { useMutation } from '@apollo/client';
import toast from 'react-hot-toast';
import FEDEX from '../../assets/third-party/fedex.png';
import CROSS_ICON from '../../assets/third-party/cross.png';
import styles from './third-party-logistics-accordion.module.css';
import arrangeTransportStyles from '../third-party-flow/ArrangeTransport.module.css';
import { ChevronDown, Info } from 'lucide-react';
import { CANCEL_ORDER, CANCEL_PICKUP, RESCHEDULE_PICKUP } from '../../graphql/queries/new-rfq/third-party';
import { PackageDimensionRows, PackageDimensionsShape } from '@wtx/shared/ui';
import DatePickerField from '../third-party-flow/DatePickerField';
import TimePickerField from '../third-party-flow/TimePickerField';

// Constants for localStorage keys
const LOCAL_STORAGE_KEYS = {
  LAST_FEDEX_PICKUP: 'lastFedexPickupData',
  PICKUP_DATA: (poId: string) => `pickupData_${poId}`,
  FEDEX_PICKUP_DATA: (poId: string) => `fedexPickupData_${poId}`,
} as const;

// Helper to safely parse localStorage data
const parseLocalStorageData = (key: string): any => {
  if (typeof window === 'undefined') return null;
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
};

// Helper to get pickup data from localStorage with fallback chain
const getPickupDataFromStorage = (poId: string) => {
  const keys = [
    LOCAL_STORAGE_KEYS.LAST_FEDEX_PICKUP,
    ...(poId ? [LOCAL_STORAGE_KEYS.PICKUP_DATA(poId), LOCAL_STORAGE_KEYS.FEDEX_PICKUP_DATA(poId)] : []),
  ];
  
  for (const key of keys) {
    const data = parseLocalStorageData(key);
    if (data) return data;
  }
  return null;
};

interface ThirdPartyLogisticsAccordionProps {
  orderData?: any;
  currentStatus?: string;
  tradeDocsSections?: React.ReactNode[];
}

export default function ThirdPartyLogisticsAccordion({
  orderData,
  currentStatus,
  tradeDocsSections,
}: ThirdPartyLogisticsAccordionProps) {
  const hasRemainingBoxes = Number(orderData?.remainingBoxes || 0) > 0;
  // State for shipment cards accordion (multiple services)
  const [expandedShipments, setExpandedShipments] = useState<Record<number, boolean>>({
    0: !hasRemainingBoxes, // Keep partial-shipment lists collapsed by default
  });

  // State for packages within each shipment
  const [expandedPackages, setExpandedPackages] = useState<Record<string, boolean>>({
    '0-0': true, // First package of first shipment expanded by default
  });

  // State for addresses
  const [expandedPickup, setExpandedPickup] = useState<Record<number, boolean>>({});
  const [expandedDelivery, setExpandedDelivery] = useState<Record<number, boolean>>({});

  // State for action dropdown
  const [openActionDropdown, setOpenActionDropdown] = useState<Record<number, boolean>>({});

  // State for reschedule form (inline in collapsible)
  const [showRescheduleForm, setShowRescheduleForm] = useState<Record<number, boolean>>({});
  const [newPickupDate, setNewPickupDate] = useState<Date | null>(null);
  const [newFromTime, setNewFromTime] = useState<Date | null>(null);
  const [newToTime, setNewToTime] = useState<Date | null>(null);
  const [rescheduleNote, setRescheduleNote] = useState('');

  // Mutations
  const [cancelOrder, { loading: cancelOrderLoading }] = useMutation(CANCEL_ORDER);
  const [cancelPickup, { loading: cancelPickupLoading }] = useMutation(CANCEL_PICKUP);
  const [reschedulePickup, { loading: rescheduleLoading }] = useMutation(RESCHEDULE_PICKUP);

  // Get shipment data - could be from deliveryData or create from packageDimensions
  const shipments = useMemo(() => {
    const fedexTranxOrders = Array.isArray(orderData?.fedexTranxOrder)
      ? orderData.fedexTranxOrder
      : [];

    if (fedexTranxOrders.length > 0) {
      return fedexTranxOrders.map((childOrder: any, index: number) => {
        const childDeliveryData = Array.isArray(childOrder?.deliveryData)
          ? childOrder.deliveryData
          : [];
        const firstDelivery = childDeliveryData[0] || null;
        // FedEx child orders split each original package into its own delivery entry,
        // but that entry's PackageDimesions carries no packageType or real dimensions.
        // deliveryData[i] and splitPackageAllocations[i] are written together by the
        // same save call, so they line up positionally WITHIN this one child order —
        // but a purchase order can have several fedexTranxOrder children, each
        // covering a different subset/order of the original packages, so we must key
        // off allocation.packageIndex (the real index into the order-level
        // packageDimensions) rather than assuming deliveryIndex === packageIndex.
        const splitAllocations = Array.isArray(childOrder?.fedexShipmentSaves)
          ? childOrder.fedexShipmentSaves.flatMap((save: any) =>
              Array.isArray(save?.splitPackageAllocations) ? save.splitPackageAllocations : []
            )
          : [];
        const packageDimensions = childDeliveryData.length > 0
          ? childDeliveryData
              .map((delivery: any, deliveryIndex: number) => {
                const dims = delivery?.PackageDimesions;
                if (!dims) return null;
                const allocation = splitAllocations[deliveryIndex];
                // allocation.packageType has been observed unreliable for some child
                // orders (e.g. every entry coming back as "Box") — trust it only for
                // the index, and always resolve the actual type from the order-level
                // packageDimensions, which has been consistently correct.
                const packageIndex = allocation?.packageIndex ?? deliveryIndex;
                const canonicalPkg = orderData?.packageDimensions?.[packageIndex];
                const packageType =
                  canonicalPkg?.packageType || dims?.packageType || allocation?.packageType;
                if (!packageType) return dims;
                // The FedEx delivery's own PackageDimesions only reliably carries
                // length/weight/boxCount — width/height/diameter come back null there.
                // Prefer packageDetails (per-unit list, fully populated incl. diameter)
                // over packageDimensions (leaner — no nested *Dimensions sub-objects,
                // no diameter at all in some responses) as the source to borrow from.
                const basePkg =
                  (Array.isArray(orderData?.packageDetails)
                    ? orderData.packageDetails.find(
                        (p: any) => p?.packageType === packageType
                      )
                    : undefined) ||
                  canonicalPkg;
                const nestedDimsKey =
                  packageType === 'Bag' ? 'bagDimensions' :
                  packageType === 'Barrel' ? 'barrelDimensions' :
                  packageType === 'Container' ? 'containerDimensions' :
                  packageType === 'Box' ? 'boxDimensions' :
                  null;
                // The nested dims object's numberOfBoxes/numberOfBags/etc. reflects the
                // TOTAL original quantity for that package type across the whole order,
                // not what this specific FedEx delivery carries — PackageDimensionRows'
                // count falls back to boxCount only when that field is nullish, so it
                // must be excluded here or it silently overrides this delivery's own
                // (correct) boxCount with the order-wide total.
                const countFieldKey =
                  packageType === 'Bag' ? 'numberOfBags' :
                  packageType === 'Barrel' ? 'numberOfBarrels' :
                  packageType === 'Container' ? 'numberOfContainers' :
                  packageType === 'Box' ? 'numberOfBoxes' :
                  null;
                return {
                  ...dims,
                  packageType,
                  ...(nestedDimsKey && basePkg?.[nestedDimsKey]
                    ? {
                        [nestedDimsKey]: {
                          ...basePkg[nestedDimsKey],
                          ...(countFieldKey ? { [countFieldKey]: undefined } : {}),
                        },
                      }
                    : {}),
                };
              })
              .filter(Boolean)
          : Array.isArray(childOrder?.packageDimensions)
            ? childOrder.packageDimensions.filter(Boolean).map((pkg: any) => {
                // This child's own deliveryData isn't populated yet — packageDimensions
                // here is a snapshot taken at split time, and its boxCount reflects the
                // ORIGINAL/total quantity for that package type, not the amount actually
                // allocated to this specific child. Override it from this child's own
                // splitPackageAllocations (matched by packageType) so the count shown
                // matches what was actually selected for this shipment.
                const allocation = splitAllocations.find(
                  (a: any) => a?.packageType === pkg?.packageType
                );
                return allocation?.boxCount != null
                  ? { ...pkg, boxCount: allocation.boxCount }
                  : pkg;
              })
            : [];

        return {
          id: childOrder?.id || childOrder?.childPoId || childOrder?.poId || index,
          serviceType:
            childOrder?.thirdPartyServiceType ||
            childOrder?.serviceType ||
            firstDelivery?.serviceType ||
            firstDelivery?.thirdPartyServiceType ||
            orderData?.thirdPartyServiceType ||
            orderData?.serviceType ||
            'FedEx Express',
          thirdPartyServiceType:
            childOrder?.thirdPartyServiceType ||
            firstDelivery?.thirdPartyServiceType ||
            childOrder?.serviceType ||
            orderData?.thirdPartyServiceType,
          packageDimensions,
          deliveryItems: childDeliveryData,
          deliveryAddress:
            firstDelivery?.deliveryAddress ||
            childOrder?.deliveryAddress ||
            orderData?.deliveryAddress,
          masterTrackingNumber:
            firstDelivery?.masterTrackingNumber || childOrder?.masterTrackingNumber,
          trackingNumber: firstDelivery?.trackingNumber || childOrder?.trackingNumber,
          labelData: firstDelivery?.labelData || childOrder?.labelData,
          packageIndex: firstDelivery?.packageIndex,
          shippedBoxCount: firstDelivery?.shippedBoxCount,
          packageBoxCount: firstDelivery?.packageBoxCount,
          packageAllocatedBoxCount: firstDelivery?.packageAllocatedBoxCount,
          packageRemainingBoxCount: firstDelivery?.packageRemainingBoxCount,
          boxType: firstDelivery?.boxType,
          assignLabel: firstDelivery?.assignLabel,
          dispatchDate: firstDelivery?.dispatchDate || childOrder?.dispatchDate,
          expectedPickupTime:
            firstDelivery?.expectedPickupTime || childOrder?.expectedPickupTime,
          contactNumber: firstDelivery?.contactNumber || childOrder?.contactNumber,
          orderNumber:
            childOrder?.childPoId ||
            childOrder?.poId ||
            childOrder?.id ||
            firstDelivery?.orderNumber ||
            orderData?.id ||
            orderData?.poId,
          payment: firstDelivery?.payment || childOrder?.payment,
          pickupDate:
            childOrder?.pickupDate ||
            childOrder?.pickupAddress?.pickupDate ||
            orderData?.pickupDate ||
            orderData?.pickupAddress?.pickupDate,
          pickupAddress: childOrder?.pickupAddress || orderData?.pickupAddress,
          buyer: childOrder?.buyer || orderData?.buyer,
          seller: childOrder?.seller || orderData?.seller,
          // Root-level field on each fedexTranxOrder entry — undefined for
          // orders that don't carry it, which correctly keeps Pay Now/Cancel
          // Pickup hidden for those rather than showing them by accident.
          isPaymentDone: childOrder?.isPaymentDone,
          childOrderId: childOrder?.id || childOrder?.childPoId || childOrder?.poId,
        };
      });
    }

    // If deliveryData exists, use it (multiple shipments)
    if (orderData?.deliveryData && Array.isArray(orderData.deliveryData) && orderData.deliveryData.length > 0) {
      return orderData.deliveryData.map((delivery: any, index: number) => ({
        id: index,
        // Map all fields from delivery data except pickupAddress (which comes from orderData)
        serviceType: delivery.serviceType || delivery.thirdPartyServiceType || 'FedEx Express',
        thirdPartyServiceType: delivery.thirdPartyServiceType,
        packageDimensions: delivery.PackageDimesions ? [delivery.PackageDimesions] : [],
        deliveryAddress: delivery.deliveryAddress,
        masterTrackingNumber: delivery.masterTrackingNumber,
        trackingNumber: delivery.trackingNumber,
        labelData: delivery.labelData,
        packageIndex: delivery.packageIndex,
        shippedBoxCount: delivery.shippedBoxCount,
        packageBoxCount: delivery.packageBoxCount,
        packageAllocatedBoxCount: delivery.packageAllocatedBoxCount,
        packageRemainingBoxCount: delivery.packageRemainingBoxCount,
        boxType: delivery.boxType,
        assignLabel: delivery.assignLabel,
        dispatchDate: delivery.dispatchDate,
        expectedPickupTime: delivery.expectedPickupTime,
        contactNumber: delivery.contactNumber,
        orderNumber: delivery.orderNumber,
        payment: delivery.payment,
        deliveryItems: [delivery],
        // Pickup date comes from orderData, not delivery data
        pickupDate: orderData.pickupDate || orderData.pickupAddress?.pickupDate,
        pickupAddress: orderData?.pickupAddress,
      }));
    }
    
    // Otherwise, create a single shipment from packageDimensions
    if (orderData?.packageDimensions && orderData.packageDimensions.length > 0) {
      return [{
        id: 0,
        serviceType: orderData.thirdPartyServiceType || orderData.serviceType || 'FedEx Express',
        thirdPartyServiceType: orderData.thirdPartyServiceType,
        packageDimensions: orderData.packageDimensions,
        deliveryAddress: orderData.deliveryAddress,
        masterTrackingNumber: orderData.masterTrackingNumber,
        trackingNumber: orderData.trackingNumber,
        labelData: orderData.labelData,
        pickupDate: orderData.pickupDate || orderData.pickupAddress?.pickupDate,
        pickupAddress: orderData?.pickupAddress,
        deliveryItems: [],
      }];
    }
    
    return [];
  }, [orderData]);

  // Get pickup address (shared across shipments)
  const pickupAddress = orderData?.pickupAddress;

  // Get currency
  const currency = useMemo(() => {
    return orderData?.currency || 'USD';
  }, [orderData]);

  // Calculate payment breakdown (shared across shipments)
  const paymentBreakdown = useMemo(() => {
    // If deliveryData exists, calculate from payment amounts
    if (orderData?.deliveryData && Array.isArray(orderData.deliveryData) && orderData.deliveryData.length > 0) {
      const totalAmount = orderData.deliveryData.reduce((sum: number, delivery: any) => {
        return sum + (delivery.payment?.amount || 0);
      }, 0);
      const itemSubtotal = totalAmount || orderData?.subTotal || 0;
      const platformFee = orderData?.paymentFees || 0;
      const trackerFee = orderData?.trackerFee || 0;
      const subTotal = itemSubtotal + platformFee;
      const total = subTotal + (trackerFee || 0);

      return {
        itemSubtotal,
        platformFee,
        trackerFee,
        subTotal,
        total: total || subTotal,
      };
    }
    
    // Otherwise use orderData values
    const itemSubtotal = orderData?.subTotal || 0;
    const platformFee = orderData?.paymentFees || 0;
    const trackerFee = orderData?.trackerFee || 0;
    const subTotal = itemSubtotal + platformFee;
    const total = subTotal + (trackerFee || 0);

    return {
      itemSubtotal,
      platformFee,
      trackerFee,
      subTotal,
      total: total || subTotal,
    };
  }, [orderData]);

  // Format currency
  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  // Toggle shipment expansion
  const toggleShipment = (shipmentIndex: number) => {
    setExpandedShipments((prev) => ({
      ...prev,
      [shipmentIndex]: !prev[shipmentIndex],
    }));
  };

  // Toggle package expansion
  const togglePackage = (shipmentIndex: number, packageIndex: number) => {
    const key = `${shipmentIndex}-${packageIndex}`;
    setExpandedPackages((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // Toggle pickup address
  const togglePickup = (shipmentIndex: number) => {
    setExpandedPickup((prev) => ({
      ...prev,
      [shipmentIndex]: !prev[shipmentIndex],
    }));
  };

  // Toggle delivery address
  const toggleDelivery = (shipmentIndex: number) => {
    setExpandedDelivery((prev) => ({
      ...prev,
      [shipmentIndex]: !prev[shipmentIndex],
    }));
  };

  // Toggle action dropdown
  const toggleActionDropdown = (shipmentIndex: number, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }
    setOpenActionDropdown((prev) => ({
      ...prev,
      [shipmentIndex]: !prev[shipmentIndex],
    }));
  };

  // Handle action option clicks
  const handleActionOptionClick = async (shipmentIndex: number, action: string) => {
    setOpenActionDropdown((prev) => ({
      ...prev,
      [shipmentIndex]: false,
    }));

    try {
      if (action === 'payNow') {
        const ppdPoId = orderData?.ppdPo?.poId || orderData?.poId || orderData?.id || null;
        if (!ppdPoId) {
          toast.error('Order ID is missing');
          return;
        }
        window.location.href = `/app/active-order/arrange-transport?ppdPoId=${ppdPoId}`;
        return;
      }
      if (action === 'cancelOrder') {
        const currentShipment = shipments[shipmentIndex];

        if (currentShipment?.isPaymentDone === false) {
          // Payment hasn't been made yet for this FedEx child order — there's no
          // paid order to cancel via cancelOrder, so cancel the pickup request instead.
          const fedexChildId = currentShipment?.childOrderId || null;
          const mainOrderId = orderData?.id || orderData?.poId || orderData?.ppdPo?.poId || null;
          const pickupDate = currentShipment?.pickupDate || orderData?.pickupDate || orderData?.pickupAddress?.pickupDate || null;
          // Get pickupConfirmationCode from order data first, fallback to localStorage
          let pickupConfirmationCode = orderData?.pickupConfirmationCode || null;
          if (!pickupConfirmationCode && fedexChildId) {
            const pickupData = getPickupDataFromStorage(fedexChildId);
            pickupConfirmationCode = pickupData?.pickupConfirmationCode || null;
          }

          if (!fedexChildId) {
            toast.error('Order ID is missing');
            return;
          }

          const toastId = toast.loading('Cancelling pickup...');

          const { data } = await cancelPickup({
            variables: {
              input: {
                mainOrderId,
                poId: fedexChildId,
                pickupDate: normalizeDateForAPI(pickupDate),
                pickupConfirmationCode,
              },
            },
          });

          if (data?.cancelPickup?.success) {
            toast.dismiss(toastId);
            const message = data.cancelPickup.message || 'Pickup cancelled successfully';
            const cancellationFee = data.cancelPickup.cancellationFee;

            if (cancellationFee) {
              toast.success(`${message}. Cancellation fee: ${cancellationFee}`);
            } else {
              toast.success(message);
            }
            window.location.reload();
          } else {
            toast.dismiss(toastId);
            toast.error(data?.cancelPickup?.message || 'Failed to cancel pickup');
          }
          return;
        }

        const poId = orderData?.ppdPo?.poId || orderData?.poId || null;
        const storedPickupData = poId ? getPickupDataFromStorage(poId) : null;
        const orderId = orderData?.childPoId || storedPickupData?.childPoId || orderData?.id || null;

        if (!orderId) {
          toast.error('Order ID is missing');
          return;
        }

        const toastId = toast.loading('Cancelling order...');

        const { data } = await cancelOrder({
          variables: {
            orderId: orderId,
          },
        });

        if (data?.cancelOrder?.success) {
          toast.dismiss(toastId);
          toast.success(data.cancelOrder.message || 'Order cancelled successfully');
          // Optionally refresh the page or update the UI
          window.location.reload();
        } else {
          toast.dismiss(toastId);
          toast.error(data?.cancelOrder?.message || 'Failed to cancel order');
        }
      } else if (action === 'reschedule') {
        // Ensure accordion is expanded when showing reschedule form
        setExpandedShipments((prev) => ({
          ...prev,
          [shipmentIndex]: true,
        }));
        // Toggle reschedule form for this shipment
        setShowRescheduleForm((prev) => ({
          ...prev,
          [shipmentIndex]: !prev[shipmentIndex],
        }));
        // Initialize with current pickup date/time if available
        const currentShipment = shipments[shipmentIndex];
        if (currentShipment?.pickupDate) {
          setNewPickupDate(new Date(currentShipment.pickupDate));
        }
        if (currentShipment?.expectedPickupTime) {
          // Parse expectedPickupTime if it's in format like "2PM - 9PM"
          const timeMatch = currentShipment.expectedPickupTime.match(/(\d+)(AM|PM)/);
          if (timeMatch) {
            const hour = parseInt(timeMatch[1]);
            const ampm = timeMatch[2];
            const hour24 = ampm === 'PM' && hour !== 12 ? hour + 12 : ampm === 'AM' && hour === 12 ? 0 : hour;
            setNewFromTime(new Date(`2000-01-01T${String(hour24).padStart(2, '0')}:00`));
            setNewToTime(new Date(`2000-01-01T${String(hour24 + 7).padStart(2, '0')}:00`));
          }
        }
      }
    } catch (error: any) {
      console.error(`Error in ${action}:`, error);
      toast.error(error?.message || `Failed to ${action}`);
    }
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      // Check if click is outside any action dropdown
      if (!target.closest('[data-action-dropdown]')) {
        setOpenActionDropdown({});
      }
    };

    if (Object.values(openActionDropdown).some(Boolean)) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [openActionDropdown]);

  // Format pickup date
  const formatPickupDate = (date: string | undefined) => {
    if (!date) return 'N/A';
    return moment(date).format('DD MMM YYYY');
  };

  // Calculate total boxes for a shipment
  const getTotalBoxes = (packageDimensions: any[]) => {
    return packageDimensions.reduce(
      (sum: number, pkg: any) => sum + (pkg.boxCount || 0),
      0
    );
  };

  // Format address
  const formatAddress = (address: any) => {
    if (!address) return 'N/A';
    const parts = [
      address.addressLine1,
      address.addressLine2,
      address.city,
      address.state,
      address.country,
      address.postalCode || address.zipCode || address.pincode,
    ].filter(Boolean);
    return parts.join(', ') || 'N/A';
  };

  // Get payment date
  const paymentDate = useMemo(() => {
    if (!orderData?.updatedAt) return null;
    return moment(orderData.updatedAt).format('YYYY-MM-DD HH:mm:ss');
  }, [orderData?.updatedAt]);

  // Format dispatch date
  const formatDispatchDate = (date: string | undefined) => {
    if (!date) return 'N/A';
    return moment(date).format('DD MMM YYYY');
  };

  // Format expected pickup time
  const formatExpectedPickupTime = (time: string | undefined) => {
    if (!time) return 'N/A';
    // If time is already formatted (e.g., "2PM - 9PM"), return as is
    if (time.includes('PM') || time.includes('AM')) return time;
    // Otherwise try to format it
    return time;
  };

  // Format date for API (DDMMYY format)
  const formatDateForAPI = (date: Date): string => {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = String(date.getFullYear()).slice(-2);
    return `${day}${month}${year}`;
  };

  const normalizeDateForAPI = (dateValue?: string | null): string | null => {
    if (!dateValue) return null;
    if (/^\d{6}$/.test(dateValue)) return dateValue;

    const parsedDate = new Date(dateValue);
    if (Number.isNaN(parsedDate.getTime())) {
      return null;
    }

    return formatDateForAPI(parsedDate);
  };

  // Format time for API (HH:mm format)
  const formatTimeForAPI = (date: Date): string => {
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  };

  // Handle reschedule form close
  const handleCloseRescheduleForm = (shipmentIndex: number) => {
    setShowRescheduleForm((prev) => ({
      ...prev,
      [shipmentIndex]: false,
    }));
    setNewPickupDate(null);
    setNewFromTime(null);
    setNewToTime(null);
    setRescheduleNote('');
  };

  // Handle reschedule submit
  const handleRescheduleSubmit = async (shipmentIndex: number) => {

    const shipment = shipments[shipmentIndex];
    const poId = orderData?.ppdPo?.poId || orderData?.poId || orderData?.id || null;
    const oldPickupDate = orderData?.pickupDate || orderData?.pickupAddress?.pickupDate || null;
    // Get oldPickupConfirmationCode from order data first, fallback to localStorage
    let oldPickupConfirmationCode = orderData?.pickupConfirmationCode || null;
    if (!oldPickupConfirmationCode && poId) {
      const pickupData = getPickupDataFromStorage(poId);
      oldPickupConfirmationCode = pickupData?.pickupConfirmationCode || null;
    }
    const serviceType = shipment?.serviceType || shipment?.thirdPartyServiceType || null;

    if (!poId) {
      toast.error('Order ID is missing');
      return;
    }

    if (!newPickupDate) {
      toast.error('Please select a pickup date');
      return;
    }

    if (!newFromTime || !newToTime) {
      toast.error('Please select both from time and to time');
      return;
    }

    const toastId = toast.loading('Rescheduling pickup...');

    try {
      const { data } = await reschedulePickup({
        variables: {
          input: {
            poId: poId,
            remarks: rescheduleNote || null,
            serviceType: serviceType,
            oldPickupDate: normalizeDateForAPI(oldPickupDate),
            oldPickupConfirmationCode: oldPickupConfirmationCode,
            newReadyTime: formatTimeForAPI(newFromTime),
            newPickupDate: formatDateForAPI(newPickupDate),
            newCloseTime: formatTimeForAPI(newToTime),
          },
        },
      });

      console.log('reschedulePickup response:', data?.reschedulePickup);

      if (data?.reschedulePickup?.success) {
        toast.dismiss(toastId);
        toast.success(data.reschedulePickup.message || 'Pickup rescheduled successfully');
        handleCloseRescheduleForm(shipmentIndex);
        // Optionally refresh the page or update the UI
        window.location.reload();
      } else {
        toast.dismiss(toastId);
        toast.error(data?.reschedulePickup?.message || 'Failed to reschedule pickup');
      }
    } catch (error: any) {
      toast.dismiss(toastId);
      console.error('Error rescheduling pickup:', error);
      toast.error(error?.message || 'Failed to reschedule pickup');
    }
  };

  // Get unique package types count from deliveryData
  const getPackageTypesCount = (deliveryData: any[]) => {
    if (!deliveryData || deliveryData.length === 0) return 0;
    // Count unique package types based on dimensions
    const uniqueTypes = new Set();
    deliveryData.forEach((delivery: any) => {
      const pkg = delivery.PackageDimesions;
      if (pkg) {
        const typeKey = `${pkg.length}x${pkg.width}x${pkg.height}`;
        uniqueTypes.add(typeKey);
      }
    });
    return uniqueTypes.size;
  };

  // Get tracking URL
  const getTrackingUrl = (shipment: any) => {
    if (shipment.masterTrackingNumber) {
      return `https://www.fedex.com/fedextrack/?trknbr=${shipment.masterTrackingNumber}`;
    }
    if (shipment.trackingNumber) {
      return `https://www.fedex.com/fedextrack/?trknbr=${shipment.trackingNumber}`;
    }
    return null;
  };

  // Check if status is IN_TRANSIT or DELIVERED
  const isInTransit = currentStatus === 'IN_TRANSIT';
  const isDelivered = currentStatus === 'DELIVERED';
  const shouldShowOrderDetails = isInTransit || isDelivered;

  if (!orderData || shipments.length === 0) return null;

  return (
    <div className={styles.container}>
      {/* Static Header */}
      {!hasRemainingBoxes && (
        <div className={styles.header}>
          <p className={styles.headerText}>All boxes are ready for transport</p>
        </div>
      )}

      {/* Shipment Accordion Items */}
      <div className={styles.shipmentsList}>
        {shipments.map((shipment: any, shipmentIndex: number) => {
          const isShipmentExpanded = expandedShipments[shipmentIndex] || false;
          const totalBoxes = getTotalBoxes(shipment.packageDimensions);
          const shipmentPickupAddress = shipment.pickupAddress || pickupAddress;
          const serviceTypeLabel = shipment.serviceType === 'FEDEX_GROUND' 
            ? '7-10 days Cost-effective shipping'
            : shipment.serviceType;

          return (
            <div key={shipment.id} className={styles.shipmentCard}>
              {/* Shipment Header (Accordion Toggle) */}
              <button
                className={styles.shipmentHeader}
                onClick={() => toggleShipment(shipmentIndex)}
              >
                <div className={styles.carrierLeft}>
                  <div className={styles.logoContainer}>
                    <img
                      src={FEDEX.src}
                      alt="FedEx"
                      className={styles.logoImage}
                    />
                  </div>
                  <div className={styles.carrierInfo}>
                    <div className={styles.carrierName}>FedEx Express</div>
                    {serviceTypeLabel && serviceTypeLabel !== 'FedEx Express' && (
                      <div className={styles.serviceTypeLabel}>{serviceTypeLabel}</div>
                    )}
                    <div className={styles.shipmentInfo}>
                      <span className={styles.pickupDate}>
                        Pickup Date {formatPickupDate(shipment.pickupDate)}
                      </span>
                      <span className={styles.boxesCount}>{totalBoxes} Boxes</span>
                    </div>
                  </div>
                </div>
                <div className={styles.carrierActions}>
                  {(isInTransit || isDelivered )? (
                    <button 
                      className={styles.trackOrderButton}
                      onClick={(e) => {
                        e.stopPropagation();
                        const trackingUrl = getTrackingUrl(shipment);
                        if (trackingUrl) {
                          window.open(trackingUrl, '_blank');
                        } else {
                          toast.error('Tracking number not available');
                        }
                      }}
                    >
                      Track Order
                    </button>
                  ) : (
                    <div className={styles.actionDropdownWrapper} data-action-dropdown>
                      <button 
                        className={styles.actionButton}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleActionDropdown(shipmentIndex, e);
                        }}
                      >
                        Action
                        <ChevronDown 
                          size={16} 
                          className={`${styles.dropdownIcon} ${openActionDropdown[shipmentIndex] ? styles.dropdownIconOpen : ''}`}
                        />
                      </button>
                      {openActionDropdown[shipmentIndex] && (
                        <div className={styles.actionDropdownMenu}>
                          {shipment?.isPaymentDone === false && (
                            <button
                              className={styles.actionDropdownItem}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleActionOptionClick(shipmentIndex, 'payNow');
                              }}
                              disabled={cancelOrderLoading || cancelPickupLoading}
                            >
                              Pay Now
                            </button>
                          )}
                          <button
                            className={styles.actionDropdownItem}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleActionOptionClick(shipmentIndex, 'reschedule');
                            }}
                            disabled={cancelOrderLoading || cancelPickupLoading}
                          >
                            Re-schedule
                          </button>
                          {shipment?.isPaymentDone !== true && (
                            <button
                              className={styles.actionDropdownItem}
                              onClick={() => handleActionOptionClick(shipmentIndex, 'cancelOrder')}
                              disabled={cancelOrderLoading || cancelPickupLoading}
                            >
                              {(cancelOrderLoading || cancelPickupLoading) ? 'Cancelling...' : 'Cancel Order'}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                  <button 
                    className={styles.accordionChevron}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleShipment(shipmentIndex);
                    }}
                  >
                    <ChevronDown 
                      size={16} 
                      className={`${styles.chevronIcon} ${isShipmentExpanded ? styles.chevronIconExpanded : ''}`}
                    />
                  </button>
                </div>
              </button>

              {/* Shipment Content (Expanded) */}
              {isShipmentExpanded && (
                
                <div className={styles.shipmentContent}>
                  {/* Order Details Section - Show when IN_TRANSIT or DELIVERED */}
                  {shouldShowOrderDetails && (
                    <div className={styles.orderDetailsSection}>
                      <div className={styles.orderDetailsGrid}>
                        <div className={styles.orderDetailsLeft}>
                          <div className={styles.orderDetailRow}>
                            <span className={styles.orderDetailLabel}>Order Number:</span>
                            <span className={styles.orderDetailValue}>
                              {shipment.orderNumber || orderData?.id || 'N/A'}
                            </span>
                          </div>
                          <div className={styles.orderDetailRow}>
                            <span className={styles.orderDetailLabel}>Dispatch date:</span>
                            <span className={styles.orderDetailValue}>
                              {formatDispatchDate(shipment.dispatchDate)}
                            </span>
                          </div>
                          <div className={styles.orderDetailRow}>
                            <span className={styles.orderDetailLabel}>Expected Pickup time:</span>
                            <span className={styles.orderDetailValue}>
                              {formatExpectedPickupTime(shipment.expectedPickupTime)}
                            </span>
                          </div>
                        </div>
                        <div className={styles.orderDetailsRight}>
                          <div className={styles.orderDetailRow}>
                            <span className={styles.orderDetailLabel}>Service type:</span>
                            <span className={styles.orderDetailValue}>
                              {shipment.serviceType === 'FEDEX_GROUND' 
                                ? 'Ground' 
                                : shipment.serviceType === 'FEDEX_EXPRESS' || shipment.thirdPartyServiceType === 'EXPRESS' || shipment.serviceType === 'EXPRESS'
                                ? 'Express'
                                : shipment.serviceType || shipment.thirdPartyServiceType || 'Express'}
                            </span>
                          </div>
                          <div className={styles.orderDetailRow}>
                            <span className={styles.orderDetailLabel}>Contact Number:</span>
                            <span className={styles.orderDetailValue}>
                              {shipment.contactNumber 
                                ? (shipment.contactNumber.startsWith('+') 
                                  ? shipment.contactNumber 
                                  : `+${shipment.contactNumber}`)
                                : shipmentPickupAddress?.phone
                                ? (shipmentPickupAddress.phone.startsWith('+') 
                                  ? shipmentPickupAddress.phone 
                                  : `+${shipmentPickupAddress.phone}`)
                                : 'N/A'}
                            </span>
                          </div>
                          <div className={styles.orderDetailRow}>
                            <span className={styles.orderDetailLabel}>Dimensions:</span>
                            <span className={styles.orderDetailValue}>
                              <span className={styles.dimensionsLink}>
                                {shipment?.deliveryItems?.length
                                  ? getPackageTypesCount(shipment.deliveryItems)
                                  : getPackageTypesCount(shipments.map((s: any) => ({ PackageDimesions: s.packageDimensions?.[0] })).filter((d: any) => d.PackageDimesions))} Type
                              </span>
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                     {/* Reschedule Form Section */}
                     {showRescheduleForm[shipmentIndex] && (
                    <div className={styles.rescheduleFormSection}>
                      <div className={styles.rescheduleFormHeader}>
                        <h4 className={styles.rescheduleFormTitle}>Reschedule Order</h4>
                        <button
                          className={styles.rescheduleCloseButton}
                          onClick={() => handleCloseRescheduleForm(shipmentIndex)}
                          type="button"
                          aria-label="Close"
                        >
                          <img src={CROSS_ICON.src} alt="close" />
                        </button>
                      </div>

                      <div className={styles.rescheduleForm}>
                        <div className={arrangeTransportStyles.scheduleGrid}>
                          <div className={arrangeTransportStyles.datePickerWrapper}>
                            <label className={arrangeTransportStyles.fieldLabel}>
                              Pickup Date <span className="text-danger">*</span>
                            </label>
                            <DatePickerField
                              selected={newPickupDate}
                              onChange={setNewPickupDate}
                              placeholder="Select pickup date"
                            />
                          </div>
                          <div className={arrangeTransportStyles.timeRangeContainer}>
                            <label className={arrangeTransportStyles.fieldLabel}>Time Range</label>
                            <div className={arrangeTransportStyles.timeRangeBox}>
                              <div className={arrangeTransportStyles.timeRangeLabel}>
                                Time Range
                              </div>
                              <div className={arrangeTransportStyles.timeRangeDivider}></div>
                              <div className={arrangeTransportStyles.timeRangeField}>
                                <TimePickerField
                                  selected={newFromTime}
                                  onChange={setNewFromTime}
                                  placeholder="From time"
                                  isInline={true}
                                />
                              </div>
                              <div className={arrangeTransportStyles.timeRangeDivider}></div>
                              <div className={arrangeTransportStyles.timeRangeField}>
                                <TimePickerField
                                  selected={newToTime}
                                  onChange={setNewToTime}
                                  placeholder="To time"
                                  isInline={true}
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className={styles.rescheduleFormField}>
                          <div className={styles.noteLabelBox}>
                            <label className={styles.noteLabel} htmlFor={`rescheduleNote-${shipmentIndex}`}>
                              Add Note
                            </label>
                          </div>
                          <textarea
                            id={`rescheduleNote-${shipmentIndex}`}
                            value={rescheduleNote}
                            onChange={(e) => setRescheduleNote(e.target.value)}
                            placeholder="Add note"
                            className={styles.modalTextarea}
                            rows={3}
                          />
                        </div>

                        <div className={styles.modalNoteBox}>
                          <p className={styles.modalNoteText}>
                            Note: If you miss this pickup, a change fee of $15 will apply on your next order, and your order will be cancelled without a refund.
                          </p>
                        </div>

                        <div className={styles.rescheduleFormActions}>
                          <button
                            className={styles.modalSubmitButton}
                            onClick={() => handleRescheduleSubmit(shipmentIndex)}
                            type="button"
                            disabled={rescheduleLoading}
                          >
                            {rescheduleLoading ? 'Submitting...' : 'Submit'}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {/* Packages Information Table - Show when IN_TRANSIT or DELIVERED */}
                  {shouldShowOrderDetails && shipment?.deliveryItems && shipment.deliveryItems.length > 0 && (
                    <div className={styles.packagesInfoSection}>
                      <h5 className={styles.packagesInfoTitle}>Packages Information</h5>
                      <div className={styles.packagesTable}>
                        <div className={styles.packagesTableHeader}>
                          <div className={styles.packagesTableHeaderCell}>Box Type</div>
                          <div className={styles.packagesTableHeaderCell}>Assign Label</div>
                          <div className={styles.packagesTableHeaderCell}>No of Boxes</div>
                          <div className={styles.packagesTableHeaderCell}>Dimension</div>
                          <div className={styles.packagesTableHeaderCell}>Total Weight</div>
                        </div>
                        <div className={styles.packagesTableBody}>
                          {shipment.deliveryItems.map((delivery: any, index: number) => {
                            const packageDim = delivery.PackageDimesions;
                            const packageDetails = delivery.payment?.packageDetails;
                            const dimension = packageDetails?.dimension || 
                              `${packageDim?.length || ''}${packageDim?.measurementUnit || 'IN'} x ${packageDim?.width || ''}${packageDim?.measurementUnit || 'IN'} ${packageDim?.weight || ''}${packageDim?.unit || 'KG'}`;
                            const totalWeight = packageDetails?.totalWeight || 
                              `${(packageDim?.weight || 0) * (packageDim?.boxCount || 0)} ${packageDim?.unit || 'KG'}`;
                            
                            return (
                              <div key={index} className={styles.packagesTableRow}>
                                <div className={styles.packagesTableCell}>
                                  {delivery.boxType || `Package ${index + 1}`}
                                </div>
                                <div className={styles.packagesTableCell}>
                                  {delivery.assignLabel || delivery.masterTrackingNumber || 'N/A'}
                                </div>
                                <div className={styles.packagesTableCell}>
                                  {delivery.packageBoxCount || packageDim?.boxCount || delivery.shippedBoxCount || 0}
                                </div>
                                <div className={styles.packagesTableCell}>
                                  {dimension}
                                </div>
                                <div className={styles.packagesTableCell}>
                                  {totalWeight}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                  <div className={styles.contentGrid}>
                    {/* Left Column - Packages and Addresses */}
                    <div className={styles.leftColumn}>
                      {/* Package Sections */}
                      {shipment.packageDimensions.length > 0 ? (
                        <div className={styles.packagesSection}>
                          {shipment.packageDimensions.map((pkg: any, packageIndex: number) => {
                            const packageKey = `${shipmentIndex}-${packageIndex}`;
                            const isPackageExpanded = expandedPackages[packageKey] || false;

                            return (
                              <div key={packageIndex} className={styles.packageItem}>
                                <button
                                  className={styles.packageHeader}
                                  onClick={() => togglePackage(shipmentIndex, packageIndex)}
                                >
                                  <span className={styles.packageTitle}>
                                    Package {packageIndex + 1}{pkg.packageType ? ` (${pkg.packageType})` : ''}
                                  </span>
                                  <span className={isPackageExpanded ? styles.minusIcon : styles.plusIcon}>
                                    {isPackageExpanded ? '−' : '+'}
                                  </span>
                                </button>
                                {isPackageExpanded && (
                                  <div className={styles.packageContent}>
                                    <h4 className={styles.packageSubsectionTitle}>
                                      Package dimension/weight
                                    </h4>
                                    <div className={styles.packageDetails}>
                                      <PackageDimensionRows
                                        pkg={pkg as PackageDimensionsShape}
                                        stylesMap={{
                                          detailItem: styles.packageRow,
                                          detailLabel: styles.packageLabel,
                                          detailValue: styles.packageValue,
                                        }}
                                      />
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className={styles.noPackages}>No packages available</div>
                      )}

                      {/* Pickup Address Section */}
                      {shipmentPickupAddress && (
                        <div className={styles.addressSection}>
                          <button
                            className={styles.addressHeader}
                            onClick={() => togglePickup(shipmentIndex)}
                          >
                            <span className={styles.addressTitle}>Pickup Address</span>
                            <span className={expandedPickup[shipmentIndex] ? styles.minusIcon : styles.plusIcon}>
                              {expandedPickup[shipmentIndex] ? '−' : '+'}
                            </span>
                          </button>
                          {expandedPickup[shipmentIndex] && (
                            <div className={styles.addressContent}>
                              <div className={styles.addressRow}>
                                <span className={styles.addressLabel}>Address:</span>
                                <span className={styles.addressValue}>
                                  {formatAddress(shipmentPickupAddress)}
                                </span>
                              </div>
                              <div className={styles.addressRow}>
                                <span className={styles.addressLabel}>Contact Person:</span>
                                <span className={styles.addressValue}>
                                  {shipment?.seller?.businessName ||
                                    shipmentPickupAddress.assignedDriverName ||
                                    shipment?.buyer?.fullName ||
                                    orderData?.buyer?.fullName ||
                                    'N/A'}
                                </span>
                              </div>
                              <div className={styles.addressRow}>
                                <span className={styles.addressLabel}>Phone Number:</span>
                                <span className={styles.addressValue}>
                                  {shipment?.seller?.phone
                                    ? shipment.seller.phone.startsWith('+')
                                      ? shipment.seller.phone
                                      : `+${shipment.seller.phone}`
                                    : shipmentPickupAddress.phone
                                    ? shipmentPickupAddress.phone.startsWith('+')
                                      ? shipmentPickupAddress.phone
                                      : `+${shipmentPickupAddress.phone}`
                                    : 'N/A'}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Delivery Address Section */}
                      {shipment.deliveryAddress && (
                        <div className={styles.addressSection}>
                          <button
                            className={styles.addressHeader}
                            onClick={() => toggleDelivery(shipmentIndex)}
                          >
                            <span className={styles.addressTitle}>Delivery Address</span>
                            <span className={expandedDelivery[shipmentIndex] ? styles.minusIcon : styles.plusIcon}>
                              {expandedDelivery[shipmentIndex] ? '−' : '+'}
                            </span>
                          </button>
                          {expandedDelivery[shipmentIndex] && (
                            <div className={styles.addressContent}>
                              <div className={styles.addressRow}>
                                <span className={styles.addressLabel}>Address:</span>
                                <span className={styles.addressValue}>
                                  {formatAddress(shipment.deliveryAddress)}
                                </span>
                              </div>
                              <div className={styles.addressRow}>
                                <span className={styles.addressLabel}>Contact Person:</span>
                                <span className={styles.addressValue}>
                                  {shipment.deliveryAddress.assignedDriverName ||
                                    orderData?.buyer?.fullName ||
                                    'N/A'}
                                </span>
                              </div>
                              <div className={styles.addressRow}>
                                <span className={styles.addressLabel}>Phone Number:</span>
                                <span className={styles.addressValue}>
                                  {shipment.deliveryAddress.phone
                                    ? shipment.deliveryAddress.phone.startsWith('+')
                                      ? shipment.deliveryAddress.phone
                                      : `+${shipment.deliveryAddress.phone}`
                                    : orderData?.buyer?.phone
                                    ? orderData.buyer.phone.startsWith('+')
                                      ? orderData.buyer.phone
                                      : `+${orderData.buyer.phone}`
                                    : 'N/A'}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                      {tradeDocsSections?.[shipmentIndex] && (
                        <div style={{ marginTop: 16 }}>
                          {tradeDocsSections[shipmentIndex]}
                        </div>
                      )}
                    </div>

                    {/* Right Column - Payment Details (show for all shipments) */}
                    <div className={styles.rightColumn}>
                      <div className={styles.paymentStatusSection}>
                        <h5 className={styles.paymentHeading}>Payment status</h5>
                        <div className={styles.paymentStatusContent}>
                          <div className={styles.paymentStatusText}>
                            {shipment.payment?.paymentStatus === 'PENDING' 
                              ? `Pending payment (${currency} ${formatCurrency(shipment.payment?.amount || paymentBreakdown.total)})`
                              : `Full payment (${currency} ${formatCurrency(shipment.payment?.amount || paymentBreakdown.total)})`}
                          </div>
                          <div className={styles.paymentMethodText}>
                            {shipment.payment?.paymentMethod === 'Online' 
                              ? 'Credit/debit card' 
                              : shipment.payment?.paymentMethod || 'Credit/debit card'}
                          </div>
                          {(shipment.payment?.paidDate || paymentDate) && (
                            <div className={styles.paymentDateText}>
                              Paid on {shipment.payment?.paidDate 
                                ? moment(shipment.payment.paidDate).format('YYYY-MM-DD HH:mm:ss')
                                : paymentDate}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className={styles.paymentSummarySection}>
                        <h5 className={styles.paymentHeading}>Payment Summary</h5>
                        <div className={styles.paymentSummaryList}>
                          <div className={styles.paymentSummaryItem}>
                            <span className={styles.paymentSummaryLabel}>
                              Item Subtotal:
                            </span>
                            <span className={styles.paymentSummaryAmount}>
                              ${formatCurrency(shipment.payment?.amount || paymentBreakdown.itemSubtotal)}
                            </span>
                          </div>
                          <div className={styles.paymentSummaryItem}>
                            <span className={styles.paymentSummaryLabel}>
                              Platform Fee:
                            </span>
                            <span className={styles.paymentSummaryAmount}>
                              ${formatCurrency(paymentBreakdown.platformFee)}
                            </span>
                          </div>
                          <div className={styles.paymentSummaryItem}>
                            <span className={styles.paymentSummaryLabel}>
                              SubTotal:
                            </span>
                            <span className={styles.paymentSummaryAmount}>
                              {currency} {formatCurrency((shipment.payment?.amount || paymentBreakdown.itemSubtotal) + paymentBreakdown.platformFee)}
                            </span>
                          </div>
                          <div className={styles.paymentSummaryTotal}>
                            <span className={styles.paymentSummaryTotalLabel}>
                              Total
                            </span>
                            <span className={styles.paymentSummaryTotalAmount}>
                              ${formatCurrency((shipment.payment?.amount || paymentBreakdown.itemSubtotal) + paymentBreakdown.platformFee)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

               
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
