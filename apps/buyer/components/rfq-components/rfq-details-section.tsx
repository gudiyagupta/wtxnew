'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import styles from './new-rfq.module.css';
import parse from 'html-react-parser';
import AttachmentViewer from '../../components/message/attachment-viewer';
import { PackageDimensionRows } from '@wtx/shared/ui';

interface RFQDetailsSectionProps {
  rfqData?: {
    id?: string;
    productName?: string;
    productId?: string;
    createdAt?: string;
    quantity?: number;
    unit?: string;
    shipmentType?: string;
    shipmentDetails?: {
      transportType?: string;
      shipmentType?: string;
      inTransitTradePermission?: boolean;
    };
    transportedBy?: string;
    species?: string;
    breed?: string;
    headcount?: number | string;
    avgWeightPerAnimal?: number | string;
    livestockTransportDetails?: {
      animalType?: string | null;
      species?: string | null;
      breed?: string | null;
      headcount?: number | string | null;
      avgWeightPerAnimal?: number | string | null;
      transportType?: string | null;
    };
    livestockData?: {
      productSummary?: {
        productType?: string;
        livestockWeight?: string | number;
        livestockAge?: string;
        livestockGender?: string;
        livestockIntendedUse?: string;
        averageWeightKg?: string | number;
        age?: string | number;
        ageUnit?: string;
        gender?: string;
        intendedUse?: string | string[];
        vaccinationStatus?: string;
        vetCheckDate?: string;
        lastVetCheckDate?: string;
        healthCondition?: string;
        healthConditionDescription?: string;
        healthCertificates?: string[];
        productHealthDocument?: string;
        pickupWindow?: string;
        loadingFacilityAvailable?: boolean;
        holdingPenAvailable?: boolean;
        specialHandlingInstructions?: string;
        farmName?: string;
        farmLocation?: {
          country?: string;
          zipCode?: string;
          city?: string;
          addressLine1?: string;
          addressLine2?: string;
          state?: string;
          latitude?: string;
          longitude?: string;
        };
      };
      attributes?: Record<string, any>;
      shipmentDetails?: {
        headcount?: number | string;
        breed?: string;
        species?: string;
        transportType?: string;
        animalType?: string;
      };
    };
    livestockConditionDeclaration?: {
      vaccinationStatus?: string;
      lastVetCheckDate?: string;
      healthDescription?: string;
      healthCertificate?: Array<{
        name?: string;
        url?: string;
        desc?: string;
        type?: string;
        id?: string;
      }>;
    };
    integrityTracker?: boolean;
    additionalNotes?: string;
    requiredTracker?: boolean;
    farmName?: string;
    category?: {
      name?: string;
    };
    subCategory?: {
      name?: string;
    };
    categoryName?: string;
    subcategoryName?: string;
    sellerName?: string;
    sellerId?: string;
    productType?: string;
    buyerData?: {
      fullName?: string;
      name?: string;
      phone?: string;
      businessName?: string;
    };
    transxName?: string;
    PackageDimensions?: {
      length?: number;
      width?: number;
      height?: number;
      weight?: number;
      measurementUnit?: string;
      dimensionUnit?: string;
      unit?: string;
      weightUnit?: string;
      boxCount?: number;
      packageType?: string;
      boxDimensions?: { length?: number; width?: number; height?: number; weightUnit?: string; weightPerBox?: number; numberOfBoxes?: number; dimensionUnit?: string };
      bagDimensions?: { weightUnit?: string; weightPerBag?: number; numberOfBags?: number };
      barrelDimensions?: { diameter?: number; height?: number; weightUnit?: string; weightPerBarrel?: number; numberOfBarrels?: number; dimensionUnit?: string };
      containerDimensions?: { length?: number; width?: number; height?: number; weightUnit?: string; weightPerContainer?: number; numberOfContainers?: number; dimensionUnit?: string };
    };
    packageData?: Array<{
      packageType?: string;
      boxDimensions?: { dimensionUnit?: string | null; length?: number | null; width?: number | null; height?: number | null; weightUnit?: string | null; weightPerBox?: number | null; numberOfBoxes?: number | null } | null;
      bagDimensions?: { weightUnit?: string | null; weightPerBag?: number | null; numberOfBags?: number | null } | null;
      barrelDimensions?: { dimensionUnit?: string | null; diameter?: number | null; height?: number | null; weightUnit?: string | null; weightPerBarrel?: number | null; numberOfBarrels?: number | null } | null;
      containerDimensions?: { dimensionUnit?: string | null; length?: number | null; width?: number | null; height?: number | null; weightUnit?: string | null; weightPerContainer?: number | null; numberOfContainers?: number | null } | null;
    }>;
    packageDimensions?: Array<{
      length?: number;
      width?: number;
      height?: number;
      weight?: number;
      measurementUnit?: string;
      dimensionUnit?: string;
      unit?: string;
      boxCount?: number;
      packageType?: string;
      bagDimensions?: { weightUnit?: string; weightPerBag?: number; numberOfBags?: number };
      barrelDimensions?: { diameter?: number; dimensionUnit?: string; height?: number; weightUnit?: string; weightPerBarrel?: number; numberOfBarrels?: number };
      boxDimensions?: { dimensionUnit?: string; length?: number; width?: number; height?: number; weightUnit?: string; weightPerBox?: number; numberOfBoxes?: number };
      containerDimensions?: { dimensionUnit?: string; length?: number; width?: number; height?: number; weightUnit?: string; weightPerContainer?: number; numberOfContainers?: number };
    }>;
    deliveryData?: Array<{
      packageType?: string;
      PackageDimensions?: {
        length?: number;
        width?: number;
        height?: number;
        weight?: number;
        measurementUnit?: string;
        dimensionUnit?: string;
        unit?: string;
        weightUnit?: string;
        boxCount?: number;
        packageType?: string;
        allocatedBoxCount?: number;
        remainingBoxCount?: number;
      };
      packageData?: Array<{
        packageType?: string;
        boxDimensions?: { length?: number; width?: number; height?: number; weightUnit?: string; weightPerBox?: number; numberOfBoxes?: number; dimensionUnit?: string } | null;
        bagDimensions?: { weightUnit?: string; weightPerBag?: number; numberOfBags?: number } | null;
        barrelDimensions?: { diameter?: number; height?: number; weightUnit?: string; weightPerBarrel?: number; numberOfBarrels?: number; dimensionUnit?: string } | null;
        containerDimensions?: { length?: number; width?: number; height?: number; weightUnit?: string; weightPerContainer?: number; numberOfContainers?: number; dimensionUnit?: string } | null;
      }>;
    }>;
    pickupAddress?: {
      addressLine1?: string;
      addressLine2?: string;
      city?: string;
      state?: string;
      country?: string;
      zipCode?: string;
      phone?: string;
      farmName?: string;
      sellerName?: string;
      addressLableName?: string;
      contactName?: string;
      email?: string;
      phoneNumber?: string;
      isDefault?: boolean;
    };
    pickUpAddress?: {
      addressLine1?: string;
      addressLine2?: string;
      city?: string;
      state?: string;
      country?: string;
      zipCode?: string;
      phone?: string;
      farmName?: string;
      sellerName?: string;
      addressLableName?: string;
      contactName?: string;
      email?: string;
      phoneNumber?: string;
      isDefault?: boolean;
    };
    deliveryAddress?: {
      addressLine1?: string;
      addressLine2?: string;
      city?: string;
      state?: string;
      country?: string;
      zipCode?: string;
      phone?: string;
    } | Array<{
      addressLine1?: string;
      addressLine2?: string;
      city?: string;
      state?: string;
      country?: string;
      zipCode?: string;
      phone?: string;
    }>;
  };
  quoteData?: {
    id?: string;
    productId?: string;
    sellerId?: string;
    productName?: string;
    productQuotePrice?: number;
    overallPrice?: number;
    estimateTime?: number | number[];
    additionalNotes?: string;
    shipmentType?: string;
    shipmentDetails?: {
      transportType?: string;
      shipmentType?: string;
      inTransitTradePermission?: boolean;
    };
    transportedBy?: string;
    livestockTransportDetails?: {
      animalType?: string | null;
      species?: string | null;
      breed?: string | null;
      headcount?: number | string | null;
      avgWeightPerAnimal?: number | string | null;
      transportType?: string | null;
    };
    livestockData?: {
      productSummary?: {
        productType?: string;
        livestockWeight?: string | number;
        livestockAge?: string;
        livestockGender?: string;
        livestockIntendedUse?: string;
        averageWeightKg?: string | number;
        age?: string | number;
        ageUnit?: string;
        gender?: string;
        intendedUse?: string | string[];
        vaccinationStatus?: string;
        vetCheckDate?: string;
        lastVetCheckDate?: string;
        healthCondition?: string;
        healthConditionDescription?: string;
        healthCertificates?: string[];
        productHealthDocument?: string;
        pickupWindow?: string;
        loadingFacilityAvailable?: boolean;
        holdingPenAvailable?: boolean;
        specialHandlingInstructions?: string;
        farmName?: string;
        farmLocation?: {
          country?: string;
          zipCode?: string;
          city?: string;
          addressLine1?: string;
          addressLine2?: string;
          state?: string;
          latitude?: string;
          longitude?: string;
        };
      };
      attributes?: Record<string, any>;
      shipmentDetails?: {
        headcount?: number | string;
        breed?: string;
        species?: string;
        transportType?: string;
        animalType?: string;
      };
    };
    livestockConditionDeclaration?: {
      vaccinationStatus?: string;
      lastVetCheckDate?: string;
      healthDescription?: string;
      healthCertificate?: Array<{
        name?: string;
        url?: string;
        desc?: string;
        type?: string;
        id?: string;
      }>;
    };
    farmName?: string;
    sellerData?: {
      businessName?: string;
      fullName?: string;
    };
    goxData?: {
      businessName?: string;
      fullName?: string;
    };
    buyerData?: {
      businessName?: string;
      fullName?: string;
    };
    furtherNegotiationPossible?: boolean;
    sellerName?: string;
    transxName?: string;
    ppdName?: string;
    pickUpAddress?: {
      addressLine1?: string;
      addressLine2?: string;
      city?: string;
      state?: string;
      country?: string;
      zipCode?: string;
      phone?: string;
      farmName?: string;
      sellerName?: string;
      addressLableName?: string;
      contactName?: string;
      email?: string;
      phoneNumber?: string;
      isDefault?: boolean;
    };
    pickupAddress?: {
      addressLine1?: string;
      addressLine2?: string;
      city?: string;
      state?: string;
      country?: string;
      zipCode?: string;
      phone?: string;
      farmName?: string;
      sellerName?: string;
      addressLableName?: string;
      contactName?: string;
      email?: string;
      phoneNumber?: string;
      isDefault?: boolean;
    };
    deliveryAddress?: {
      addressLine1?: string;
      addressLine2?: string;
      city?: string;
      state?: string;
      country?: string;
      zipCode?: string;
      phone?: string;
    };
    materialsDeliveryAddress?: {
      addressLine1?: string;
      addressLine2?: string;
      city?: string;
      state?: string;
      country?: string;
      zipCode?: string;
      phone?: string;
    };
    packageDimensions?: Array<{
      length?: number;
      width?: number;
      height?: number;
      weight?: number;
      measurementUnit?: string;
      dimensionUnit?: string;
      unit?: string;
      boxCount?: number;
      packageType?: string;
      bagDimensions?: { weightUnit?: string; weightPerBag?: number; numberOfBags?: number };
      barrelDimensions?: { diameter?: number; dimensionUnit?: string; height?: number; weightUnit?: string; weightPerBarrel?: number; numberOfBarrels?: number };
      boxDimensions?: { dimensionUnit?: string; length?: number; width?: number; height?: number; weightUnit?: string; weightPerBox?: number; numberOfBoxes?: number };
      containerDimensions?: { dimensionUnit?: string; length?: number; width?: number; height?: number; weightUnit?: string; weightPerContainer?: number; numberOfContainers?: number };
    }>;
    packageData?: Array<{
      packageType?: string;
      boxDimensions?: { dimensionUnit?: string | null; length?: number | null; width?: number | null; height?: number | null; weightUnit?: string | null; weightPerBox?: number | null; numberOfBoxes?: number | null } | null;
      bagDimensions?: { weightUnit?: string | null; weightPerBag?: number | null; numberOfBags?: number | null } | null;
      barrelDimensions?: { dimensionUnit?: string | null; diameter?: number | null; height?: number | null; weightUnit?: string | null; weightPerBarrel?: number | null; numberOfBarrels?: number | null } | null;
      containerDimensions?: { dimensionUnit?: string | null; length?: number | null; width?: number | null; height?: number | null; weightUnit?: string | null; weightPerContainer?: number | null; numberOfContainers?: number | null } | null;
    }>;
    PackageDimensions?: {
      length?: number;
      width?: number;
      height?: number;
      weight?: number;
      measurementUnit?: string;
      dimensionUnit?: string;
      unit?: string;
      weightUnit?: string;
      boxCount?: number;
      packageType?: string;
      boxDimensions?: { length?: number; width?: number; height?: number; weightUnit?: string; weightPerBox?: number; numberOfBoxes?: number; dimensionUnit?: string };
      bagDimensions?: { weightUnit?: string; weightPerBag?: number; numberOfBags?: number };
      barrelDimensions?: { diameter?: number; height?: number; weightUnit?: string; weightPerBarrel?: number; numberOfBarrels?: number; dimensionUnit?: string };
      containerDimensions?: { length?: number; width?: number; height?: number; weightUnit?: string; weightPerContainer?: number; numberOfContainers?: number; dimensionUnit?: string };
    };
    trackerData?: {
      pallets?: number;
      boxesPerPallet?: number;
      trackerPerPallet?: number;
      trackerRequired?: number;
      trackerCost?: number;
    };
    category?: {
      name?: string;
    };
    subCategory?: {
      name?: string;
    };
  };
  sourcing?: string;
  className?: string;
  isInvited?: boolean;
}

