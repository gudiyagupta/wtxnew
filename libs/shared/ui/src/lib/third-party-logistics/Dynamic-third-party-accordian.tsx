'use client';

import React, { useState, useMemo } from 'react';
import moment from 'moment';
import toast from 'react-hot-toast';
import { fedexIcon } from '../../assets';
import styles from './third-party-logistics-accordion.module.css';
import { ChevronDown } from 'lucide-react';
import Image from 'next/image';

interface ThirdPartyLogisticsAccordionProps {
  orderData?: any;
  currentStatus?: string;
  tradeDocsSections?: React.ReactNode[];
  hideHeader?: boolean;
}

export const DynamicThirdPartyLogisticsAccordion=({
  orderData,
  currentStatus,
  tradeDocsSections,
  hideHeader = false,
}: ThirdPartyLogisticsAccordionProps) => {
  // State for shipment cards accordion (multiple services)
  const [expandedShipments, setExpandedShipments] = useState<Record<number, boolean>>({
    0: true, // First shipment expanded by default
  });
  const [openedLabelShipments, setOpenedLabelShipments] = useState<Record<string, boolean>>({});
  
  const deliveryData = Array.isArray(orderData?.deliveryData)
    ? orderData.deliveryData
    : [];

  // Get shipment data from deliveryData
  const shipments = useMemo(() => {
    const fedexTranxOrders = Array.isArray(orderData?.fedexTranxOrder)
      ? orderData.fedexTranxOrder
      : [];
    const rootFedexChildOrderMeta = Array.isArray(orderData?.fedexChildOrderMeta)
      ? orderData.fedexChildOrderMeta
      : [];
    const normalizeId = (value: any) => String(value || '').trim();
    const calculatePackageBoxCount = (packageDimensions: any[]) =>
      packageDimensions.reduce(
        (sum: number, pkg: any) => sum + (pkg?.boxCount || 0),
        0
      );

    if (fedexTranxOrders.length > 0) {
      return fedexTranxOrders.map((childOrder: any, index: number) => {
        const childDeliveryData = Array.isArray(childOrder?.deliveryData)
          ? childOrder.deliveryData
          : [];
        const firstDelivery = childDeliveryData[0] || null;
        const packageDimensions = childDeliveryData.length > 0
          ? childDeliveryData
              .map((delivery: any) => delivery?.PackageDimesions)
              .filter(Boolean)
          : Array.isArray(childOrder?.packageDimensions)
            ? childOrder.packageDimensions.filter(Boolean)
            : [];
        const childOrderId = normalizeId(
          childOrder?.id || childOrder?.childPoId || childOrder?.poId
        );
        const childFedexChildOrderMeta = Array.isArray(childOrder?.fedexChildOrderMeta)
          ? childOrder.fedexChildOrderMeta
          : [];
        const splitBoxNos = Array.isArray(childOrder?.splitBoxNos)
          ? childOrder.splitBoxNos
          : [];
        const matchingFedexChildOrderMeta = [
          ...rootFedexChildOrderMeta,
          ...childFedexChildOrderMeta,
        ].find((meta: any) => {
          const metaChildOrderId = normalizeId(meta?.childOrderId);
          if (metaChildOrderId && metaChildOrderId === childOrderId) {
            return true;
          }

          const metaSplitBoxNos = Array.isArray(meta?.splitBoxNos)
            ? meta.splitBoxNos
            : [];
          return (
            splitBoxNos.length > 0 &&
            metaSplitBoxNos.length === splitBoxNos.length &&
            metaSplitBoxNos.every(
              (boxNo: number, boxIndex: number) => boxNo === splitBoxNos[boxIndex]
            )
          );
        });
        const displayBoxCount =
          matchingFedexChildOrderMeta?.splitBoxCount ||
          childOrder?.splitBoxCount ||
          splitBoxNos.length ||
          calculatePackageBoxCount(packageDimensions);
        const childFedexShipmentSaves = Array.isArray(childOrder?.fedexShipmentSaves)
          ? childOrder.fedexShipmentSaves
          : [];
        const matchingFedexShipmentSave = childFedexShipmentSaves.find((save: any) => {
          const saveOrderId = normalizeId(
            save?.childOrderId || save?.transxOrderId || save?.orderId
          );
          if (saveOrderId && saveOrderId === childOrderId) {
            return true;
          }

          const metaChildOrderId = normalizeId(matchingFedexChildOrderMeta?.childOrderId);
          return Boolean(metaChildOrderId && saveOrderId === metaChildOrderId);
        });
        const fedexDeliveryAddressRows = Array.isArray(
          matchingFedexShipmentSave?.fedExDeliveryAddress
        )
          ? matchingFedexShipmentSave.fedExDeliveryAddress
          : Array.isArray(childOrder?.fedExDeliveryAddress)
            ? childOrder.fedExDeliveryAddress
            : [];
        const packageRows =
          fedexDeliveryAddressRows.length > 0
            ? fedexDeliveryAddressRows.map((fedexDelivery: any, fedexIndex: number) => {
                const matchingDelivery = childDeliveryData[fedexIndex] || firstDelivery || {};
                const fedexPackageDimensions =
                  fedexDelivery?.PackageDimesions || matchingDelivery?.PackageDimesions;

                return {
                  ...matchingDelivery,
                  ...fedexDelivery,
                  PackageDimesions: fedexPackageDimensions,
                  packageBoxCount:
                    fedexPackageDimensions?.boxCount ||
                    matchingDelivery?.packageBoxCount ||
                    matchingDelivery?.shippedBoxCount ||
                    0,
                  shippedBoxCount:
                    matchingDelivery?.shippedBoxCount ||
                    fedexPackageDimensions?.boxCount ||
                    0,
                  boxType: matchingDelivery?.boxType || `Package ${fedexIndex + 1}`,
                  assignLabel:
                    matchingDelivery?.assignLabel ||
                    matchingDelivery?.masterTrackingNumber ||
                    childOrder?.masterTrackingNumber ||
                    '-',
                  payment: matchingDelivery?.payment || childOrder?.payment,
                };
              })
            : childDeliveryData;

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
          labelData: firstDelivery?.labelData || childOrder?.labelData || orderData?.labelData,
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
          displayBoxCount,
          packageRows,
          ...childOrder,
        };
      });
    }

    if (deliveryData.length > 0) {
      return deliveryData.map((delivery: any, index: number) => ({
        id: index,
        serviceType: delivery.serviceType || delivery.thirdPartyServiceType || 'FedEx Express',
        thirdPartyServiceType: delivery.thirdPartyServiceType,
        packageDimensions: delivery.PackageDimesions ? [delivery.PackageDimesions] : [],
        deliveryItems: [delivery],
        deliveryAddress: delivery.deliveryAddress,
        masterTrackingNumber: delivery.masterTrackingNumber,
        trackingNumber: delivery.trackingNumber,
        labelData: delivery.labelData || orderData?.labelData,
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
        orderNumber: delivery.orderNumber || orderData?.id || orderData?.poId,
        payment: delivery.payment,
        pickupDate: orderData?.pickupDate || orderData?.pickupAddress?.pickupDate,
        pickupAddress: orderData?.pickupAddress,
        // Map all delivery data properties
        ...delivery,
      }));
    }

    if (Array.isArray(orderData?.packageDimensions) && orderData.packageDimensions.length > 0) {
      return [
        {
          id: 0,
          serviceType:
            orderData?.thirdPartyServiceType ||
            orderData?.serviceType ||
            'FedEx Express',
          thirdPartyServiceType: orderData?.thirdPartyServiceType,
          packageDimensions: orderData.packageDimensions,
          deliveryItems: [],
          deliveryAddress: orderData?.deliveryAddress,
          masterTrackingNumber: orderData?.masterTrackingNumber,
          trackingNumber: orderData?.trackingNumber,
          labelData: orderData?.labelData,
          orderNumber: orderData?.id || orderData?.poId,
          pickupDate: orderData?.pickupDate || orderData?.pickupAddress?.pickupDate,
          pickupAddress: orderData?.pickupAddress,
        },
      ];
    }

    return [];
  }, [deliveryData, orderData]);

  // Get pickup address (shared across shipments)
  const pickupAddress = orderData?.pickupAddress;

  // Toggle shipment expansion
  const toggleShipment = (shipmentIndex: number) => {
    setExpandedShipments((prev) => ({
      ...prev,
      [shipmentIndex]: !prev[shipmentIndex],
    }));
  };

  // Format pickup date
  const formatPickupDate = (date: string | undefined) => {
    if (!date) return '-';
    return moment(date).format('DD MMM YYYY');
  };

  // Calculate total boxes for a shipment
  const getTotalBoxes = (packageDimensions: any[]) => {
    return packageDimensions.reduce(
      (sum: number, pkg: any) => sum + (pkg.boxCount || 0),
      0
    );
  };

  // Format dispatch date
  const formatDispatchDate = (date: string | undefined) => {
    if (!date) return '-';
    return moment(date).format('DD MMM YYYY');
  };

  // Format expected pickup time
  const formatExpectedPickupTime = (time: string | undefined) => {
    if (!time) return '-';
    if (time.includes('PM') || time.includes('AM')) return time;
    return time;
  };

  const extractLabelUrl = (labelData: any): string | null => {
    if (!labelData) return null;

    if (typeof labelData === 'string') {
      const trimmedLabelData = labelData.trim();
      if (!trimmedLabelData) return null;

      if (/^https?:\/\//i.test(trimmedLabelData)) {
        return trimmedLabelData;
      }

      try {
        return extractLabelUrl(JSON.parse(trimmedLabelData));
      } catch {
        return null;
      }
    }

    if (Array.isArray(labelData)) {
      for (const item of labelData) {
        const nestedUrl = extractLabelUrl(item);
        if (nestedUrl) {
          return nestedUrl;
        }
      }
      return null;
    }

    if (typeof labelData === 'object') {
      if (typeof labelData.url === 'string' && labelData.url.trim()) {
        return labelData.url;
      }

      if (typeof labelData.href === 'string' && labelData.href.trim()) {
        return labelData.href;
      }

      if (labelData.labels?.label_download?.href) {
        return labelData.labels.label_download.href;
      }
    }

    return null;
  };

  // Handle print shipping label
  const handlePrintShippingLabel = (shipment: any, shipmentKey: string) => {
    const labelUrl =
      extractLabelUrl(shipment.labelData) || extractLabelUrl(orderData?.labelData);
    if (labelUrl) {
      setOpenedLabelShipments((prev) => ({
        ...prev,
        [shipmentKey]: true,
      }));
      window.open(labelUrl, '_blank');
    } else {
      toast.error('Shipping label not available');
    }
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

  if (shipments.length === 0) return null;

  return (
    <div className={styles.container}>
      {/* Static Header */}
      {!hideHeader && (
        <div className={styles.header}>
          <p className={styles.headerText}>All boxes are ready for transport</p>
        </div>
      )}

      {/* Shipment Accordion Items */}
      <div className={styles.shipmentsList}>
        {shipments.map((shipment: any, shipmentIndex: number) => {
          const shipmentKey = String(shipment?.id ?? shipmentIndex);
          const isShipmentExpanded = expandedShipments[shipmentIndex] || false;
          const totalBoxes =
            shipment?.displayBoxCount || getTotalBoxes(shipment.packageDimensions);
          const labelUrl =
            extractLabelUrl(shipment.labelData) || extractLabelUrl(orderData?.labelData);
          const trackingUrl = getTrackingUrl(shipment);
          const shouldShowPrintLabel =
            Boolean(labelUrl) && !openedLabelShipments[shipmentKey];
          const shouldShowTrackOrder =
            Boolean(trackingUrl) && (!labelUrl || openedLabelShipments[shipmentKey]);
          const serviceTypeLabel = shipment.serviceType === 'FEDEX_GROUND' 
            ? '7-10 days Cost-effective shipping'
            : shipment.serviceType;
          const shipmentPickupAddress = shipment.pickupAddress || pickupAddress;
          const packageRows =
            shipment?.packageRows && shipment.packageRows.length > 0
              ? shipment.packageRows
              : shipment?.deliveryItems && shipment.deliveryItems.length > 0
              ? shipment.deliveryItems
              : shipment.packageDimensions.map((packageDim: any, index: number) => ({
                  PackageDimesions: packageDim,
                  boxType: shipment.boxType,
                  assignLabel: shipment.assignLabel,
                  masterTrackingNumber: shipment.masterTrackingNumber,
                  packageBoxCount:
                    shipment.packageBoxCount ||
                    shipment.shippedBoxCount ||
                    packageDim?.boxCount,
                  shippedBoxCount: shipment.shippedBoxCount,
                  payment: shipment.payment,
                }));

          return (
            <div key={shipment.id} className={styles.shipmentCard}>
              {/* Shipment Header (Accordion Toggle) */}
              <button
                className={styles.shipmentHeader}
                onClick={() => toggleShipment(shipmentIndex)}
              >
                <div className={styles.carrierLeft}>
                  <div className={styles.logoContainer}>
                    <Image src={fedexIcon} alt="FedEx" className={styles.logoImage} />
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
                  {/* Button changes based on status */}
                  {shouldShowPrintLabel ? (
                    <button 
                      className={styles.printShippingLabelButton}
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePrintShippingLabel(shipment, shipmentKey);
                      }}
                    >
                      Print Shipping Label
                    </button>
                  ) : shouldShowTrackOrder ? (
                    <button 
                      className={styles.trackOrderButton}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (trackingUrl) {
                          window.open(trackingUrl, '_blank');
                        } else {
                          toast.error('Tracking number not available');
                        }
                      }}
                    >
                      Track Order
                    </button>
                  ) : null}
                  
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
                  {/* Order Details Section - Always visible */}
                  <div className={styles.orderDetailsSection}>
                    <div className={styles.orderDetailsGrid}>
                      <div className={styles.orderDetailsLeft}>
                        <div className={styles.orderDetailRow}>
                          <span className={styles.orderDetailLabel}>Order Number:</span>
                          <span className={styles.orderDetailValue}>
                            {shipment.orderNumber || orderData?.id || orderData?.poId || '-'}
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
                              : '-'}
                          </span>
                        </div>
                        <div className={styles.orderDetailRow}>
                          <span className={styles.orderDetailLabel}>Dimensions:</span>
                          <span className={styles.orderDetailValue}>
                            {shipment.packageDimensions?.[0] 
                              ? `${shipment.packageDimensions[0].length || ''}${shipment.packageDimensions[0].measurementUnit || 'IN'} x ${shipment.packageDimensions[0].width || ''}${shipment.packageDimensions[0].measurementUnit || 'IN'} x ${shipment.packageDimensions[0].height || ''}${shipment.packageDimensions[0].measurementUnit || 'IN'}`
                              : '-'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                    
                  {/* Packages Information Table - Always visible */}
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
                        {packageRows.map((delivery: any, index: number) => {
                          const packageDim = delivery.PackageDimesions;
                          const packageDetails = delivery.payment?.packageDetails;
                          const dimension = packageDetails?.dimension || 
                            `${packageDim?.length || ''}${packageDim?.measurementUnit || 'IN'} x ${packageDim?.width || ''}${packageDim?.measurementUnit || 'IN'} x ${packageDim?.height || ''}${packageDim?.measurementUnit || 'IN'}`;
                          const totalWeight = packageDetails?.totalWeight || 
                            `${(packageDim?.weight || 0) * (packageDim?.boxCount || 0)} ${packageDim?.unit || 'KG'}`;
                          
                          return (
                            <div key={index} className={styles.packagesTableRow}>
                              <div className={styles.packagesTableCell}>
                                {delivery.boxType || packageDetails?.boxType || `Package ${index + 1}`}
                              </div>
                              <div className={styles.packagesTableCell}>
                                {delivery.assignLabel || packageDetails?.assignLabel || delivery.masterTrackingNumber || '-'}
                              </div>
                              <div className={styles.packagesTableCell}>
                                {delivery.packageBoxCount || packageDetails?.noOfBoxes || packageDim?.boxCount || delivery.shippedBoxCount || 0}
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
                  {tradeDocsSections?.[shipmentIndex] && (
                    <div style={{ marginTop: 16 }}>
                      {tradeDocsSections[shipmentIndex]}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
