'use client';

import React, { useMemo, useState } from 'react';
import moment from 'moment';
import styles from './new-rfq.module.css';
import parse from 'html-react-parser';

interface RFQDetailsSectionProps {
  rfqData?: {
    id?: string;
    productName?: string;
    createdAt?: string;
    quantity?: number;
    unit?: string;
    integrityTracker?: boolean;
    additionalNotes?: string;
    requiredTracker?: boolean;
    farmName?: string;
    sellerName?: string;
    buyerData?: {
      fullName?: string;
      name?: string;
      phone?: string;
      businessName?: string;
    };
    transxName?: string;
    PackageDimesions?: {
      length?: number;
      width?: number;
      height?: number;
      weight?: number;
      measurementUnit?: string;
      dimensionUnit?: string;
      unit?: string;
      boxCount?: number;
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
    }>;
    deliveryData?: Array<{
      PackageDimesions?: {
        length?: number;
        width?: number;
        height?: number;
        weight?: number;
        measurementUnit?: string;
        dimensionUnit?: string;
        unit?: string;
        boxCount?: number;
      };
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
    productName?: string;
    productQuotePrice?: number;
    overallPrice?: number;
    estimateTime?: number | number[];
    additionalNotes?: string;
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
    }>;
    PackageDimesions?: {
      length?: number;
      width?: number;
      height?: number;
      weight?: number;
      measurementUnit?: string;
      dimensionUnit?: string;
      unit?: string;
      boxCount?: number;
    };
    trackerData?: {
      pallets?: number;
      boxesPerPallet?: number;
      trackerPerPallet?: number;
      trackerRequired?: number;
      trackerCost?: number;
    };
  };
  sourcing?: string;
  className?: string;
}

// Helper function to format date
const formatDate = (dateString?: string) => {
  if (!dateString) return 'N/A';
  return moment(dateString).local().format('D-MMM-YY, HH:mm');
};

// Helper function to format pickup address
const formatPickupAddress = (pickUpAddress?: any) => {
  if (!pickUpAddress) return null;
  const lines = [];

  // Line 1: addressLine1 + addressLine2 (or city if addressLine2 is missing)
  const line1 = [
    pickUpAddress.addressLine1,
    pickUpAddress.addressLine2 || pickUpAddress.city,
  ]
    .filter(Boolean)
    .join(' ');
  if (line1) lines.push(line1);

  // Line 2: country + city (or state if city already used)
  const line2 = [
    pickUpAddress.country,
    pickUpAddress.city || pickUpAddress.state,
  ]
    .filter(Boolean)
    .join(' ');
  if (line2) lines.push(line2);

  // Line 3: state + zipCode
  const line3 = [pickUpAddress.state, pickUpAddress.zipCode]
    .filter(Boolean)
    .join(' ');
  if (line3) lines.push(line3);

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
  if (address.phone) lines.push(address.phone);
  return lines.length > 0 ? lines : null;
};

