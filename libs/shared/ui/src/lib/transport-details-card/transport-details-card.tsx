'use client';

import React, { useState } from 'react';
import styles from './transport-details-card.module.css';

export interface TransportPackage {
  length?: number | string;
  width?: number | string;
  height?: number | string;
  measurementUnit?: string;
  weight?: number | string;
  unit?: string;
  weightUnit?: string;
  boxCount?: number | string;
}

export interface TransportTrackerData {
  trackerRequired?: number | string;
  trackerCost?: number | string;
}

export interface TransportPickupAddress {
  firmName?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  country?: string;
  zipCode?: string;
  contactPerson?: string;
  contactName?: string;
  name?: string;
  phoneNumber?: string;
  phone?: string;
}

export interface TransportDetailsCardProps {
  packages?: TransportPackage[];
  trackerData?: TransportTrackerData | null;
  pickupAddress?: TransportPickupAddress | null;
  deliveryAddress?: TransportPickupAddress | null;
  integrityTracker?: boolean;
  farmName?: string;
  transx?: {
    businessName?: string;
    phone?: string;
  } | null;
  buyer?: {
    fullName?: string;
    phone?: string;
  } | null;
  poType?: 'Transx' | 'Ppd' | 'Seller';
  seller?: {
    businessName?: string;
    phone?: string;
  } | null;
  ppd?: {
    registeredBusinessName?: string;
    phone?: string;
  } | null;
}

