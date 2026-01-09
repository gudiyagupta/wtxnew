'use client';

import React, { useState, useMemo, useEffect } from 'react';
import moment from 'moment';
import { useMutation } from '@apollo/client';
import toast from 'react-hot-toast';
import FEDEX from '../../assets/third-party/fedex.png';
import styles from './third-party-logistics-accordion.module.css';
import { ChevronDown } from 'lucide-react';
import { CANCEL_ORDER, CANCEL_PICKUP } from '../../graphql/queries/new-rfq/third-party';

interface ThirdPartyLogisticsAccordionProps {
  orderData: any;
}

export default function ThirdPartyLogisticsAccordion({
  orderData,
}: ThirdPartyLogisticsAccordionProps) {
  // State for shipment cards accordion (multiple services)
  const [expandedShipments, setExpandedShipments] = useState<Record<number, boolean>>({
    0: true, // First shipment expanded by default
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

  // Mutations
  const [cancelOrder, { loading: cancelOrderLoading }] = useMutation(CANCEL_ORDER);
  const [cancelPickup, { loading: cancelPickupLoading }] = useMutation(CANCEL_PICKUP);

  // Get shipment data - could be from deliveryData or create from packageDimensions
  const shipments = useMemo(() => {
    // If deliveryData exists, use it (multiple shipments)
    if (orderData?.deliveryData && Array.isArray(orderData.deliveryData) && orderData.deliveryData.length > 0) {
      return orderData.deliveryData.map((delivery: any, index: number) => ({
        id: index,
        serviceType: delivery.serviceType || delivery.thirdPartyServiceType || 'FedEx Express',
        packageDimensions: delivery.PackageDimesions ? [delivery.PackageDimesions] : [],
        deliveryAddress: delivery.deliveryAddress,
        pickupDate: orderData.pickupDate || orderData.pickupAddress?.pickupDate,
      }));
    }
    
    // Otherwise, create a single shipment from packageDimensions
    if (orderData?.packageDimensions && orderData.packageDimensions.length > 0) {
      return [{
        id: 0,
        serviceType: orderData.thirdPartyServiceType || orderData.serviceType || 'FedEx Express',
        packageDimensions: orderData.packageDimensions,
        deliveryAddress: orderData.deliveryAddress,
        pickupDate: orderData.pickupDate || orderData.pickupAddress?.pickupDate,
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
      if (action === 'cancelOrder') {
        const orderId = orderData?.id || orderData?.poId || null;
        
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
      } else if (action === 'cancelPickup') {
        const poId = orderData?.id || orderData?.poId || null;
        const pickupDate = orderData?.pickupDate || orderData?.pickupAddress?.pickupDate || null;
        const pickupConfirmationCode = orderData?.pickupConfirmationCode || null;

        if (!poId) {
          toast.error('Order ID is missing');
          return;
        }

        const toastId = toast.loading('Cancelling pickup...');

        const { data } = await cancelPickup({
          variables: {
            input: {
              poId: poId,
              pickupDate: pickupDate,
              pickupConfirmationCode: pickupConfirmationCode,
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
          // Optionally refresh the page or update the UI
          window.location.reload();
        } else {
          toast.dismiss(toastId);
          toast.error(data?.cancelPickup?.message || 'Failed to cancel pickup');
        }
      } else if (action === 'reschedule') {
        // TODO: Implement reschedule functionality
        toast('Reschedule functionality coming soon', { icon: 'ℹ️' });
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

  if (!orderData || shipments.length === 0) return null;

  return (
    <div className={styles.container}>
      {/* Static Header */}
      <div className={styles.header}>
        <p className={styles.headerText}>All boxes are ready for transport</p>
      </div>

      {/* Shipment Accordion Items */}
      <div className={styles.shipmentsList}>
        {shipments.map((shipment: any, shipmentIndex: number) => {
          const isShipmentExpanded = expandedShipments[shipmentIndex] || false;
          const totalBoxes = getTotalBoxes(shipment.packageDimensions);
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
                        <button
                          className={styles.actionDropdownItem}
                          onClick={() => handleActionOptionClick(shipmentIndex, 'reschedule')}
                          disabled={cancelOrderLoading || cancelPickupLoading}
                        >
                          Re-schedule
                        </button>
                        <button
                          className={styles.actionDropdownItem}
                          onClick={() => handleActionOptionClick(shipmentIndex, 'cancelPickup')}
                          disabled={cancelOrderLoading || cancelPickupLoading}
                        >
                          {cancelPickupLoading ? 'Cancelling...' : 'Cancel Pickup'}
                        </button>
                        <button
                          className={styles.actionDropdownItem}
                          onClick={() => handleActionOptionClick(shipmentIndex, 'cancelOrder')}
                          disabled={cancelOrderLoading || cancelPickupLoading}
                        >
                          {cancelOrderLoading ? 'Cancelling...' : 'Cancel Order'}
                        </button>
                      </div>
                    )}
                  </div>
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
                  <div className={styles.contentGrid}>
                    {/* Left Column - Packages and Addresses */}
                    <div className={styles.leftColumn}>
                      {/* Package Sections */}
                      {shipment.packageDimensions.length > 0 ? (
                        <div className={styles.packagesSection}>
                          {shipment.packageDimensions.map((pkg: any, packageIndex: number) => {
                            const packageKey = `${shipmentIndex}-${packageIndex}`;
                            const isPackageExpanded = expandedPackages[packageKey] || false;
                            const dimensionUnit = pkg.dimensionUnit || pkg.unit || 'IN';
                            const weightUnit = pkg.unit || 'KG';
                            const measurementUnit = pkg.measurementUnit || dimensionUnit;

                            return (
                              <div key={packageIndex} className={styles.packageItem}>
                                <button
                                  className={styles.packageHeader}
                                  onClick={() => togglePackage(shipmentIndex, packageIndex)}
                                >
                                  <span className={styles.packageTitle}>
                                    Package {packageIndex + 1}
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
                                      <div className={styles.packageRow}>
                                        <span className={styles.packageLabel}>Length:</span>
                                        <span className={styles.packageValue}>
                                          {pkg.length} {dimensionUnit}
                                        </span>
                                      </div>
                                      <div className={styles.packageRow}>
                                        <span className={styles.packageLabel}>Width:</span>
                                        <span className={styles.packageValue}>
                                          {pkg.width} {dimensionUnit}
                                        </span>
                                      </div>
                                      <div className={styles.packageRow}>
                                        <span className={styles.packageLabel}>Height:</span>
                                        <span className={styles.packageValue}>
                                          {pkg.height} {measurementUnit}
                                        </span>
                                      </div>
                                      <div className={styles.packageRow}>
                                        <span className={styles.packageLabel}>
                                          Weight (Per Box):
                                        </span>
                                        <span className={styles.packageValue}>
                                          {pkg.weight} {weightUnit}
                                        </span>
                                      </div>
                                      <div className={styles.packageRow}>
                                        <span className={styles.packageLabel}>
                                          No. of Boxes:
                                        </span>
                                        <span className={styles.packageValue}>
                                          {String(pkg.boxCount || 0).padStart(2, '0')}
                                        </span>
                                      </div>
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
                      {pickupAddress && (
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
                                <span className={styles.addressLabel}>Firm Name:</span>
                                <span className={styles.addressValue}>
                                  {pickupAddress.addressLine1 || 'N/A'}
                                </span>
                              </div>
                              <div className={styles.addressRow}>
                                <span className={styles.addressLabel}>Address:</span>
                                <span className={styles.addressValue}>
                                  {formatAddress(pickupAddress)}
                                </span>
                              </div>
                              <div className={styles.addressRow}>
                                <span className={styles.addressLabel}>Contact Person:</span>
                                <span className={styles.addressValue}>
                                  {pickupAddress.assignedDriverName ||
                                    orderData?.buyer?.fullName ||
                                    'N/A'}
                                </span>
                              </div>
                              <div className={styles.addressRow}>
                                <span className={styles.addressLabel}>Phone Number:</span>
                                <span className={styles.addressValue}>
                                  {pickupAddress.phone
                                    ? pickupAddress.phone.startsWith('+')
                                      ? pickupAddress.phone
                                      : `+${pickupAddress.phone}`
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
                                <span className={styles.addressLabel}>Firm Name:</span>
                                <span className={styles.addressValue}>
                                  {shipment.deliveryAddress.addressLine1 || 'N/A'}
                                </span>
                              </div>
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
                                    : 'N/A'}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Right Column - Payment Details (only for first shipment) */}
                    {shipmentIndex === 0 && (
                      <div className={styles.rightColumn}>
                        <div className={styles.paymentStatusSection}>
                          <h5 className={styles.paymentHeading}>Payment status</h5>
                          <div className={styles.paymentStatusContent}>
                            <div className={styles.paymentStatusText}>
                              Full payment ({currency} {formatCurrency(paymentBreakdown.total)})
                            </div>
                            <div className={styles.paymentMethodText}>
                              Credit/debit card
                            </div>
                            {paymentDate && (
                              <div className={styles.paymentDateText}>
                                Paid on {paymentDate}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className={styles.paymentSummarySection}>
                          <h5 className={styles.paymentHeading}>Payment Summery</h5>
                          <div className={styles.paymentSummaryList}>
                            <div className={styles.paymentSummaryItem}>
                              <span className={styles.paymentSummaryLabel}>
                                Item subtotal:
                              </span>
                              <span className={styles.paymentSummaryAmount}>
                                ${formatCurrency(paymentBreakdown.itemSubtotal)}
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
                                {currency} {formatCurrency(paymentBreakdown.subTotal)}
                              </span>
                            </div>
                            <div className={styles.paymentSummaryTotal}>
                              <span className={styles.paymentSummaryTotalLabel}>
                                Total
                              </span>
                              <span className={styles.paymentSummaryTotalAmount}>
                                ${formatCurrency(paymentBreakdown.total)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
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
