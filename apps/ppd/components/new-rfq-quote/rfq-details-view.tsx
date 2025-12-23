'use client';

import React, { useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@apollo/client';
import moment from 'moment';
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
  Spinner,
} from '@wtx/shared/ui';
import BuyerProfileModal from './components/BuyerProfileModal';

const RfqDetailsView: React.FC = () => {
  const router = useRouter();
  const params = useParams();
  const rfqId = params?.id as string;
  const [isProfileModalOpen, setIsProfileModalOpen] = React.useState(false);

  // Fetch RFQ details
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
      return moment(dateValue).format(format);
    } catch {
      return 'N/A';
    }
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

  // Map data for shared components
  const rfqDetailsForCard = useMemo(() => {
    if (!rfqData) return undefined;
    return {
      id: rfqData.id,
      productName: rfqData.productName,
      categoryName: rfqData.category,
      createdAt: rfqData.createdAt,
      expiryDate: rfqData.expiryDate,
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
        buyerName: rfqData.buyerName,
      },
      buyerName: rfqData.buyerName,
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
      businessName: rfqData.buyerName || rfqData.businessName,
      companyName: rfqData.businessName,
      rating: rfqData.buyerRating,
      ratingValue: rfqData.buyerRating,
      address: rfqData.buyerAddress ? [rfqData.buyerAddress] : [],
    };
  }, [rfqData]);

  const businessAddressForCard = useMemo(() => {
    if (!rfqData?.buyerAddress) return undefined;
    return {
      address_line1: rfqData.buyerAddress.addressLine1,
      addressLine1: rfqData.buyerAddress.addressLine1,
      address_line2: rfqData.buyerAddress.addressLine2,
      addressLine2: rfqData.buyerAddress.addressLine2,
      city: rfqData.buyerAddress.city,
      state: rfqData.buyerAddress.state,
      country: rfqData.buyerAddress.country,
      postal_code: rfqData.buyerAddress.pincode,
      postalCode: rfqData.buyerAddress.pincode,
      zipCode: rfqData.buyerAddress.pincode,
    };
  }, [rfqData]);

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
          <Spinner show={loading}>
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
              <div>Loading...</div>
            </div>
          </Spinner>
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
  const quotationDate = formatDate(rfqData.quoteUpdated || rfqData.createdAt);
  const estimatedTime = rfqData.estimatedDeliveryTime?.[0] || rfqData.estimateTime || 'N/A';
  const expiryDate = rfqData.expiryDate ? formatRelativeTime(rfqData.expiryDate) : 'N/A';

  return (
    <div className={styles.pageWrapper} style={{ paddingTop: 12 }}>
      <div className={styles.inner}>
        {/* Page Header */}
        <PageHeader
          title="Ongoing RFQ Details"
          onBack={handleBack}
          leftBadges={
            <>
              <Badge variant="active">Active</Badge>
              <Badge>Open RFQ</Badge>
              <Badge>For PPD</Badge>
            </>
          }
          rightBadges={
            expiryDays !== null && expiryDays > 0 ? (
              <Badge variant="days">Expiring in {expiryDays} More Days</Badge>
            ) : null
          }
        />

        {/* Change Request Card */}
        {hasChangeRequest && (
          <div style={{ marginTop: 16 }}>
            <ChangeRequestCard
              buyerBusinessName={rfqData.buyerName || rfqData.businessName}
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
            businessAddress={businessAddressForCard}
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
            totalEstimatedValue={
              rfqData.totalEstimatedValue || rfqData.overallPrice
                ? `$${Number(rfqData.totalEstimatedValue || rfqData.overallPrice).toLocaleString('en-US', {
                    maximumFractionDigits: 2,
                  })}`
                : 'N/A'
            }
            quantityText={
              rfqData.quantity
                ? `${rfqData.quantity}${rfqData.unit ? ` ${rfqData.unit}` : ''}`
                : 'N/A'
            }
            integrityTrackerText={rfqData.integrityTracker ? 'Yes' : 'No'}
            expiringInText={expiryDate}
          />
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
                    <th>Mandatory</th>
                  </tr>
                </thead>
                <tbody>
                  {requiredMaterials.map((m: any, index: number) => (
                    <tr key={index}>
                      <td>{m.name || '—'}</td>
                      <td>{m.unit || '—'}</td>
                      <td>{m.quantity || '—'}</td>
                      <td>{m.provider || '—'}</td>
                      <td>{m.mandatory === true || m.mandatory === 'true' ? 'Yes' : 'No'}</td>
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
                rfqData.integrityTracker && rfqData.trackerRequired
                  ? {
                      trackerRequired: rfqData.trackerRequired,
                      trackerCost: rfqData.trackerCost,
                    }
                  : null
              }
              pickupAddress={
                rfqData.pickUpAddress || rfqData.pickupAddress
                  ? {
                      firmName: rfqData.buyerName || rfqData.businessName,
                      addressLine1:
                        (rfqData.pickUpAddress || rfqData.pickupAddress)?.addressLine1 ||
                        (typeof (rfqData.pickUpAddress || rfqData.pickupAddress) === 'string'
                          ? ''
                          : ''),
                      addressLine2:
                        (rfqData.pickUpAddress || rfqData.pickupAddress)?.addressLine2 || '',
                      city: (rfqData.pickUpAddress || rfqData.pickupAddress)?.city || '',
                      state: (rfqData.pickUpAddress || rfqData.pickupAddress)?.state || '',
                      country: (rfqData.pickUpAddress || rfqData.pickupAddress)?.country || '',
                      zipCode:
                        (rfqData.pickUpAddress || rfqData.pickupAddress)?.zipCode ||
                        (rfqData.pickUpAddress || rfqData.pickupAddress)?.pincode ||
                        '',
                      contactPerson: rfqData.buyerName || '',
                      phoneNumber: rfqData.phoneNo || '',
                    }
                  : null
              }
              integrityTracker={rfqData.integrityTracker}
              farmName={rfqData.buyerName || rfqData.businessName}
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
            userType="BUYER"
          />
        )}
      </div>
    </div>
  );
};

export default RfqDetailsView;
