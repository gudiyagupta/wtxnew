'use client';

import React, { useState,useCallback  } from 'react';
import styles from './transport-details-card.module.css';
import AttachmentViewer from "../attachmentviewer-card/index"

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
  trackerOn?: string;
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
  addressLableName?: string;
  email?: string;
  isDefault?: boolean | null;
}

export interface LivestockDetailsData {
  animalType?: string;
  breed?: string;
  totalHeadcountAvailable?: number | string;
  averageWeightKg?: number | string;
  transportType?: string;
  age?: number | string;
  ageUnit?: string;
  gender?: string;
  intendedUse?: string | string[];
  vaccinationStatus?: string;
  lastVetCheckDate?: string;
  healthConditionDescription?: string;
  healthCertificates?: Array<{
    id?: string;
    name?: string;
    type?: string;
    url?: string;
  }>;
}

export interface LivestockRawData {
  productSummary?: Record<string, any> | null;
  attributes?: Record<string, any> | null;
  shipmentDetails?: Record<string, any> | null;
  productData?: {
    attributes?: Record<string, any> | null;
  } | null;
  [key: string]: any;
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
    businessName?: string;
    registeredBusinessName?: string;
    phone?: string;
  } | null;
  sellerDetails?: {
    businessName?: string;
  } | null;
  isLivestockProduct?: boolean;
  livestockDetails?: LivestockDetailsData | null;
  livestockData?: LivestockRawData | null;
  livestockEnhancedView?: boolean;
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
  sellerDetails,
  isLivestockProduct = false,
  livestockDetails,
  livestockData,
  livestockEnhancedView = false,
}) => {
  const hasPackages = packages && packages.length > 0;
  const hasTracker = Boolean(trackerData);

  // All packages are always expanded by default
  const [expandedPackages, setExpandedPackages] = useState<Set<number>>(() => {
    const initial = new Set<number>();
    if (packages.length <= 1) {
      initial.add(0);
    } else {
      for (let i = 0; i < packages.length; i++) {
        initial.add(i);
      }
    }
    return initial;
  });

  const togglePackage = useCallback((index: number) => {
    setExpandedPackages((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  }, []);
  // State to track which package is open (only one at a time)
  const [openPackageIndex, setOpenPackageIndex] = useState<number | null>(
    hasPackages && packages.length > 0 ? 0 : null
  );
  const [isHealthDescriptionExpanded, setIsHealthDescriptionExpanded] =
    useState(false);
  const [isHealthViewerOpen, setIsHealthViewerOpen] = useState(false);

  // const togglePackage = (index: number) => {
  //   // If clicking the same package, close it; otherwise open the clicked one
  //   setOpenPackageIndex(openPackageIndex === index ? null : index);
  // };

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

  // Pickup contact based on poType
  const getPickup = () => {
    if(poType === 'Ppd') {
      return {
        name:  ppd?.businessName || ppd?.registeredBusinessName || '',
        phone: ppd?.phone || '',
      }
    }

    if(poType === 'Seller') {
      return {
        name: seller?.businessName || '',
        phone: seller?.phone || '',
      }
    }

    if(poType === 'Transx') {
      return {}
    }
    return {};
  }

  const getDelivery = () =>  {
    if(poType === 'Ppd') {
      return {
        name: ppd?.registeredBusinessName || ppd?.businessName || '',
        phone: ppd?.phone || '',
      }
    }

    if(poType === 'Seller') {
      return {
        name: buyer?.fullName || buyer?.businessName || '',
        phone: buyer?.phone || '',
      }
    }

    if(poType === 'Transx') {
      return {}
    }
    return {};
  }

  const cleanValue = (value?: string | null) => {
    const text = (value || '').trim();
    return text && text.toLowerCase() !== 'n/a' ? text : '';
  };

  const buildAddressDetails = (
    sourceAddress?: TransportPickupAddress | null,
    fallbackContactName?: string,
    fallbackPhone?: string
  ) => {
    const firmName = cleanValue(sourceAddress?.firmName);
    const addressLine1 = cleanValue(
      [sourceAddress?.addressLine1, sourceAddress?.addressLine2]
        .filter(Boolean)
        .join(' ')
    );
    const addressLine2 = cleanValue(
      [
        sourceAddress?.country,
        sourceAddress?.city,
        sourceAddress?.state,
        sourceAddress?.zipCode,
      ]
        .filter(Boolean)
        .join(' ')
    );
    const contactName = cleanValue(
      fallbackContactName ||
        sourceAddress?.contactPerson ||
        sourceAddress?.contactName ||
        sourceAddress?.name
    );
    const contactPhone = cleanValue(
      fallbackPhone || sourceAddress?.phoneNumber || sourceAddress?.phone
    );
    const addressLableName = cleanValue(sourceAddress?.addressLableName);
    const email = cleanValue(sourceAddress?.email);

    return {
      firmName,
      addressLine1,
      addressLine2,
      contactName,
      contactPhone,
      addressLableName,
      email,
      hasData: Boolean(
        firmName || addressLine1 || addressLine2 || contactName || contactPhone
      ),
    };
  };

  const preparationAddressDetails = buildAddressDetails(
    pickupAddress || deliveryAddress,
    getDelivery()?.name || '',
    getDelivery()?.phone || ''
  );

  const finalDeliveryAddressDetails = buildAddressDetails(
    deliveryAddress || pickupAddress,
    buyer?.fullName ||
      deliveryAddress?.contactPerson ||
      deliveryAddress?.contactName ||
      deliveryAddress?.name,
    buyer?.phone || deliveryAddress?.phoneNumber || deliveryAddress?.phone
  );

  const hasAddressSection =
    preparationAddressDetails.hasData || finalDeliveryAddressDetails.hasData;

  const normalizeHealthCertificates = (
    certificates?: any,
    fallbackUrl?: string
  ): NonNullable<LivestockDetailsData['healthCertificates']> => {
    const fromCertificates = Array.isArray(certificates) ? certificates : [];
    const withFallback =
      fromCertificates.length > 0
        ? fromCertificates
        : fallbackUrl
          ? [fallbackUrl]
          : [];

    return withFallback
      .map((certificate: any, index: number) => {
        if (typeof certificate === 'string') {
          const trimmedUrl = certificate.trim();
          if (!trimmedUrl) return null;
          return {
            id: `cert-${index + 1}`,
            name: `Certificate ${index + 1}`,
            type: 'document',
            url: trimmedUrl,
          };
        }

        if (certificate?.url) {
          return {
            id: certificate?.id || `cert-${index + 1}`,
            name: certificate?.name || `Certificate ${index + 1}`,
            type: certificate?.type || 'document',
            url: certificate.url,
          };
        }

        return null;
      })
      .filter(Boolean) as NonNullable<LivestockDetailsData['healthCertificates']>;
  };

  const parseCustomLivestockAttributes = (customAttributes?: any) => {
    if (!customAttributes) return {};
    if (typeof customAttributes === 'object') {
      return customAttributes?.livestock || customAttributes || {};
    }

    if (typeof customAttributes === 'string') {
      try {
        const parsed = JSON.parse(customAttributes);
        return parsed?.livestock || parsed || {};
      } catch {
        return {};
      }
    }

    return {};
  };

  const parseObjectValue = (value: any): Record<string, any> => {
    if (!value) return {};

    if (typeof value === 'object') {
      return value;
    }

    if (typeof value === 'string') {
      try {
        const parsed = JSON.parse(value);
        return parsed && typeof parsed === 'object' ? parsed : {};
      } catch {
        return {};
      }
    }

    return {};
  };

  const normalizeIntendedUse = (value: any) => {
    if (Array.isArray(value)) {
      return value.filter(Boolean);
    }

    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (!trimmed) return undefined;

      if (trimmed.includes(',')) {
        return trimmed
          .split(',')
          .map((part) => part.trim())
          .filter(Boolean);
      }

      return trimmed;
    }

    return undefined;
  };

  const parseAgeFromLegacyValue = (value: any) => {
    if (typeof value !== 'string') {
      return { age: undefined, ageUnit: undefined };
    }

    const trimmed = value.trim();
    if (!trimmed) {
      return { age: undefined, ageUnit: undefined };
    }

    const match = trimmed.match(/^(\d+(?:\.\d+)?)\s*(.*)$/);
    if (!match) {
      return { age: trimmed, ageUnit: undefined };
    }

    const [, age, ageUnit] = match;
    return {
      age,
      ageUnit: ageUnit?.trim() || undefined,
    };
  };

  const buildLivestockDetailsFromRawData = (
    rawData?: LivestockRawData | null
  ): LivestockDetailsData | null => {
    if (!rawData) return null;

    const normalizedRawData = parseObjectValue(rawData);
    const parsedSummary = parseObjectValue(normalizedRawData?.productSummary);
    const parsedAttributes = parseObjectValue(normalizedRawData?.attributes);
    const parsedProductData = parseObjectValue(normalizedRawData?.productData);
    const parsedProductDataAttrs = parseObjectValue(parsedProductData?.attributes);
    const summary = {
      ...normalizedRawData,
      ...parsedSummary,
    };
    const attributes = {
      ...normalizedRawData,
      ...parsedAttributes,
    };
    const shipment = parseObjectValue(normalizedRawData?.shipmentDetails);

    // Parse customAttributes from both attributes and productData.attributes
    const customFromAttrs = parseCustomLivestockAttributes(attributes?.customAttributes);
    const customFromProductData = parseCustomLivestockAttributes(parsedProductDataAttrs?.customAttributes);
    const custom = {
      ...customFromAttrs,
      ...customFromProductData, // productData takes precedence
    };
    const legacyAge = parseAgeFromLegacyValue(
      attributes?.livestockAge || summary?.livestockAge
    );

    const resolvedAnimalType =
      shipment?.animalType ||
      attributes?.animalType ||
      attributes?.species ||
      shipment?.species ||
      summary?.animalType ||
      summary?.productType;

    const resolvedHeadcount =
      shipment?.headcount ??
      attributes?.headcount ??
      summary?.headcount ??
      custom?.headcount;

    const resolvedAverageWeight =
      summary?.averageWeightKg ??
      attributes?.averageWeightKg ??
      summary?.livestockWeight ??
      attributes?.livestockWeight ??
      custom?.averageWeightKg;

    const certificates = normalizeHealthCertificates(
      attributes?.healthCertificates ?? summary?.healthCertificates ?? custom?.healthCertificates,
      attributes?.productHealthDocument || summary?.productHealthDocument
    );

    return {
      animalType: resolvedAnimalType,
      breed: shipment?.breed || attributes?.breed || summary?.breed,
      totalHeadcountAvailable: resolvedHeadcount,
      averageWeightKg: resolvedAverageWeight,
      transportType:
        shipment?.transportType ||
        attributes?.transportType ||
        summary?.transportType ||
        custom?.transportType,
      age:
        attributes?.age ??
        summary?.age ??
        custom?.age ??
        legacyAge.age,
      ageUnit:
        attributes?.ageUnit ||
        summary?.ageUnit ||
        custom?.ageUnit ||
        legacyAge.ageUnit,
      gender: attributes?.gender || summary?.gender || custom?.gender,
      intendedUse: normalizeIntendedUse(
        attributes?.intendedUse ??
          summary?.intendedUse ??
          custom?.intendedUse ??
          attributes?.livestockIntendedUse ??
          summary?.livestockIntendedUse
      ),
      vaccinationStatus:
        attributes?.vaccinationStatus ||
        summary?.vaccinationStatus ||
        custom?.vaccinationStatus,
      lastVetCheckDate:
        attributes?.lastVetCheckDate ||
        attributes?.vetCheckDate ||
        summary?.lastVetCheckDate ||
        summary?.vetCheckDate ||
        custom?.lastVetCheckDate,
      healthConditionDescription:
        attributes?.healthConditionDescription ||
        attributes?.healthCondition ||
        summary?.healthConditionDescription ||
        summary?.healthCondition ||
        custom?.healthConditionDescription,
      healthCertificates: certificates,
    };
  };

  const normalizedLivestockData = parseObjectValue(livestockData);
  const normalizedLivestockShipmentDetails = parseObjectValue(
    normalizedLivestockData?.shipmentDetails
  );
  const normalizedLivestockSummary = parseObjectValue(
    normalizedLivestockData?.productSummary
  );
  const normalizedLivestockAttributes = parseObjectValue(
    normalizedLivestockData?.attributes
  );

  const shipmentTypeFromRaw = String(
    normalizedLivestockShipmentDetails?.shipmentType ||
      normalizedLivestockSummary?.productType ||
      normalizedLivestockAttributes?.productType ||
      normalizedLivestockData?.productType ||
      normalizedLivestockData?.shipmentType ||
      ''
  )
    .trim()
    .toLowerCase();

  const derivedIsLivestock = Boolean(livestockData) || shipmentTypeFromRaw === 'livestock';
  const resolvedLivestockDetails =
    livestockDetails || buildLivestockDetailsFromRawData(normalizedLivestockData);
  const hasLivestockDetails = Boolean(
    (isLivestockProduct || derivedIsLivestock) && resolvedLivestockDetails
  );

  const intendedUseText = Array.isArray(resolvedLivestockDetails?.intendedUse)
    ? resolvedLivestockDetails?.intendedUse.join(', ')
    : resolvedLivestockDetails?.intendedUse || 'N/A';
  const ageText =
    resolvedLivestockDetails?.age !== undefined &&
    resolvedLivestockDetails?.age !== null
      ? `${resolvedLivestockDetails.age}${resolvedLivestockDetails?.ageUnit ? ` ${resolvedLivestockDetails.ageUnit}` : ''}`
      : 'N/A';
  const averageWeightText =
    resolvedLivestockDetails?.averageWeightKg !== undefined &&
    resolvedLivestockDetails?.averageWeightKg !== null
      ? `${resolvedLivestockDetails.averageWeightKg} kg`
      : 'N/A';
  const lastVetCheckText = (() => {
    if (!resolvedLivestockDetails?.lastVetCheckDate) return 'N/A';
    const parsedDate = new Date(resolvedLivestockDetails.lastVetCheckDate);
    if (Number.isNaN(parsedDate.getTime())) return 'N/A';
    return parsedDate.toLocaleDateString('en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  })();
  const healthDescription =
    resolvedLivestockDetails?.healthConditionDescription || 'N/A';
  const shouldClampHealthDescription =
    healthDescription !== 'N/A' && healthDescription.length > 260;
  const healthCertificates: NonNullable<
    LivestockDetailsData['healthCertificates']
  > = Array.isArray(resolvedLivestockDetails?.healthCertificates)
    ? resolvedLivestockDetails?.healthCertificates ?? []
    : [];
  const healthViewerItems = healthCertificates
    .filter((certificate) => Boolean(certificate?.url))
    .map((certificate, index) => ({
      id: certificate?.id || `health-doc-${index + 1}`,
      url: certificate?.url || '',
      type: certificate?.type || 'document',
      name: certificate?.name || `Certificate ${index + 1}`,
    }));

  const routeSource = pickupAddress?.state || pickupAddress?.city || '-';
  const routeDestination = deliveryAddress?.state || deliveryAddress?.city || '-';
  const routeLabel =
    routeSource !== '-' && routeDestination !== '-'
      ? `${routeSource} -> ${routeDestination}`
      : '-';

  const currentLocationLabel =
    [pickupAddress?.city, pickupAddress?.state, pickupAddress?.country]
      .filter(Boolean)
      .join(', ') || '-';

  const parseEstimatedArrivalFromWindow = (pickupWindow?: string) => {
    if (!pickupWindow || typeof pickupWindow !== 'string') return '-';
    const endWindow = pickupWindow.split('to')[1]?.trim();
    if (!endWindow) return '-';
    const endDate = new Date(endWindow);
    if (Number.isNaN(endDate.getTime())) return '-';
    const diffInDays = Math.max(
      Math.ceil(
        (endDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
      ),
      0
    );
    return `${diffInDays} ${diffInDays === 1 ? 'Day' : 'Days'}`;
  };

  const estimatedArrivalLabel =
    normalizedLivestockShipmentDetails?.estimatedArrival ||
    parseEstimatedArrivalFromWindow(
      normalizedLivestockShipmentDetails?.pickupWindow
    );

  const allowedRerouteRadiusValue =
    normalizedLivestockShipmentDetails?.allowedRerouteRadius ??
    normalizedLivestockShipmentDetails?.rerouteRadius ??
    '-';

  const allowedRerouteRadiusLabel =
    allowedRerouteRadiusValue === '-' ||
    allowedRerouteRadiusValue === null ||
    allowedRerouteRadiusValue === undefined ||
    allowedRerouteRadiusValue === ''
      ? '-'
      : `${allowedRerouteRadiusValue} miles`;

  const healthComplianceDocs =
    healthCertificates.length > 0
      ? healthCertificates.map((doc, index) => ({
          id: doc?.id || `health-doc-${index + 1}`,
          name: doc?.name || `Certificate ${index + 1}`,
          size:
            (doc as any)?.size ||
            (doc as any)?.fileSize ||
            (doc as any)?.file_size ||
            '-',
          url: doc?.url,
        }))
      : [
          { id: 'health-cert', name: 'Health Certificate.pdf', size: '2.4 MB', url: '' },
          { id: 'vet-clearance', name: 'Veterinary Clearance.docx', size: '1.1 MB', url: '' },
          { id: 'vaccination-records', name: 'Vaccination Records.pdf', size: '3.8 MB', url: '' },
        ];

  // const hasMappedAddressData =
  //   deliverySectionData.hasData || pickupSectionData.hasData;

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        {hasLivestockDetails ? 'Livestock Details' : 'Transport Details'}
      </div>
      <div className={styles.body}>
        <div className={styles.leftColumn}>
          {hasLivestockDetails && !livestockEnhancedView && (
            <div className={styles.section}>
              <div className={styles.sectionTitle}>Livestock Information</div>

              <div className={styles.rowItem}>
                <span className={styles.label}>Species</span>
                <span className={styles.value}>
                  {resolvedLivestockDetails?.animalType || 'N/A'}
                </span>
              </div>
              <div className={styles.rowItem}>
                <span className={styles.label}>Breed</span>
                <span className={styles.value}>
                  {resolvedLivestockDetails?.breed || 'N/A'}
                </span>
              </div>
              <div className={styles.rowItem}>
                <span className={styles.label}>Total Headcount Available</span>
                <span className={styles.value}>
                  {resolvedLivestockDetails?.totalHeadcountAvailable !== undefined &&
                  resolvedLivestockDetails?.totalHeadcountAvailable !== null &&
                  String(resolvedLivestockDetails?.totalHeadcountAvailable) !== ''
                    ? `${resolvedLivestockDetails.totalHeadcountAvailable} Head`
                    : 'N/A'}
                </span>
              </div>
              <div className={styles.rowItem}>
                <span className={styles.label}>Average Weight</span>
                <span className={styles.value}>{averageWeightText}</span>
              </div>
              <div className={styles.rowItem}>
                <span className={styles.label}>Transport Type</span>
                <span className={styles.value}>
                  {resolvedLivestockDetails?.transportType || '-'}
                </span>
              </div>
              <div className={styles.rowItem}>
                <span className={styles.label}>Age</span>
                <span className={styles.value}>{ageText}</span>
              </div>
              <div className={styles.rowItem}>
                <span className={styles.label}>Gender</span>
                <span className={styles.value}>
                  {resolvedLivestockDetails?.gender || '-'}
                </span>
              </div>
              <div className={styles.rowItem}>
                <span className={styles.label}>Intended Use</span>
                <span className={styles.value}>{intendedUseText}</span>
              </div>
              <div className={styles.rowItem}>
                <span className={styles.label}>Vaccination Status</span>
                <span className={styles.value}>
                  {resolvedLivestockDetails?.vaccinationStatus || '-'}
                </span>
              </div>
              <div className={styles.rowItem}>
                <span className={styles.label}>Last Vet Check Date</span>
                <span className={styles.value}>{lastVetCheckText}</span>
              </div>
              <div className={styles.healthSection}>
                <div className={styles.healthTitle}>Health Condition Description</div>
                <div
                  className={`${styles.healthDescription} ${
                    !isHealthDescriptionExpanded && shouldClampHealthDescription
                      ? styles.healthDescriptionClamped
                      : ''
                  }`}
                >
                  {healthDescription}
                </div>
                {shouldClampHealthDescription && (
                  <button
                    type="button"
                    className={styles.toggleHealthButton}
                    onClick={() =>
                      setIsHealthDescriptionExpanded((prev) => !prev)
                    }
                  >
                    {isHealthDescriptionExpanded ? 'See less' : 'See more'}
                  </button>
                )}
              </div>
              {healthViewerItems.length > 0 && (
                <div className={styles.healthSection}>
                  <div className={styles.rowItem}>
                    <span className={styles.label}>
                      Health Certificates ({healthViewerItems.length})
                    </span>
                    <button
                      type="button"
                      className={styles.healthViewerButton}
                      onClick={() => setIsHealthViewerOpen(true)}
                    >
                      Open Document Viewer
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {hasLivestockDetails && livestockEnhancedView && (
            <>
              <div className={styles.section}>
                <div className={styles.sectionTitle}>Shipment Details</div>
                <div className={styles.shipmentMetricsGrid}>
                  <div className={styles.shipmentMetric}>
                    <span className={styles.shipmentMetricLabel}>Headcount</span>
                    <span className={styles.shipmentMetricValue}>
                      {resolvedLivestockDetails?.totalHeadcountAvailable !== undefined &&
                      resolvedLivestockDetails?.totalHeadcountAvailable !== null &&
                      String(resolvedLivestockDetails?.totalHeadcountAvailable) !== ''
                        ? `${resolvedLivestockDetails.totalHeadcountAvailable} Head`
                        : '-'}
                    </span>
                  </div>
                  <div className={styles.shipmentMetric}>
                    <span className={styles.shipmentMetricLabel}>Breed</span>
                    <span className={styles.shipmentMetricValue}>
                      {resolvedLivestockDetails?.breed || '-'}
                    </span>
                  </div>
                  <div className={styles.shipmentMetric}>
                    <span className={styles.shipmentMetricLabel}>Average Weight</span>
                    <span className={styles.shipmentMetricValue}>{averageWeightText}</span>
                  </div>
                  <div className={styles.shipmentMetric}>
                    <span className={styles.shipmentMetricLabel}>Route</span>
                    <span className={styles.shipmentMetricValue}>{routeLabel}</span>
                  </div>
                </div>
              </div>

              <div className={styles.section}>
                <div className={styles.sectionTitle}>Health & Compliance</div>
                <div className={styles.healthComplianceGrid}>
                  {healthComplianceDocs.map((doc) => (
                    <div key={doc.id} className={styles.healthComplianceCard}>
                      <div className={styles.healthComplianceName}>{doc.name}</div>
                      <div className={styles.healthComplianceSize}>{doc.size}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className={styles.section}>
                <div className={styles.sectionTitle}>Transport Details</div>
                <div className={styles.sectionTitleMuted}>Current Transit Status</div>
                <div className={styles.rowItem}>
                  <span className={styles.label}>Current Location</span>
                  <span className={styles.value}>{currentLocationLabel}</span>
                </div>
                <div className={styles.rowItem}>
                  <span className={styles.label}>Original Route</span>
                  <span className={styles.value}>{routeLabel}</span>
                </div>
                <div className={styles.rowItem}>
                  <span className={styles.label}>Estimated Arrival</span>
                  <span className={styles.value}>{estimatedArrivalLabel}</span>
                </div>
                <div className={styles.rowItem}>
                  <span className={styles.label}>Allowed Reroute Radius</span>
                  <span className={styles.value}>{allowedRerouteRadiusLabel}</span>
                </div>
              </div>
            </>
          )}

          {!hasLivestockDetails && hasPackages && (
            <div className={styles.packagesScrollContainer}>
              {packages.map((pkg, index) => {
                const isExpanded = expandedPackages.has(index);

                return (
                  <div key={index} className={styles.packageAccordion}>
                    <div
                      className={styles.packageHeader}
                      onClick={() => togglePackage(index)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          togglePackage(index);
                        }
                      }}
                    >
                      <span className={styles.packageTitle}>
                        Package {index + 1}
                      </span>
                      <span className={styles.packageIcon}>
                        {isExpanded ? '−' : '+'}
                      </span>
                    </div>

                    {isExpanded && (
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
            </div>
          )}

          {!hasLivestockDetails && hasTracker && integrityTracker && (
            <div className={styles.section}>
              <div className={styles.sectionTitle}>
              Tracker Requirement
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
                  {formatCurrency(trackerData?.trackerCost)} {trackerData?.trackerOn}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className={styles.rightColumn}>
          {hasAddressSection && (
            <>
              {!hidePreparationAddress && preparationAddressDetails.hasData && !hideDeliveryAddress && (
                <div className={styles.addressSection}>
                  <div className={styles.addressSectionTitle}>
                    Delivery Address
                  </div>
                  {preparationAddressDetails.addressLableName && (
                    <div className={styles.addressMeta}>
                      {preparationAddressDetails.addressLableName}
                    </div>
                  )}
                  {preparationAddressDetails.firmName && (
                    <div className={styles.addressMeta}>
                      {preparationAddressDetails.firmName}
                    </div>
                  )}
                  {preparationAddressDetails.addressLine1 && (
                    <div className={styles.addressLine}>
                      {preparationAddressDetails.addressLine1}
                    </div>
                  )}
                  {preparationAddressDetails.addressLine2 && (
                    <div className={styles.addressLine}>
                      {preparationAddressDetails.addressLine2}
                    </div>
                  )}
                  {(preparationAddressDetails.contactName || preparationAddressDetails.contactPhone) && (
                    <div className={styles.contactName}>
                      {[preparationAddressDetails.contactName, preparationAddressDetails.contactPhone].filter(Boolean).join(' | ')}
                    </div>
                  )}
                  {preparationAddressDetails.email && (
                    <div className={styles.contactPhone}>
                      {preparationAddressDetails.email}
                    </div>
                  )}
                </div>
              )}
              {finalDeliveryAddressDetails.hasData && (
                <div className={styles.addressSection}>
                  <div className={styles.addressSectionTitle}>{pickupAddressTitle}</div>
                  {finalDeliveryAddressDetails.addressLableName && (
                    <div className={styles.addressMeta}>
                      {finalDeliveryAddressDetails.addressLableName}
                    </div>
                  )}
                  {finalDeliveryAddressDetails.firmName && (
                    <div className={styles.addressMeta}>
                      {finalDeliveryAddressDetails.firmName}
                    </div>
                  )}
                  {finalDeliveryAddressDetails.addressLine1 && (
                    <div className={styles.addressLine}>
                      {finalDeliveryAddressDetails.addressLine1}
                    </div>
                  )}
                  {finalDeliveryAddressDetails.addressLine2 && (
                    <div className={styles.addressLine}>
                      {finalDeliveryAddressDetails.addressLine2}
                    </div>
                  )}
                  {(finalDeliveryAddressDetails.contactName || finalDeliveryAddressDetails.contactPhone) && (
                    <div className={styles.contactName}>
                      {[finalDeliveryAddressDetails.contactName, finalDeliveryAddressDetails.contactPhone].filter(Boolean).join(' | ')}
                    </div>
                  )}
                  {finalDeliveryAddressDetails.email && (
                    <div className={styles.contactPhone}>
                      {finalDeliveryAddressDetails.email}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
      <AttachmentViewer
        isOpen={isHealthViewerOpen}
        onClose={() => setIsHealthViewerOpen(false)}
        attachments={healthViewerItems}
        initialIndex={0}
      />
    </div>
  );
};
