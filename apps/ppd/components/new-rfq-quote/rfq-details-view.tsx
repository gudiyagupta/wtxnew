'use client';

import React, { useMemo, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@apollo/client';
import moment from 'moment';
import Image from 'next/image';
import companyLogo from '../../assets/wtx-logo.png';
import { GET_RFQ_VIEW_DETAIL } from '../../graphql/queries/index';
import styles from './rfq-quote.module.css';
import {
  PageHeader,
  Badge,
  RFQDetailsCard,
  QuoteDetailsCard,
  TransportDetailsCard,
  AdditionalNotesSummaryCard,
  ChangeRequestCard,
  PageHeaderSkeleton,
  DetailCardSkeleton,
} from '@wtx/shared/ui';
import BuyerProfileModal from './components/BuyerProfileModal';
import CancelQuoteModal from '../modal/cancel-quote-modal';
import messageIcon from '../../../../libs/shared/ui/src/assets/message-icon.png';
import MessageDropdown from '../message/message-dropdown';
import { formatUnit } from '@wtx/helper';

const RfqDetailsView: React.FC = () => {
  const router = useRouter();
  const params = useParams();
  const rfqId = params?.id as string;
  const [isProfileModalOpen, setIsProfileModalOpen] = React.useState(false);
  const [showCancelQuoteModal, setShowCancelQuoteModal] = useState(false);
  const [showMessageDropdown, setShowMessageDropdown] = useState(false);
  const messageButtonRef = useRef<HTMLButtonElement>(null);

  //Fetch RFQ details
  const { data, loading, error } = useQuery(GET_RFQ_VIEW_DETAIL, {
    variables: {
      input: {
        id: rfqId,
        type: true,
      },
    },
    skip: !rfqId,
    errorPolicy: 'all',
  });
  const rfqData = data?.getRfqViewDetail?.data;

  const changeRequest = Array.isArray(rfqData?.changeRequest) ? rfqData.changeRequest : [];
  const firstChangeRequest = changeRequest?.[0];
  const hasChangeRequest = !!firstChangeRequest?.message;

  const formatDate = (dateValue: any, format: string = 'MM/DD/YYYY, HH:mm'): string => {
    if (!dateValue) return 'N/A';
    try {
      const date = new Date(dateValue);
      if (isNaN(date.getTime())) return 'N/A';
      if (format === 'MM/DD/YYYY, HH:mm') {
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const year = date.getFullYear();
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${month}/${day}/${year}, ${hours}:${minutes}`;
      }
      return moment.utc(dateValue).format(format);
    } catch {
      return 'N/A';
    }
  };

  const formatQuotationDate = (dateValue: any): string => {
    if (!dateValue) return 'N/A';
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return 'N/A';
    return date.toLocaleString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).replace(' at ', ', ');
  };

  const isValidDateValue = (value: any): boolean => {
    if (!value) return false;
    if (typeof value === 'string') {
      const normalized = value.trim().toLowerCase();
      if (
        normalized === 'false' ||
        normalized === 'true' ||
        normalized === 'null' ||
        normalized === 'undefined' ||
        normalized === 'n/a'
      ) {
        return false;
      }
    }
    const date = new Date(value);
    return !Number.isNaN(date.getTime());
  };

  const formatRelativeTime = (date: string): string => {
    if (!date) return 'Recently';
    const dateObj = new Date(date);
    const now = new Date();
    const diffMs = now.getTime() - dateObj.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} ${diffMins === 1 ? 'Minute' : 'Minutes'} Ago`;
    if (diffHours < 24) return `${diffHours} ${diffHours === 1 ? 'Hour' : 'Hours'} Ago`;
    if (diffDays < 7) return `${diffDays} ${diffDays === 1 ? 'Day' : 'Days'} Ago`;
    return dateObj.toLocaleDateString();
  };

  const formatAddress = (address: any) => {
    if (!address) return '—';
    if (typeof address === 'string') {
      try {
        address = JSON.parse(address);
      } catch {
        return address;
      }
    }
    const parts = [
      address.addressLine1,
      address.addressLine2,
      address.city,
      address.state,
      address.country,
      address.zipCode || address.pincode,
    ].filter(Boolean);
    return parts.join(', ') || '—';
  };

  const handleBack = () => {
    router.back();
  };

  const handleUpdateQuotation = () => {
    router.push(`/app/new-rfq-details/${rfqId}?mode=update`);
  };

  const handleReplyOnChat = () => {
    router.push('/app/message');
  };

  const handleViewProfile = () => {
    if (!rfqData?.buyerId) {
      console.error('Buyer ID not available');
      return;
    }
    setIsProfileModalOpen(true);
  };

  const handleCloseProfileModal = () => {
    setIsProfileModalOpen(false);
  };

  const handleCancelQuote = () => {
    setShowCancelQuoteModal(true);
  };

  const handleCloseCancelQuoteModal = () => {
    setShowCancelQuoteModal(false);
  };

  const handleChat = () => {
    setShowMessageDropdown((prev) => !prev);
  };

  // Map data for shared components
  const rfqDetailsForCard = useMemo(() => {
    if (!rfqData) return undefined;
    return {
      id: rfqData.id,
      productName: rfqData.productName,
      categoryName: rfqData.category,
      createdAt: rfqData.createdAt,
      expiryDate: rfqData.expiryDate,
      expectedDeliveryDate: rfqData.expectedDeliveryDate,
      quantity: String(rfqData.quantity || ''),
      unit: rfqData.unit,
      detailRequirements: rfqData.detailRequirements,
      integrityTracker: rfqData.integrityTracker,
      expectedPrice: rfqData.expectedPrice,
      productUnitPrice: rfqData.productQuotePrice,
      price: rfqData.productQuotePrice,
      buyerData: {
        image: rfqData.buyerImage,
        address: rfqData.buyerAddress ? [rfqData.buyerAddress] : [],
        buyerRating: rfqData.buyerRating,
        buyerName: rfqData.businessName || rfqData.buyerName,
      },
      buyerName: rfqData.businessName || rfqData.buyerName,
      address: rfqData.buyerAddress,
    };
  }, [rfqData]);

  const attachmentsForCard = useMemo(() => {
    if (!rfqData?.attachments) return [];
    return rfqData.attachments.map((att: any) => ({
      id: att.id,
      url: att.url,
      type: att.type,
      name: att.name || att.desc,
    }));
  }, [rfqData]);

  const businessDetailsForCard = useMemo(() => {
    if (!rfqData) return undefined;
    return {
      businessName: rfqData.businessName || rfqData.buyerName,
      companyName: rfqData.businessName || rfqData.buyerName,
      rating: rfqData.buyerRating,
      ratingValue: rfqData.buyerRating,
      address: rfqData.buyerAddress ? [rfqData.buyerAddress] : [],
    };
  }, [rfqData]);

  // The create-RFQ form falls back to the pickup address when the buyer
  // leaves "Preferred Location" empty, so a single preferred location that's
  // identical to this RFQ's own pickup address isn't a real preference —
  // treat it the same as no preferred location being set.
  const isSameAsPickupAddress = (location: any, pickup: any) => {
    if (!location || !pickup) return false;
    const normalize = (value: any) => String(value || '').trim().toLowerCase();
    return (
      normalize(location.city) === normalize(pickup.city) &&
      normalize(location.state) === normalize(pickup.state) &&
      normalize(location.country) === normalize(pickup.country)
    );
  };

  const preferredLocationDetailsForCard = useMemo(() => {
    const details = rfqData?.preferredLocationDetails;
    if (!Array.isArray(details) || details.length === 0) return undefined;
    if (details.length === 1 && isSameAsPickupAddress(details[0], rfqData?.pickUpAddress)) {
      return undefined;
    }
    return details;
  }, [rfqData]);

  // Only preferredLocationDetails (the structured, current field) drives the
  // "Preferred Vendor Location" section; the legacy preferredLocation string
  // field is no longer trusted as a fallback — no details, nothing shown.
  const preferredVendorLocationForCard = useMemo(() => {
    if (!preferredLocationDetailsForCard?.length) return undefined;
    return preferredLocationDetailsForCard
      .map((d: any) => [d?.city, d?.state, d?.country].filter(Boolean).join(', '))
      .filter(Boolean)
      .join(' | ');
  }, [preferredLocationDetailsForCard]);

  // Calculate expiry days
  const expiryDays = useMemo(() => {
    if (!rfqData?.expiryDate) return null;
    const now = new Date();
    const expiry = new Date(rfqData.expiryDate);
    const diffInMs = expiry.getTime() - now.getTime();
    const diffInDays = Math.ceil(diffInMs / (1000 * 60 * 60 * 24));
    if (Number.isNaN(diffInDays)) return null;
    return diffInDays;
  }, [rfqData]);

  if (loading) {
    return (
      <div className={styles.pageWrapper} style={{ paddingTop: 12 }}>
        <div className={styles.inner}>
          <PageHeaderSkeleton badges={3} actions={[36, 120]} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginTop: 20 }}>
            <DetailCardSkeleton rows={6} />
            <DetailCardSkeleton rows={4} showAddresses={false} />
          </div>
        </div>
      </div>
    );
  }

  if (error || !rfqData) {
    return (
      <div className={styles.pageWrapper} style={{ paddingTop: 12 }}>
        <div className={styles.inner}>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
            <div>Error loading RFQ details. Please try again.</div>
          </div>
        </div>
      </div>
    );
  }

  const packages = rfqData.packageDimensions || [];
  const requiredMaterials = rfqData.additionalRequiredProduct || [];
  const quotationDateSource = [
    rfqData.quoteUpdated,
    rfqData.quotationDate,
    rfqData.createdAt,
  ].find(isValidDateValue);
  const quotationDate = quotationDateSource
    ? formatQuotationDate(quotationDateSource)
    : 'N/A';
  const estimatedTime = rfqData.estimatedDeliveryTime?.[0] || rfqData.estimateTime || 'N/A';
  const expiryDate = expiryDays !== null ? `${expiryDays} ${expiryDays === 1 ? 'Day' : 'Days'}` : 'N/A';
  const connectedServices = Array.isArray(rfqData?.connectedPpdServices)
    ? rfqData.connectedPpdServices
    : [];
  const connectedServiceCards = connectedServices
    .map((item: any) => {
      const snapshot = item?.snapshot || {};
      const media = Array.isArray(snapshot.serviceMedia) ? snapshot.serviceMedia : [];
      const firstMedia = media[0];
      const imageUrl =
        (typeof firstMedia === 'string' ? firstMedia : firstMedia?.url) || undefined;
      const rawRating = snapshot.ppd_service_rating;
      const ratingValue =
        rawRating !== undefined && rawRating !== null ? Number(rawRating) : null;

      return {
        id: item?.id || item?.serviceId,
        title: snapshot.title || 'Service',
        subtitle: snapshot.shortDescription || '',
        imageUrl,
        ratingLabel:
          ratingValue !== null && Number.isFinite(ratingValue)
            ? ratingValue.toFixed(1)
            : null,
      };
    })
    .filter((item: any) => item.id);

  return (
    <div className={styles.pageWrapper} style={{ paddingTop: 12 }}>
      <div className={styles.inner}>
        {/* Page Header */}
        <PageHeader
          title={rfqData?.productName || "Ongoing RFQ Details"}
          onBack={handleBack}
          leftBadges={
            <>
              <Badge variant="active">Active</Badge>
              <Badge>Open RFQ</Badge>
              <Badge>For PPD</Badge>
            </>
          }
          rightBadges={
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              {expiryDays !== null && expiryDays > 0 && (
                <Badge variant="days">Expiring in {expiryDays} More Days</Badge>
              )}
              <div style={{ position: 'relative' }}>
                <button
                  ref={messageButtonRef}
                  onClick={handleChat}
                  style={{
                    background: '#fff',
                    border: '1px solid #D7D7D7',
                    borderRadius: '8px',
                    padding: '8px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '36px',
                    height: '36px',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#f9fafb';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = '#fff';
                  }}
                  aria-label="Message"
                >
                  <Image src={messageIcon} alt="Message" width={18} height={18} />
                </button>
                {showMessageDropdown && rfqData && (
                  <MessageDropdown
                    orderId={rfqId}
                    orderDetails={rfqData}
                    className={styles.messageDropdown}
                    isOpen={showMessageDropdown}
                    onToggle={setShowMessageDropdown}
                    hideButton={true}
                    triggerRef={messageButtonRef}
                  />
                )}
              </div>
            </div>
          }
        />

        {/* Change Request Card */}
        {hasChangeRequest && (
          <div style={{ marginTop: 16 }}>
            <ChangeRequestCard
              buyerBusinessName={rfqData.businessName || rfqData.buyerName}
              changeRequest={changeRequest}
              updatedAt={firstChangeRequest?.updatedAt || rfqData.updatedAt}
              onUpdateQuotation={handleUpdateQuotation}
              onReplyOnChat={handleReplyOnChat}
              formatRelativeTime={formatRelativeTime}
            />
          </div>
        )}

        {/* RFQ Details Card */}
        <div style={{ marginTop: 16 }}>
          <RFQDetailsCard
            rfqDetails={rfqDetailsForCard}
            attachments={attachmentsForCard}
            businessDetails={businessDetailsForCard}
            preferredVendorLocation={preferredVendorLocationForCard}
            preferredVendorLocationDisplay="inline"
            preferredLocationDetails={preferredLocationDetailsForCard}
            onViewProfile={handleViewProfile}
            formatDate={formatDate}
          />
        </div>

        {/* Quote Details Card */}
        <div style={{ marginTop: 16 }}>
          <QuoteDetailsCard
            quotationDate={quotationDate}
            estimatedPreparationText={String(estimatedTime)}
            productQuotePrice={
              rfqData.productQuotePrice
                ? `$${Number(rfqData.productQuotePrice).toLocaleString('en-US', {
                    maximumFractionDigits: 2,
                  })}`
                : 'N/A'
            }
            productQuotePriceLabel="Service Quote Price ($)"
            totalEstimatedValue={
              rfqData.totalEstimatedValue || rfqData.overallPrice
                ? `$${Number(rfqData.totalEstimatedValue || rfqData.overallPrice).toLocaleString('en-US', {
                    maximumFractionDigits: 2,
                  })}`
                : 'N/A'
            }
            quantityText={
              rfqData.quantity
                ? `${rfqData.quantity}${rfqData.unit ? ` ${formatUnit(rfqData.unit)}` : ''}`
                : 'N/A'
            }
            integrityTrackerText={rfqData.integrityTracker ? 'Yes' : 'No'}
            expiringInText={expiryDate}
          >
            {connectedServiceCards.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {connectedServiceCards.map((service: any) => (
                  <div
                    key={service.id}
                    style={{
                      border: '1px solid #e5e7eb',
                      borderRadius: '12px',
                      padding: '12px 16px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      background: '#ffffff',
                    }}
                  >
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                      <div
                        style={{
                          width: '44px',
                          height: '44px',
                          borderRadius: '8px',
                          background: '#f3f4f6',
                          overflow: 'hidden',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {service.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={service.imageUrl}
                            alt={service.title}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        ) : (
                          <Image
                            src={companyLogo}
                            alt="Company Logo"
                            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                          />
                        )}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, color: '#404040', lineHeight: 1.4 }}>
                          {service.title}
                        </div>
                        {service.subtitle && (
                          <div style={{ color: '#6b7280', fontSize: '14px', lineHeight: 1.4 }}>
                            {service.subtitle}
                          </div>
                        )}
                      </div>
                    </div>
                    {service.ratingLabel !== null && (
                      <div
                        style={{
                          border: '1px solid #e5e7eb',
                          padding: '6px 10px',
                          borderRadius: '8px',
                          fontWeight: 600,
                          color: '#111827',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        <span>{service.ratingLabel}</span>
                        <span style={{ color: '#000', fontSize: '16px', lineHeight: 1 }}>★</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </QuoteDetailsCard>
        </div>

        {/* Required Materials */}
        {requiredMaterials.length > 0 && (
          <section className={styles.sectionCard} style={{ marginTop: 16 }}>
            <header className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Required Materials</h2>
            </header>
            <div className={styles.tableResponsive}>
              <table className={styles.table}>
                <thead className={styles.tableLight}>
                  <tr>
                    <th>Material</th>
                    <th>Unit Type</th>
                    <th>Quantity</th>
                    <th>Provider</th>
                  </tr>
                </thead>
                <tbody>
                  {requiredMaterials.map((m: any, index: number) => (
                    <tr key={index}>
                      <td>{m.name || '—'}</td>
                      <td>{m.unit || '—'}</td>
                      <td>{m.quantity || '—'}</td>
                      <td>{m.provider || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Transport Details */}
        {packages.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <TransportDetailsCard
              packages={packages.map((p: any) => ({
                length: p.length,
                width: p.width,
                height: p.height,
                measurementUnit: p.measurementUnit || p.unit,
                weight: p.weight,
                unit: p.unit,
                boxCount: p.boxCount,
              }))}
              trackerData={
                rfqData.integrityTracker
                  ? {
                      trackerRequired: rfqData.trackerRequired,
                      trackerCost: rfqData.trackerCost,
                      trackerOn: rfqData.trackerOn ? rfqData.trackerOn : undefined,
                    }
                  : null
              }
              pickupAddress={
                rfqData.pickUpAddress || rfqData.pickupAddress
                  ? (() => {
                      const src = rfqData.pickUpAddress || rfqData.pickupAddress;
                      return {
                        ...src,
                        zipCode: src?.zipCode || src?.pincode || '',
                        phoneNumber: src?.phoneNumber || src?.phone || '',
                        contactName: src?.contactName || src?.contactPerson || '',
                        firmName: src?.firmName || '',
                        addressLableName: src?.addressLableName || '',
                        email: src?.email || '',
                      };
                    })()
                  : null
              }
              deliveryAddress={
                rfqData.materialsDeliveryAddress || rfqData.deliveryAddress
                  ? (() => {
                      const src = rfqData.materialsDeliveryAddress || rfqData.deliveryAddress;
                      return {
                        ...src,
                        zipCode: src?.zipCode || src?.pincode || '',
                        phoneNumber: src?.phoneNumber || src?.phone || '',
                        contactName: src?.contactName || src?.contactPerson || '',
                        firmName: src?.firmName || '',
                        addressLableName: src?.addressLableName || '',
                        email: src?.email || '',
                      };
                    })()
                  : null
              }
              integrityTracker={rfqData.integrityTracker}
              farmName={rfqData.businessName || rfqData.buyerName}
              // PPD pickup and delivery are the same facility, so show a single
              // merged address block instead of two identical sections
              hidePreparationAddress
              pickupAddressTitle="Material Pickup & Delivery Address"
            />
          </div>
        )}

        {/* Additional Notes */}
        <div style={{ marginTop: 16 }}>
          <AdditionalNotesSummaryCard
            notes={rfqData.quoteAdditionalNotes || rfqData.additionalNotes || 'N/A'}
            furtherNegotiationText={rfqData.furtherNegotiationPossible ? 'Yes' : 'No'}
          />
        </div>

        {/* Profile Modal */}
        {rfqData?.buyerId && (
          <BuyerProfileModal
            isOpen={isProfileModalOpen}
            onClose={handleCloseProfileModal}
            buyerId={rfqData.buyerId}
            userType="buyer"
          />
        )}

        {/* Cancel Quote Modal */}
        {showCancelQuoteModal && (
          <CancelQuoteModal
            quoteId={rfqData?.quoteId || rfqData?.id}
            onClose={handleCloseCancelQuoteModal}
            type="detail"
          />
        )}
      </div>
    </div>
  );
};

export default RfqDetailsView;
