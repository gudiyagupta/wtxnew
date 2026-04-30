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
  farmName?: string;
}

export interface TransportDetailsCardProps {
  packages?: TransportPackage[];
  trackerData?: TransportTrackerData | null;
  pickupAddress?: TransportPickupAddress | null;
  deliveryAddress?: TransportPickupAddress | null;
  hidePreparationAddress?: boolean;
  hideDeliveryAddress?: boolean;
  pickupAddressTitle?: string;
  integrityTracker?: boolean;
  farmName?: string;
  transx?: {
    businessName?: string;
    phone?: string;
  } | null;
  buyer?: {
    businessName?: string;
    fullName?: string;
    phone?: string;
    businessType?: string;
    name?: string;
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
  hidePreparationAddress = false,
  hideDeliveryAddress = false,
  pickupAddressTitle = 'Pickup Address',
  integrityTracker,
  farmName,
  transx,
  buyer,
  seller,
  ppd,
  poType,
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
    if (seller?.businessName || seller?.phone) {
      return {
        name: seller?.businessName || '',
        phone: seller?.phone || '',
      };
    }

    if (buyer?.businessName || buyer?.fullName || buyer?.name || buyer?.phone) {
      return {
        name: buyer?.businessName || buyer?.fullName || buyer?.name || '',
        phone: buyer?.phone || '',
      };
    }

    if (poType === 'Ppd') {
      return {
        name: ppd?.registeredBusinessName || '',
        phone: ppd?.phone || '',
      };
    }

    if (poType === 'Transx') {
      return {
        name: transx?.businessName || '',
        phone: transx?.phone || '',
      };
    }

    // Fallback to pickupAddress fields
    return {
      name:
        pickupAddress?.contactPerson ||
        pickupAddress?.contactName ||
        pickupAddress?.name ||
        '',
      phone: pickupAddress?.phoneNumber || pickupAddress?.phone || '',
    };
  };

  const pickupContact = getPickupContact();
  const pickupContactName = pickupContact.name;
  const pickupPhone = pickupContact.phone;

  const cleanValue = (value?: string | null) => {
    const text = (value || '').trim();
    return text && text.toLowerCase() !== 'n/a' ? text : '';
  };

  const buildAddressSectionData = (
    primaryAddress?: TransportPickupAddress | null,
    fallbackAddress?: TransportPickupAddress | null,
    primaryContactName?: string | null,
    fallbackContactName?: string | null,
    primaryPhone?: string | null,
    fallbackPhone?: string | null
  ) => {
    const resolvedAddress = primaryAddress || fallbackAddress;
    const firmName = cleanValue(resolvedAddress?.firmName);
    const addressLine1 = cleanValue(
      [resolvedAddress?.addressLine1, resolvedAddress?.addressLine2]
        .filter(Boolean)
        .join(' ')
    );
    const addressLine2 = cleanValue(
      [
        resolvedAddress?.country,
        resolvedAddress?.city,
        resolvedAddress?.state,
        resolvedAddress?.zipCode,
      ]
        .filter(Boolean)
        .join(' ')
    );
    const contactName = cleanValue(primaryContactName || fallbackContactName);
    const phone = cleanValue(primaryPhone || fallbackPhone);
    const farmName = cleanValue(resolvedAddress?.farmName);

    return {
      firmName,
      addressLine1,
      addressLine2,
      contactName,
      phone,
      farmName,
      hasData: Boolean(
        firmName || addressLine1 || addressLine2 || contactName || phone || farmName
      ),
    };
  };

  const deliverySectionData = buildAddressSectionData(
    deliveryAddress,
    pickupAddress,
    deliveryAddress?.contactPerson ||
      deliveryAddress?.contactName ||
      deliveryAddress?.name,
    buyer?.fullName || pickupContactName,
    deliveryAddress?.phoneNumber || deliveryAddress?.phone,
    buyer?.phone || pickupPhone
  );