// Helper function to format pickup address as: "<addressLine1> <addressLine2 or city>"
// then "<country> <state> <zipCode>" — each of city/state is used exactly once so
// they never repeat across lines even when city and state happen to share a name.
const formatPickupAddress = (pickUpAddress?: any) => {
  if (!pickUpAddress) return null;
  const lines = [];

  const line1 = [
    pickUpAddress.addressLine1,
    pickUpAddress.addressLine2 || pickUpAddress.city,
  ]
    .filter(Boolean)
    .join(' ');
  if (line1) lines.push(line1);

  const line2 = [pickUpAddress.country, pickUpAddress.state, pickUpAddress.zipCode]
    .filter(Boolean)
    .join(' ');
  if (line2) lines.push(line2);

  return lines.length > 0 ? lines : null;
};

// Generic formatter for pickup/drop address lines
const formatAddressLines = (address?: any) => {
  if (!address) return null;
  const lines: string[] = [];
  const line1 = [address.addressLine1, address.addressLine2].filter(Boolean).join(' ');
  if (line1) lines.push(line1);
  const line2 = [address.city, address.state, address.zipCode].filter(Boolean).join(', ');
  if (line2) lines.push(line2);
  if (address.country) lines.push(address.country);
  return lines.length > 0 ? lines : null;
};

