import {
  formatDate,
} from 'apps/seller/utils/functions';
import { RfqProps, attachmentProps, businessProps, businessAddressProps } from './interfaces';

import galleryBlack from '../../../assets/galleryBlack.png';
import { Spinner } from '@wtx/shared/ui';
import SummaryInfoCard from 'apps/seller/components/cards/SummaryInfoCard';
import AdditionalNotesCard from 'apps/seller/components/cards/AdditionalNotesCard';
import { useState } from 'react';

interface RFQDetailsProps {
  rfqDetails?: RfqProps;
  attachments?: attachmentProps[];
  businessDetails?: businessProps;
  businessAddress?: businessAddressProps;
  setOpen: any;
}

const formatRfqId = (id: string): string => {
  if (!id) {
    return 'N/A';
  }
  
  // If ID already starts with RFQ, return as is
  if (id.toUpperCase().startsWith('RFQ')) {
    return id.toUpperCase();
  }
  
  // Extract numbers from ID and format as RFQ + numbers
  const numbers = id.replace(/\D/g, '');
  return numbers ? `RFQ${numbers}` : id.toUpperCase();
};

const formatAddress = (address?: businessAddressProps | any): string => {
  if (!address) {
    return '';
  }

  const parts = [
    address.address_line1 || address.addressLine1,
    address.address_line2 || address.addressLine2,
    address.city,
    address.state,
    address.country,
    address.postal_code || address.postalCode || address.zipCode,
  ].filter(Boolean);

  return parts.join(' ');
};

const RFQDetails: React.FC<RFQDetailsProps> = ({
  setOpen,
  rfqDetails,
  attachments,
  businessDetails,
  businessAddress,
}) => {
  const [showSeeMore, setShowSeeMore] = useState(false);
  
  const avatarUrl = (rfqDetails as any)?.buyerData?.image ;
  const ratingValue = Number(
    (businessDetails as any)?.rating ??
      (businessDetails as any)?.ratingValue ??
      (rfqDetails as any)?.buyerRating ??
      0
  );

  // Format RFQ ID
  const rfqId = formatRfqId(rfqDetails?.id || '');
  
  // Format dates
  const rfqRaisedDate = rfqDetails?.createdAt 
    ? formatDate(rfqDetails.createdAt, 'MM/DD/YYYY, HH:mm') 
    : 'N/A';
  
  // Expected Delivery Date - use expiryDate if available, otherwise calculate from createdAt + 30 days
  let expectedDeliveryDate = 'N/A';
  if (rfqDetails?.expiryDate) {
    expectedDeliveryDate = formatDate(rfqDetails.expiryDate, 'MM/DD/YYYY, HH:mm');
  } else if (rfqDetails?.createdAt) {
    const createdDate = new Date(rfqDetails.createdAt);
    const deliveryDate = new Date(createdDate);
    deliveryDate.setDate(deliveryDate.getDate() + 30);
    expectedDeliveryDate = formatDate(deliveryDate.toISOString(), 'MM/DD/YYYY, HH:mm');
  }

  // Format address - check multiple possible locations
  const address = formatAddress(
    businessAddress || 
    (businessDetails as any)?.address?.[0] ||
    (rfqDetails as any)?.buyerData?.address?.[0] ||
    (rfqDetails as any)?.address
  );

  // Format quantity
  const quantity = rfqDetails?.quantity
    ? `${rfqDetails.quantity} ${rfqDetails.unit || ''}`.trim()
    : 'N/A';

  // Integrity Tracker
  const integrityTracker = rfqDetails?.integrityTracker === false
    ? 'No'
    : rfqDetails?.integrityTracker === true
    ? 'Yes'
    : 'N/A';

  // Expected Price - check multiple possible locations
  const expectedPrice = (rfqDetails as any)?.expectedPrice 
    ? `$${(rfqDetails as any).expectedPrice}`
    : (rfqDetails as any)?.productUnitPrice
    ? `$${(rfqDetails as any).productUnitPrice}`
    : (rfqDetails as any)?.price
    ? `$${(rfqDetails as any).price}`
    : 'N/A';

  // Structure metrics for the new layout
  const summaryMetrics = [
    [
      { label: 'RFQ ID', value: rfqId },
      { label: 'RFQ Raised Date', value: rfqRaisedDate },
      { label: 'Expected Delivery Date', value: expectedDeliveryDate },
    ],
    [
      { label: 'Qty for quote', value: quantity },
      { label: 'Integrity Tracker Required', value: integrityTracker },
      // { label: 'Expected Price (', value: expectedPrice },
    ],
  ];

  const handleViewProfile = () => {
    
    // TODO: Implement view profile functionality

    console.log('View profile clicked');
  };

  const handleSeeMore = () => {
    setShowSeeMore(!showSeeMore);
  };

  // Format preferred vendor location from buyerData.address array
  const formatPreferredVendorLocation = (): string => {
    const buyerAddresses = (rfqDetails as any)?.buyerData?.address || [];
    if (!buyerAddresses || buyerAddresses.length === 0) {
      return '';
    }
    
    return buyerAddresses
      .map((addr: any) => {
        const parts = [
          addr.city,
          addr.state,
          addr.country,
        ].filter(Boolean);
        return parts.join(', ');
      })
      .filter(Boolean)
      .join(', ');
  };

  const preferredVendorLocation = formatPreferredVendorLocation();
  
  // Get requirement title (product name or category)
  const requirementTitle = (rfqDetails as any)?.productName 
    ? `${(rfqDetails as any).productName}${(rfqDetails as any).categoryName ? ` and ${(rfqDetails as any).categoryName}` : ''} Procurement`
    : undefined;

  return (
    <>
      <Spinner show={!rfqDetails}>
        <SummaryInfoCard
          avatarUrl={avatarUrl}
          title={
            businessDetails?.businessName || 
            (businessDetails as any)?.companyName ||
            (rfqDetails as any)?.buyerName ||
            'Buyer Company Pvt. LTD'
          }
          subtitle={
            businessDetails?.name ||
            businessDetails?.fullName ||
            (businessDetails as any)?.contactName ||
            (rfqDetails as any)?.buyerName ||
            ''
          }
          rating={ratingValue > 0 ? ratingValue : 0}
          ratingLabel={
            ratingValue > 0 ? Number(ratingValue).toFixed(1) : undefined
          }
          address={address}
          onViewProfile={handleViewProfile}
          metricColumns={summaryMetrics}
          showSeeMore={true}
          onSeeMore={handleSeeMore}
          preferredVendorLocation={preferredVendorLocation || undefined}
          requirementTitle={requirementTitle}
          requirementDetails={rfqDetails?.detailRequirements || undefined}
          attachments={
            attachments?.map((item) => ({
              url: item?.url,
              type: item?.type,
              name: item?.name,
            })) || []
          }
        />

        <AdditionalNotesCard
          title="About Requirement"
          content={rfqDetails?.detailRequirements || ''}
          onViewFullScreen={() => setOpen(true)}
          showViewFullScreen={!!rfqDetails?.detailRequirements}
          attachments={
            attachments?.map((item) => ({
              url: item?.url,
              type: item?.type,
              name: item?.name,
            })) || []
          }
          className="mt-5"
        />

      </Spinner>
    </>
  );
};

export default RFQDetails;