  const pickupSectionData = buildAddressSectionData(
    pickupAddress,
    deliveryAddress,
    pickupContactName,
    buyer?.fullName ||
      deliveryAddress?.contactPerson ||
      deliveryAddress?.contactName ||
      deliveryAddress?.name,
    pickupPhone,
    buyer?.phone || deliveryAddress?.phoneNumber || deliveryAddress?.phone
  );

  const hasMappedAddressData =
    deliverySectionData.hasData || pickupSectionData.hasData;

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
                    <span className={styles.packageTitle}>
                      Package {index + 1}
                    </span>
                    <span className={styles.packageIcon}>
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>
                  {isOpen && (
                    <div className={styles.packageContent}>
                      <div className={styles.section}>
                        <div className={styles.sectionTitle}>
                          Package dimension/weight
                        </div>

                        <div className={styles.rowItem}>
                          <span className={styles.label}>Length</span>
                          <span className={styles.value}>
                            {pkg.length ?? 'N/A'}{' '}
                            {formatUnit(pkg.measurementUnit)}
                          </span>
                        </div>

                        <div className={styles.rowItem}>
                          <span className={styles.label}>Width</span>
                          <span className={styles.value}>
                            {pkg.width ?? 'N/A'}{' '}
                            {formatUnit(pkg.measurementUnit)}
                          </span>
                        </div>

                        <div className={styles.rowItem}>
                          <span className={styles.label}>Height</span>
                          <span className={styles.value}>
                            {pkg.height ?? 'N/A'}{' '}
                            {formatUnit(pkg.measurementUnit)}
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
                          <span className={styles.value}>
                            {pkg.boxCount ?? 'N/A'}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

          {hasTracker && integrityTracker && (
            <div className={styles.section}>
              <div className={styles.sectionTitle}>
                Package dimension/weight
              </div>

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
          {hasMappedAddressData && (
            <>
              {!hidePreparationAddress && !hideDeliveryAddress && (
                <div className={styles.addressSection}>
                  <div className={styles.addressSectionTitle}>
                    Delivery Address
                  </div>
                  {deliverySectionData.firmName && (
                    <div className={styles.addressMeta}>
                      {deliverySectionData.firmName}
                    </div>
                  )}
                  {deliverySectionData.addressLine1 && (
                    <div className={styles.addressLine}>
                      {deliverySectionData.addressLine1}
                    </div>
                  )}
                  {deliverySectionData.addressLine2 && (
                    <div className={styles.addressLine}>
                      {deliverySectionData.addressLine2}
                    </div>
                  )}
                  {deliverySectionData.contactName && (
                    <div className={styles.contactName}>
                      {deliverySectionData.contactName}
                    </div>
                  )}
                  {deliverySectionData.phone && (
                    <div className={styles.contactPhone}>
                      {deliverySectionData.phone}
                    </div>
                  )}
                </div>
              )}
              <div className={styles.addressSection}>
                <div className={styles.addressSectionTitle}>
                  {pickupAddressTitle}
                </div>
                {pickupSectionData.farmName && (
                  <div className={styles.addressMeta}>
                    {pickupSectionData.farmName}
                  </div>
                )}
                {pickupSectionData.firmName && (
                  <div className={styles.addressMeta}>
                    {pickupSectionData.firmName}
                  </div>
                )}
                {pickupSectionData.addressLine1 && (
                  <div className={styles.addressLine}>
                    {pickupSectionData.addressLine1}
                  </div>
                )}
                {pickupSectionData.addressLine2 && (
                  <div className={styles.addressLine}>
                    {pickupSectionData.addressLine2}
                  </div>
                )}
                {pickupSectionData.contactName && (
                  <div className={styles.contactName}>
                    {pickupSectionData.contactName}
                  </div>
                )}
                {pickupSectionData.phone && (
                  <div className={styles.contactPhone}>
                    {pickupSectionData.phone}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
