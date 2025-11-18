import {
  formatDate,
} from 'apps/seller/utils/functions';
import { RfqProps, attachmentProps, businessProps } from './interfaces';

import galleryBlack from '../../../assets/galleryBlack.png';
import { Spinner } from '@wtx/shared/ui';
import SummaryInfoCard from 'apps/seller/components/cards/SummaryInfoCard';
import AdditionalNotesCard from 'apps/seller/components/cards/AdditionalNotesCard';

interface RFQDetailsProps {
  rfqDetails?: RfqProps;
  attachments?: attachmentProps[];
  businessDetails?: businessProps;
  setOpen: any;
}

const RFQDetails: React.FC<RFQDetailsProps> = ({
  setOpen,
  rfqDetails,
  attachments,
  businessDetails,
}) => {
  const avatarUrl = attachments?.[0]?.url || galleryBlack.src;
  const ratingValue = Number(
    (businessDetails as any)?.rating ??
      (businessDetails as any)?.ratingValue ??
      (rfqDetails as any)?.buyerRating ??
      0
  );

  const summaryMetrics = [
    [
      { label: 'RFQ ID', value: rfqDetails?.id || 'N/A' },
      { label: 'Product Name', value: rfqDetails?.productName || 'N/A' },
      {
        label: 'RFQ Raised Date',
        value: rfqDetails?.createdAt ? formatDate(rfqDetails?.createdAt) : 'N/A',
      },
    ],
    [
      {
        label: 'Qty for quote',
        value: rfqDetails?.quantity
          ? `${rfqDetails?.quantity} ${rfqDetails?.unit || ''}`.trim()
          : 'N/A',
      },
      {
        label: 'Integrity Tracker Required',
        value:
          rfqDetails?.integrityTracker === false
            ? 'No'
            : rfqDetails?.integrityTracker === true
            ? 'Yes'
            : 'N/A',
      },
      {
        label: 'Business Contact',
        value: businessDetails?.phone || 'N/A',
      },
    ],
  ];

  const rightMeta = [
    {
      label: 'Joined World TradeX',
      value: businessDetails?.createdAt
        ? formatDate(businessDetails?.createdAt, 'DD MMM YYYY')
        : 'N/A',
    },
    {
      label: 'Business Type',
      value: businessDetails?.businessType || 'N/A',
    },
  ];

  return (
    <>
      <Spinner show={!rfqDetails}>
        <SummaryInfoCard
          avatarUrl={avatarUrl}
          title={businessDetails?.businessName || 'Buyer Business Name'}
          subtitle={
            businessDetails?.name ||
            businessDetails?.fullName ||
            (businessDetails as any)?.contactName ||
            ''
          }
          rating={ratingValue || undefined}
          ratingLabel={
            ratingValue ? Number(ratingValue).toFixed(1) : undefined
          }
          rightMeta={rightMeta}
          metricColumns={summaryMetrics}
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