export const TransportDetailsCard: React.FC<TransportDetailsCardProps> = ({
  packages = [],
  trackerData,
  pickupAddress,
  deliveryAddress,
  integrityTracker,
  farmName,
  transx,
  buyer,
  seller,
  ppd,
  poType
}) => {
  const hasPackages = packages && packages.length > 0;
  const hasTracker = Boolean(trackerData);
  const hasAddress = Boolean(pickupAddress);
  const hasDeliveryAddress = Boolean(deliveryAddress);

  // State to track which package is open (only one at a time)
  const [openPackageIndex, setOpenPackageIndex] = useState<number | null>(
    hasPackages && packages.length > 0 ? 0 : null
  );

  const togglePackage = (index: number) => {
    // If clicking the same package, close it; otherwise open the clicked one
    setOpenPackageIndex(openPackageIndex === index ? null : index);
  };

  const formatUnit = (unit?: string, fallback = '') =>
    unit ? unit.toUpperCase() : fallback;

  const normalizeUnit = (unit?: string) =>
    unit ? unit.toLowerCase().trim() : '';

  const isDimensionUnit = (unit?: string) =>
    ['cm', 'in', 'mm', 'm', 'meter', 'meters', 'inch', 'inches'].includes(
      normalizeUnit(unit)
    );

  const isWeightUnit = (unit?: string) =>
    [
      'kg',
      'kgs',
      'kilogram',
      'kilograms',
      'g',
      'gram',
      'grams',
      'lb',
      'lbs',
      'pound',
      'pounds',
      'oz',
      'ounce',
      'ounces',
    ].includes(normalizeUnit(unit));

  const formatCurrency = (value?: number | string) => {
    if (value === undefined || value === null || value === '') return '$0.00';
    const num = Number(value);
    if (Number.isNaN(num)) return String(value);
    return `$${num.toFixed(2)}`;
  };

  const fullAddress = pickupAddress
    ? [
      pickupAddress.addressLine1,
      pickupAddress.addressLine2,
      pickupAddress.city,
      pickupAddress.state,
      pickupAddress.country,
      pickupAddress.zipCode,
    ]
      .filter(Boolean)
      .join(' ')
    : '';

  // Pickup contact based on poType
  const getPickupContact = () => {
    if (poType === 'Seller') {
      return {
        name: seller?.businessName || '',
        phone: seller?.phone || ''
      };
    }
    if (poType === 'Ppd') {
      return {
        name: ppd?.registeredBusinessName || '',
        phone: ppd?.phone || ''
      };
    }
    if (poType === 'Transx') {
      return {
        name: transx?.businessName || '',
        phone: transx?.phone || ''
      };
    }
    // Fallback to pickupAddress fields
    return {
      name: pickupAddress?.contactPerson || pickupAddress?.contactName || pickupAddress?.name || '',
      phone: pickupAddress?.phoneNumber || pickupAddress?.phone || ''
    };
  };

  const pickupContact = getPickupContact();
  const pickupContactName = pickupContact.name;
  const pickupPhone = pickupContact.phone;

  const fullDeliveryAddress = deliveryAddress
    ? [
      deliveryAddress.addressLine1,
      deliveryAddress.addressLine2,
      deliveryAddress.city,
      deliveryAddress.state,
      deliveryAddress.country,
      deliveryAddress.zipCode,
    ]
      .filter(Boolean)
      .join(' ')
    : '';

  return (
    <div className={styles.card}>
      <div className={styles.header}>Transport Details</div>
      <div className={styles.body}>
        <div className={styles.leftColumn}>
          {hasPackages &&
            packages.map((pkg, index) => {
              const isOpen = openPackageIndex === index;
              return (
                <div key={index} className={styles.packageAccordion}>
                  <button
                    className={styles.packageHeader}
                    onClick={() => togglePackage(index)}
                    aria-expanded={isOpen}
                  >
                    <span className={styles.packageTitle}>Package {index + 1}</span>
                    <span className={styles.packageIcon}>{isOpen ? '−' : '+'}</span>
                  </button>
                  {isOpen && (
                    <div className={styles.packageContent}>
                      <div className={styles.section}>
                        <div className={styles.sectionTitle}>Package dimension/weight</div>

                        <div className={styles.rowItem}>
                          <span className={styles.label}>Length</span>
                          <span className={styles.value}>
                            {pkg.length ?? 'N/A'} {formatUnit(pkg.measurementUnit)}
                          </span>
                        </div>

                        <div className={styles.rowItem}>
                          <span className={styles.label}>Width</span>
                          <span className={styles.value}>
                            {pkg.width ?? 'N/A'} {formatUnit(pkg.measurementUnit)}
                          </span>
                        </div>

                        <div className={styles.rowItem}>
                          <span className={styles.label}>Height</span>
                          <span className={styles.value}>
                            {pkg.height ?? 'N/A'} {formatUnit(pkg.measurementUnit)}
                          </span>
                        </div>

                        <div className={styles.rowItem}>
                          <span className={styles.label}>Weight (Per Box)</span>
                          <span className={styles.value}>
                            {pkg.weight ?? 'N/A'}{' '}
                            {formatUnit(
                              isWeightUnit(pkg.weightUnit)
                                ? pkg.weightUnit
                                : isWeightUnit(pkg.unit)
                                  ? pkg.unit
                                  : isDimensionUnit(pkg.unit)
                                    ? 'kg'
                                    : pkg.unit
                            )}
                          </span>
                        </div>

                        <div className={styles.rowItem}>
                          <span className={styles.label}>No. of Boxes</span>
                          <span className={styles.value}>{pkg.boxCount ?? 'N/A'}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

          {hasTracker && integrityTracker && (
            <div className={styles.section}>
              <div className={styles.sectionTitle}>Package dimension/weight</div>

              <div className={styles.rowItem}>
                <span className={styles.label}>Trackers Required Per box</span>
                <span className={styles.value}>
                  {trackerData?.trackerRequired ?? 'N/A'}
                </span>
              </div>

              <div className={styles.rowItem}>
                <span className={styles.label}>Total Cost</span>
                <span className={styles.value}>
                  {formatCurrency(trackerData?.trackerCost)}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className={styles.rightColumn}>
          {hasAddress && (
            <div className={styles.section}>
              <div className={styles.sectionTitle}>Pickup Address</div>

              <div className={styles.addressBlock}>
                <span className={styles.label}>Address</span>
                <div className={styles.addressLine}>{fullAddress || 'N/A'}</div>
              </div>

              <div className={styles.rowItem}>
                <span className={styles.label}>Contact Name</span>
                <span className={styles.value}>{pickupContactName || 'N/A'}</span>
              </div>

              <div className={styles.rowItem}>
                <span className={styles.label}>Phone</span>
                <span className={styles.value}>{pickupPhone || 'N/A'}</span>
              </div>
            </div>
          )}

          {hasDeliveryAddress && (
            <div className={styles.section} style={{ marginTop: hasAddress ? '24px' : '0' }}>
              <div className={styles.sectionTitle}>Delivery Address</div>

              <div className={styles.addressBlock}>
                <span className={styles.label}>Address</span>
                <div className={styles.addressLine}>{fullDeliveryAddress || 'N/A'}</div>
              </div>

              <div className={styles.rowItem}>
                <span className={styles.label}>Contact Name</span>
                <span className={styles.value}>
                  {buyer?.fullName || deliveryAddress?.contactPerson || deliveryAddress?.contactName || deliveryAddress?.name || 'N/A'}
                </span>
              </div>

              <div className={styles.rowItem}>
                <span className={styles.label}>Phone</span>
                <span className={styles.value}>
                  {buyer?.phone || deliveryAddress?.phoneNumber || deliveryAddress?.phone || 'N/A'}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};