// Long free-text detail values (health condition, special handling) are clamped to a
// short preview and expanded on demand so the card does not stretch endlessly.
const ExpandableDetailValue = ({ text }: { text: string }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isClamped, setIsClamped] = useState(false);
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = textRef.current;
    if (!node) return;

    // Only measure while collapsed - once expanded the text no longer overflows,
    // but the toggle must stay visible so it can be collapsed again.
    if (isExpanded) return;

    const checkClamped = () => {
      setIsClamped(node.scrollHeight - node.clientHeight > 1);
    };

    checkClamped();

    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(checkClamped);
    observer.observe(node);
    return () => observer.disconnect();
  }, [text, isExpanded]);

  return (
    <span className={styles.expandableValue}>
      <span
        ref={textRef}
        className={`${styles.detailValue} ${styles.expandableValueText} ${
          isExpanded ? '' : styles.expandableValueClamped
        }`}
      >
        {text}
      </span>
      {isClamped && (
        <button
          type="button"
          className={styles.expandableValueToggle}
          onClick={() => setIsExpanded((prev) => !prev)}
        >
          {isExpanded ? 'See Less' : 'See More'}
        </button>
      )}
    </span>
  );
};

export default function RFQDetailsSection({
  rfqData,
  quoteData,
  sourcing,
  className = '',
  isInvited = false,
}: RFQDetailsSectionProps) {
  const isTransxRFQ = sourcing === 'TransxRFQ';
  const isPpdRFQ = sourcing === 'PpdrRFQ';
  const [packageOpenState, setPackageOpenState] = useState<Record<number, boolean>>({});
  const [isHealthViewerOpen, setIsHealthViewerOpen] = useState(false);
  const [healthViewerInitialIndex, setHealthViewerInitialIndex] = useState(0);

  // Extract livestock data from rfqData or quoteData
  const livestockData = rfqData?.livestockData || quoteData?.livestockData || null;
  const productSummary = livestockData?.productSummary || null;
  const livestockConditionDeclaration = rfqData?.livestockConditionDeclaration || quoteData?.livestockConditionDeclaration || null;

  const productSnapshot =
    (quoteData as any)?.productDetails ||
    (quoteData as any)?.productData ||
    (rfqData as any)?.productDetails ||
    (rfqData as any)?.productData ||
    null;

  // Get customAttributes from livestock data or productData
  const customLivestockAttrs = useMemo(() => {
    // Try from productData.attributes.customAttributes.livestock
    const productAttrs = (productSnapshot as any)?.attributes;
    const customFromProduct = productAttrs?.customAttributes?.livestock;

    // Try from livestockData.attributes.customAttributes.livestock
    const livestockCustomAttrs = livestockData?.attributes?.customAttributes?.livestock;

    return customFromProduct || livestockCustomAttrs || {};
  }, [productSnapshot, livestockData]);

  const livestockAttrs =
    (productSnapshot as any)?.livestockAttributes ||
    (quoteData as any)?.livestockAttributes ||
    (rfqData as any)?.livestockAttributes ||
    {};
  const livestockTransportDetails =
    quoteData?.livestockTransportDetails ||
    rfqData?.livestockTransportDetails ||
    null;
  const isLivestockProduct = useMemo(() => {
    const unitType = String(
      (productSnapshot as any)?.unitType || rfqData?.unit || ''
    )
      .trim()
      .toLowerCase();
    const shipmentType = String(
      rfqData?.shipmentDetails?.shipmentType ||
        quoteData?.shipmentDetails?.shipmentType ||
        rfqData?.shipmentType ||
        quoteData?.shipmentType ||
        ''
    )
      .trim()
      .toLowerCase()
      .replace(/[_\s-]+/g, '');
    const productType = String(
      (productSnapshot as any)?.productType ||
        (productSnapshot as any)?.attributes?.productType ||
        (quoteData as any)?.productType ||
        rfqData?.productType ||
        ''
    )
      .trim()
      .toLowerCase();
    // shipmentDetails.shipmentType is the authoritative signal from the backend;
    // livestockTransportDetails/productSummary are always present (nulled) on
    // non-livestock RFQs, so they can't be used to detect livestock on their own.
    if (shipmentType) {
      return shipmentType === 'livestock';
    }
    return (
      unitType === 'head' ||
      productType === 'livestock' ||
      Boolean(livestockTransportDetails) ||
      Boolean(productSummary)
    );
  }, [
    productSnapshot,
    quoteData,
    rfqData?.productType,
    rfqData?.unit,
    rfqData?.shipmentType,
    quoteData?.shipmentType,
    rfqData?.shipmentDetails?.shipmentType,
    quoteData?.shipmentDetails?.shipmentType,
    livestockTransportDetails,
    productSummary,
  ]);
  // Invited and Livestock RFQs never collect a delivery address at quotation time.
  const hideAddressForRule = isInvited || isLivestockProduct;
  const formatLivestockTransportType = (value?: string | null) => {
    const normalized = String(value || '')
      .trim()
      .toLowerCase();
    if (!normalized) return '-';
    if (normalized === 'road') return 'Road Transport';
    if (normalized === 'air') return 'Air Transport';
    if (normalized === 'sea') return 'Sea Transport';
    if (normalized === 'rail') return 'Rail Transport';
    return value || '-';
  };
  const formatLivestockHeadcount = (value?: number | string | null) =>
    value === null || value === undefined || value === ''
      ? '-'
      : `${value} Head`;
  const formatLivestockWeight = (value?: number | string | null) => {
    if (value === null || value === undefined || value === '') return '-';
    const normalized = String(value).trim();
    return /kg$/i.test(normalized) ? normalized : `${normalized} kg`;
  };
  const livestockDetailsData = useMemo(
    () => ({
      species:
        (quoteData as any)?.category?.name ||
        (rfqData as any)?.category?.name ||
        (rfqData as any)?.categoryName ||
        productSummary?.productType ||
        livestockTransportDetails?.animalType ||
        livestockTransportDetails?.species ||
        rfqData?.species ||
        (livestockAttrs as any)?.species ||
        (productSnapshot as any)?.productType ||
        (productSnapshot as any)?.attributes?.productType ||
        'N/A',
      breed: (() => {
        if (productSummary?.livestockWeight && !((quoteData as any)?.subCategory?.name || (rfqData as any)?.subCategory?.name || (rfqData as any)?.subcategoryName)) {
          return productSummary.livestockWeight + ' kg';
        }
        return (
          (quoteData as any)?.subCategory?.name ||
          (rfqData as any)?.subCategory?.name ||
          (rfqData as any)?.subcategoryName ||
          livestockTransportDetails?.breed ||
          rfqData?.breed ||
          (productSnapshot as any)?.attributes?.variety ||
          (productSnapshot as any)?.productName ||
          rfqData?.productName ||
          'N/A'
        );
      })(),
      totalAnimals:
        livestockData?.shipmentDetails?.headcount ??
        livestockTransportDetails?.headcount ??
        rfqData?.headcount ??
        (productSnapshot as any)?.stock ??
        null,
      avgWeightPerAnimal:
        productSummary?.averageWeightKg ??
        livestockTransportDetails?.avgWeightPerAnimal ??
        rfqData?.avgWeightPerAnimal ??
        (livestockAttrs as any)?.averageWeightKg ??
        null,
    }),
    [
      productSummary,
      livestockData?.shipmentDetails?.headcount,
      livestockTransportDetails,
      rfqData?.species,
      rfqData?.breed,
      rfqData?.headcount,
      rfqData?.avgWeightPerAnimal,
      rfqData?.productName,
      livestockAttrs,
      productSnapshot,
      (quoteData as any)?.category?.name,
      (rfqData as any)?.category?.name,
      (rfqData as any)?.categoryName,
      (quoteData as any)?.subCategory?.name,
      (rfqData as any)?.subCategory?.name,
      (rfqData as any)?.subcategoryName,
    ]
  );

  const togglePackage = (index: number) => {
    setPackageOpenState((prev) => ({
      ...prev,
      [index]: !(prev[index] ?? true),
    }));
  };

  // Get pickup address from quote first, then rfq level
  // Handle both pickupAddress and pickUpAddress (with capital U) for compatibility
  const pickupAddress = 
    quoteData?.pickUpAddress || 
    quoteData?.pickupAddress || 
    rfqData?.pickUpAddress ||
    rfqData?.pickupAddress;
  const pickupAddressLines = formatPickupAddress(pickupAddress);
  const pickupFarmName =
    pickupAddress?.farmName ||
    rfqData?.farmName ||
    quoteData?.farmName ||
    '';
  const pickupContactName =
    pickupAddress?.contactName ||
    pickupAddress?.sellerName ||
    rfqData?.sellerName ||
    quoteData?.sellerName ||
    '';
  const pickupContactEmail = pickupAddress?.email || '';
  const pickupContactPhone = (() => {
    const phone =
      pickupAddress?.phone ||
      pickupAddress?.phoneNumber ||
      rfqData?.pickUpAddress?.phone ||
      rfqData?.pickupAddress?.phone ||
      quoteData?.pickUpAddress?.phone ||
      quoteData?.pickupAddress?.phone ||
      '';
    if (!phone) return '';
    return phone.startsWith('+') ? phone : `+${phone}`;
  })();
  
  // Get delivery address - handle both single object and array, and check materialsDeliveryAddress for PPD RFQ
  const getDeliveryAddress = () => {
    // For PPD RFQ, check materialsDeliveryAddress in quote first
    if (sourcing === 'PpdrRFQ' && quoteData?.deliveryAddress) {
      return quoteData.deliveryAddress;
    }
    // Check quote deliveryAddress
    if (quoteData?.deliveryAddress) {
      return Array.isArray(quoteData.deliveryAddress) ? quoteData.deliveryAddress[0] : quoteData.deliveryAddress;
    }
    // Check legacy casing
    // @ts-ignore legacy casing safeguards
    if ((quoteData as any)?.DeliveryAddress) {
      // @ts-ignore legacy casing safeguards
      return (quoteData as any).DeliveryAddress;
    }
    // Check rfq deliveryAddress (can be array or single object)
    if (rfqData?.deliveryAddress) {
      return Array.isArray(rfqData.deliveryAddress) ? rfqData.deliveryAddress[0] : rfqData.deliveryAddress;
    }
    // Check legacy casing
    // @ts-ignore legacy casing safeguards
    if ((rfqData as any)?.DeliveryAddress) {
      // @ts-ignore legacy casing safeguards
      return (rfqData as any).DeliveryAddress;
    }
    return null;
  };
  const dropAddress = getDeliveryAddress();
  const dropAddressLines = formatAddressLines(dropAddress);
  const dropContactName = dropAddress?.contactName || '';
  const dropContactEmail = dropAddress?.email || '';
  const dropContactPhone = (() => {
    const phone = dropAddress?.phone || dropAddress?.phoneNumber || '';
    if (!phone) return '';
    return phone.startsWith('+') ? phone : `+${phone}`;
  })();

  // Determine seller/transx name based on sourcing type
  const sellerName = isTransxRFQ
    ? quoteData?.transxName || rfqData?.buyerData?.businessName || rfqData?.buyerData?.fullName || rfqData?.transxName || 'N/A'
    : quoteData?.sellerData?.businessName || quoteData?.sellerName|| quoteData?.ppdName || 'N/A';
  const shouldShowFallbackSellerName =
    !isTransxRFQ && !(pickupContactName || pickupContactPhone);
  
  // Resolve package dimensions - Transx can have multiple from deliveryData
  // For PPD RFQ, check rfqData.packageDimensions first, then quote level
  const packageList = useMemo(() => {
    const rootPackageData = rfqData?.packageData ?? [];
    return rootPackageData.map((pkg) => ({
      packageType: pkg?.packageType,
      boxDimensions: pkg?.boxDimensions ?? null,
      bagDimensions: pkg?.bagDimensions ?? null,
      barrelDimensions: pkg?.barrelDimensions ?? null,
      containerDimensions: pkg?.containerDimensions ?? null,
    }));
  }, [rfqData?.packageData]);
  console.log("🚀 ~ RFQDetailsSection ~ packageList:", packageList)

  return (
    <div className={className}>
      {/* Transport Details Card */}
      <div className={styles.combinedDetailsCard}>
        <div className={styles.transportHeader} >
          <h3 className={styles.transportTitle}>Transport Details</h3>
        </div>
          <hr className={styles.panelTitleLine}/>

        <div className={styles.transportGrid}>
          {/* Left column: Package + Tracker */}
          <div className={styles.transportLeft}>
            <div className={styles.detailsSubSection}>
              <div className={styles.subSectionTitle}>
                {isLivestockProduct
                  ? 'Livestock Transport Details'
                  : 'Package dimension/weight'}
              </div>
              <div className={styles.subSectionContent}>
                {isLivestockProduct ? (
                  <>
                    <div className={styles.detailItem}>
                      <span className={styles.detailLabel}>Species</span>
                      <span className={styles.detailValue}>
                        {livestockDetailsData.species}
                      </span>
                    </div>
                    <div className={styles.detailItem}>
                      <span className={styles.detailLabel}>Breed</span>
                      <span className={styles.detailValue}>
                        {livestockDetailsData.breed}
                      </span>
                    </div>
                    <div className={styles.detailItem}>
                      <span className={styles.detailLabel}>Total Animals</span>
                      <span className={styles.detailValue}>
                        {formatLivestockHeadcount(
                          livestockDetailsData.totalAnimals
                        )}
                      </span>
                    </div>
                    <div className={styles.detailItem}>
                      <span className={styles.detailLabel}>
                        Average Weight per Animal
                      </span>
                      <span className={styles.detailValue}>
                        {formatLivestockWeight(
                          livestockDetailsData.avgWeightPerAnimal
                        )}
                      </span>
                    </div>
                  </>
                ) : packageList.length > 0 ? (
                  (isTransxRFQ || (sourcing === 'PpdrRFQ' && packageList.length > 1)) ? (
                    <div className={styles.packageList}>
                      {packageList.map((pkg: any, index: number) => {
                        const isOpen = packageOpenState[index] ?? true;
                        const pkgType = pkg?.packageType;
                        return (
                          <div key={index} className={styles.packageItem}>
                            <button
                              type="button"
                              className={styles.packageHeader}
                              onClick={() => togglePackage(index)}
                            >
                              <span className={styles.packageTitle}>
                                Package {index + 1}{pkgType ? ` (${pkgType})` : ''}
                              </span>
                              <span className={styles.packageToggle}>
                                {isOpen ? '-' : '+'}
                              </span>
                            </button>
                            {isOpen && (
                              <div className={styles.packageBody}>
                                <PackageDimensionRows pkg={pkg} stylesMap={styles} />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <PackageDimensionRows pkg={packageList[0]} stylesMap={styles} />
                  )
                ) : (
                  <div className={styles.detailItem}>
                    <span className={styles.detailValue}>N/A</span>
                  </div>
                )}
              </div>
            </div>
 
         {!isLivestockProduct && !isTransxRFQ && (rfqData?.requiredTracker || rfqData?.integrityTracker) && quoteData?.trackerData && (
              <div className={styles.detailsSubSection}>
                <div className={styles.subSectionTitle}>Tracker Requirement</div>
                <div className={styles.subSectionContent}>
                 
                    <>
                      <div className={styles.detailItem}>
                        <span className={styles.detailLabel}>
                          Trackers Required Per box
                        </span>
                        <span className={styles.detailValue}>
                          {quoteData.trackerData.trackerRequired || 'N/A'}
                        </span>
                      </div>
                      <div className={styles.detailItem}>
                        <span className={styles.detailLabel}>Total Cost</span>
                        <span className={styles.detailValue}>
                          {quoteData.trackerData.trackerCost
                            ? `$${Number(
                                quoteData.trackerData.trackerCost
                              ).toFixed(2)}`
                            : 'N/A'}
                        </span>
                      </div>
                    </>
                 
                </div>
              </div>
            )}
          </div>
          {/* Right column: Pickup Address + Seller Name */}
          <div className={styles.transportRight}>
            {isPpdRFQ ? (
              // PPD pickup and delivery are the same facility, so show a single
              // merged address block instead of two identical sections
              <div className={styles.detailsSubSection}>
                <div className={styles.subSectionHeader}>
                  <div className={styles.subSectionTitle}>Material Pickup &amp; Delivery Address</div>
                </div>
                <div className={styles.subSectionContent}>
                  {pickupAddressLines ? (
                    <div className={styles.addressBlock}>
                      {pickupFarmName && (
                        <p className={styles.addressLine}>{pickupFarmName}</p>
                      )}
                      {pickupAddressLines.map((line, index) => (
                        <p key={index} className={styles.addressLine}>
                          {line}
                        </p>
                      ))}
                      {(pickupContactName || pickupContactPhone) && (
                        <p
                          className={`${styles.addressLine} notranslate`}
                          translate="no"
                        >
                          {[pickupContactName, pickupContactPhone]
                            .filter(Boolean)
                            .join(' | ')}
                        </p>
                      )}
                      {pickupContactEmail && (
                        <p
                          className={`${styles.addressLine} notranslate`}
                          translate="no"
                        >
                          {pickupContactEmail}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className={styles.addressBlock}>
                      <p className={styles.addressLine}>N/A</p>
                    </div>
                  )}
                </div>
                {shouldShowFallbackSellerName && (
                  <div
                    className={`${styles.subSectionTitle} notranslate`}
                    translate="no"
                  >
                    {sellerName}
                  </div>
                )}
              </div>
            ) : (
              <>
                <div className={styles.detailsSubSection}>
                  <div className={styles.subSectionHeader}>
                    <div className={styles.subSectionTitle}>Pickup Location</div>
                  </div>
                  <div className={styles.subSectionContent}>
                    {pickupAddressLines ? (
                      <div className={styles.addressBlock}>
                        {pickupFarmName && (
                          <p className={styles.addressLine}>{pickupFarmName}</p>
                        )}
                        {pickupAddressLines.map((line, index) => (
                          <p key={index} className={styles.addressLine}>
                            {line}
                          </p>
                        ))}
                        {(pickupContactName || pickupContactPhone) && (
                          <p
                            className={`${styles.addressLine} notranslate`}
                            translate="no"
                          >
                            {[pickupContactName, pickupContactPhone]
                              .filter(Boolean)
                              .join(' | ')}
                          </p>
                        )}
                        {pickupContactEmail && (
                          <p
                            className={`${styles.addressLine} notranslate`}
                            translate="no"
                          >
                            {pickupContactEmail}
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className={styles.addressBlock}>
                        <p className={styles.addressLine}>N/A</p>
                      </div>
                    )}
                  </div>
                </div>
                {shouldShowFallbackSellerName && (
                   <div
                    className={`${styles.subSectionTitle} notranslate`}
                    translate="no"
                  >
                    {sellerName}
                  </div>
                )}

                {isTransxRFQ && !hideAddressForRule && (
                  <div className={styles.detailsSubSection}>
                    <div className={styles.subSectionHeader}>
                      <div className={styles.subSectionTitle}>Delivery Location</div>
                    </div>
                    <div className={styles.subSectionContent}>
                      {dropAddressLines ? (
                        <div className={styles.addressBlock}>
                          {dropAddressLines.map((line: string, index: number) => (
                            <p key={index} className={styles.addressLine}>
                              {line}
                            </p>
                          ))}
                          {(dropContactName || dropContactPhone) && (
                            <p
                              className={`${styles.addressLine} notranslate`}
                              translate="no"
                            >
                              {[dropContactName, dropContactPhone]
                                .filter(Boolean)
                                .join(' | ')}
                            </p>
                          )}
                          {dropContactEmail && (
                            <p
                              className={`${styles.addressLine} notranslate`}
                              translate="no"
                            >
                              {dropContactEmail}
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className={styles.addressBlock}>
                          <p className={styles.addressLine}>N/A</p>
                        </div>
                      )}
                    </div>
                    {shouldShowFallbackSellerName && (
                      <div
                        className={`${styles.subSectionTitle} notranslate`}
                        translate="no"
                      >
                        {sellerName}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Health Section - for livestock products */}
      {isLivestockProduct && productSummary && (
        <div className={styles.combinedDetailsCard}>
          <div className={styles.transportHeader}>
            <h3 className={styles.transportTitle}>Health Details</h3>
          </div>
          <hr className={styles.panelTitleLine}/>
          <div className={styles.transportGrid}>
            <div className={styles.transportLeft}>
              <div className={styles.detailsSubSection}>
                <div className={styles.subSectionContent}>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Vaccination Status</span>
                    <span className={styles.detailValue}>
                      {livestockConditionDeclaration?.vaccinationStatus || productSummary?.vaccinationStatus || 'N/A'}
                    </span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Last Vet Check Date</span>
                    <span className={styles.detailValue}>
                      {livestockConditionDeclaration?.lastVetCheckDate || productSummary?.lastVetCheckDate || productSummary?.vetCheckDate || 'N/A'}
                    </span>
                  </div>
                  <div className={`${styles.detailItem} ${styles.detailItemLongText}`}>
                    <span className={styles.detailLabel}>Health Condition</span>
                    <ExpandableDetailValue
                      text={livestockConditionDeclaration?.healthDescription || productSummary?.healthCondition || productSummary?.healthConditionDescription || 'N/A'}
                    />
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Loading Facility</span>
                    <span className={styles.detailValue}>
                      {productSummary?.loadingFacilityAvailable ? 'Available' : 'Not Available'}
                    </span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Holding Pen</span>
                    <span className={styles.detailValue}>
                      {productSummary?.holdingPenAvailable ? 'Available' : 'Not Available'}
                    </span>
                  </div>
                  {productSummary?.specialHandlingInstructions && (
                    <div className={`${styles.detailItem} ${styles.detailItemLongText}`}>
                      <span className={styles.detailLabel}>Special Handling</span>
                      <ExpandableDetailValue text={productSummary.specialHandlingInstructions} />
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className={styles.transportRight}>
              {((livestockConditionDeclaration?.healthCertificate?.length ?? 0) > 0 || (productSummary?.healthCertificates?.length ?? 0) > 0) && (
                <div className={styles.detailsSubSection}>
                  <div className={styles.subSectionTitle}>Health Certificates</div>
                  <div className={styles.subSectionContent}>
                    {livestockConditionDeclaration?.healthCertificate?.map((cert: any, index: number) => (
                      <div key={`cond-${index}`} className={styles.detailItem}>
                        <span className={styles.detailLabel}>{cert.name || `Certificate ${index + 1}`}</span>
                        <button
                          type="button"
                          className={styles.viewDocumentBtn}
                          onClick={() => {
                            setHealthViewerInitialIndex(index);
                            setIsHealthViewerOpen(true);
                          }}
                        >
                          View Document
                        </button>
                      </div>
                    ))}
                    {productSummary?.healthCertificates?.map((cert: string, index: number) => (
                      <div key={`prod-${index}`} className={styles.detailItem}>
                        <span className={styles.detailLabel}>Certificate {index + 1 + (livestockConditionDeclaration?.healthCertificate?.length ?? 0)}</span>
                        <button
                          type="button"
                          className={styles.viewDocumentBtn}
                          onClick={() => {
                            setHealthViewerInitialIndex(index + (livestockConditionDeclaration?.healthCertificate?.length ?? 0));
                            setIsHealthViewerOpen(true);
                          }}
                        >
                          View Document
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Additional Notes Section */}
      <div className={styles.notesSection}>
        <div className={styles.sectionTitle}>Additional Notes</div>
        <div className={styles.notesContent}>
          <p className={styles.notesText}>
            {parse(quoteData?.additionalNotes ||
              rfqData?.additionalNotes ||
              'No additional notes available.')}

          </p>
        </div>
        <div className={styles.negotiationText}>
          <p >Further Negotiation Possible</p>
          <span>{quoteData?.furtherNegotiationPossible ? 'Yes' : 'No'}</span>
        </div>
      </div>

      {/* Health Certificate Viewer Modal */}
      {isHealthViewerOpen && ((livestockConditionDeclaration?.healthCertificate?.length ?? 0) > 0 || (productSummary?.healthCertificates?.length ?? 0) > 0) && (
        <AttachmentViewer
          isOpen={isHealthViewerOpen}
          onClose={() => setIsHealthViewerOpen(false)}
          attachments={
            [
              ...(livestockConditionDeclaration?.healthCertificate || []).map((cert) => ({
                url: cert.url || '',
                type: cert.type || 'pdf',
              })),
              ...(productSummary?.healthCertificates || []).map((url) => ({
                url: url || '',
                type: 'pdf',
              })),
            ]
          }
          initialIndex={healthViewerInitialIndex}
        />
      )}
    </div>
  );
}