export default function RFQDetailsSection({
  rfqData,
  quoteData,
  sourcing,
  className = '',
}: RFQDetailsSectionProps) {
  const isTransxRFQ = sourcing === 'TransxRFQ';
  const [packageOpenState, setPackageOpenState] = useState<Record<number, boolean>>({});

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
    pickupAddress?.sellerName ||
    rfqData?.sellerName ||
    quoteData?.sellerName ||
    '';
  const pickupContactPhone = (() => {
    const phone =
      pickupAddress?.phone ||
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
  
  // Determine seller/transx name based on sourcing type
  const sellerName = isTransxRFQ
    ? quoteData?.transxName || rfqData?.buyerData?.businessName || rfqData?.buyerData?.fullName || rfqData?.transxName || 'N/A'
    : quoteData?.sellerData?.businessName || quoteData?.sellerName|| quoteData?.ppdName || 'N/A';
  const shouldShowFallbackSellerName =
    !isTransxRFQ && !(pickupContactName || pickupContactPhone);
  
  // Resolve package dimensions - Transx can have multiple from deliveryData
  // For PPD RFQ, check rfqData.packageDimensions first, then quote level
  const packageList = useMemo(() => {
    const deliveryPackages = Array.isArray(rfqData?.deliveryData)
      ? (rfqData?.deliveryData as Array<any>)
      : [];
    const sellerPackages = Array.isArray(quoteData?.packageDimensions)
      ? (quoteData?.packageDimensions as Array<any>)
      : [];
    const rfqPackages = Array.isArray(rfqData?.packageDimensions)
      ? (rfqData?.packageDimensions as Array<any>)
      : [];

    if (isTransxRFQ) {
      if (quoteData?.PackageDimesions) return [quoteData.PackageDimesions];
      if (deliveryPackages.length) {
        return deliveryPackages
          .map((item) => item?.PackageDimesions)
          .filter(Boolean);
      }
      if (rfqData?.PackageDimesions) return [rfqData.PackageDimesions];
      return [];
    }

    // For PPD RFQ, prioritize rfqData.packageDimensions
    if (sourcing === 'PpdrRFQ' && rfqPackages.length) {
      return rfqPackages;
    }

    // Check quote level packageDimensions
    if (sellerPackages.length) {
      return sellerPackages;
    }

    // Fallback to rfq level packageDimensions for other sourcing types
    if (rfqPackages.length) {
      return rfqPackages;
    }

    return [];
  }, [isTransxRFQ, sourcing, quoteData?.PackageDimesions, quoteData?.packageDimensions, rfqData?.PackageDimesions, rfqData?.packageDimensions, rfqData?.deliveryData]);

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
                Package dimension/weight
              </div>
              <div className={styles.subSectionContent}>
                {packageList.length > 0 ? (
                  (isTransxRFQ || (sourcing === 'PpdrRFQ' && packageList.length > 1) || (sourcing === 'SellerRFQ' && packageList.length > 1)) ? (
                    <div className={styles.packageList}>
                      {packageList.map((pkg: any, index: number) => {
                        const isOpen = packageOpenState[index] ?? true;
                        return (
                          <div key={index} className={styles.packageItem}>
                            <button
                              type="button"
                              className={styles.packageHeader}
                              onClick={() => togglePackage(index)}
                            >
                              <span className={styles.packageTitle}>Package {index + 1}</span>
                              <span className={styles.packageToggle}>
                                {isOpen ? '−' : '+'}
                              </span>
                            </button>
                            {isOpen && (
                              <div className={styles.packageBody}>
                                <div className={styles.detailItem}>
                                  <span className={styles.detailLabel}>Length</span>
                                  <span className={styles.detailValue}>
                                    {pkg?.length || 'N/A'}{' '}
                                    {pkg?.measurementUnit || pkg?.dimensionUnit || ''}
                                  </span>
                                </div>
                                <div className={styles.detailItem}>
                                  <span className={styles.detailLabel}>Width</span>
                                  <span className={styles.detailValue}>
                                    {pkg?.width || 'N/A'}{' '}
                                    {pkg?.measurementUnit || pkg?.dimensionUnit || ''}
                                  </span>
                                </div>
                                <div className={styles.detailItem}>
                                  <span className={styles.detailLabel}>Height</span>
                                  <span className={styles.detailValue}>
                                    {pkg?.height || 'N/A'}{' '}
                                    {pkg?.measurementUnit || pkg?.dimensionUnit || ''}
                                  </span>
                                </div>
                                <div className={styles.detailItem}>
                                  <span className={styles.detailLabel}>
                                    Weight (Per Box)
                                  </span>
                                  <span className={styles.detailValue}>
                                    {pkg?.weight || 'N/A'}{' '}
                                    {pkg?.unit || ''}
                                  </span>
                                </div>
                                <div className={styles.detailItem}>
                                  <span className={styles.detailLabel}>No. of Boxes</span>
                                  <span className={styles.detailValue}>
                                    {pkg?.boxCount || 'N/A'}
                                  </span>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <>
                      <div className={styles.detailItem}>
                        <span className={styles.detailLabel}>Length</span>
                        <span className={styles.detailValue}>
                          {packageList[0]?.length || 'N/A'}{' '}
                          {packageList[0]?.measurementUnit || packageList[0]?.dimensionUnit || ''}
                        </span>
                      </div>
                      <div className={styles.detailItem}>
                        <span className={styles.detailLabel}>Width</span>
                        <span className={styles.detailValue}>
                          {packageList[0]?.width || 'N/A'}{' '}
                          {packageList[0]?.measurementUnit || packageList[0]?.dimensionUnit || ''}
                        </span>
                      </div>
                      <div className={styles.detailItem}>
                        <span className={styles.detailLabel}>Height</span>
                        <span className={styles.detailValue}>
                          {packageList[0]?.height || 'N/A'}{' '}
                          {packageList[0]?.measurementUnit || packageList[0]?.dimensionUnit || ''}
                        </span>
                      </div>
                      <div className={styles.detailItem}>
                        <span className={styles.detailLabel}>
                          Weight (Per Box)
                        </span>
                        <span className={styles.detailValue}>
                          {packageList[0]?.weight || 'N/A'}{' '}
                          {packageList[0]?.unit || ''}
                        </span>
                      </div>
                      <div className={styles.detailItem}>
                        <span className={styles.detailLabel}>No. of Boxes</span>
                        <span className={styles.detailValue}>
                          {packageList[0]?.boxCount || 'N/A'}
                        </span>
                      </div>
                    </>
                  )
                ) : (
                  <div className={styles.detailItem}>
                    <span className={styles.detailValue}>N/A</span>
                  </div>
                )}
              </div>
            </div>

            {!isTransxRFQ && rfqData?.requiredTracker && quoteData?.trackerData  && (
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
            <div className={styles.detailsSubSection}>
              <div className={styles.subSectionTitle}>Pickup Location</div>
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
                    {pickupContactName && (
                      <p
                        className={`${styles.addressLine} notranslate`}
                        translate="no"
                      >
                        {pickupContactName}
                      </p>
                    )}
                    {pickupContactPhone && (
                      <p className={styles.addressLine}>{pickupContactPhone}</p>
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
           
            {(isTransxRFQ || sourcing === 'PpdrRFQ' )&& (
              <div className={styles.detailsSubSection}>
                <div className={styles.subSectionTitle}>Delivery Location</div>
                <div className={styles.subSectionContent}>
                  {dropAddressLines ? (
                    <div className={styles.addressBlock}>
                      {dropAddressLines.map((line: string, index: number) => (
                        <p key={index} className={styles.addressLine}>
                          {line}
                        </p>
                      ))}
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

            {/* <div className={styles.detailsSubSection}>
              <div className={styles.subSectionTitle}>{sellerName}</div>
              
            </div> */}
          </div>
        </div>
      </div>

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
    </div>
  );
}
