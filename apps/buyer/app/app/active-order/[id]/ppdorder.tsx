'use client';

import { useRouter } from 'next/navigation';

import {
  AdditionalNotesSummaryCard,
  OrderOverview,
  TransportDetailsCard,
} from '@wtx/shared/ui';

import styles from './page.module.css';
import { GET_PLATFORM_FEE } from 'apps/buyer/graphql/queries/direct-bank';
import { useQuery } from '@apollo/client';
import { TopHeader } from 'apps/buyer/components/new-rfq/common/topHeader';
import RFQStatusTrackerPpd from 'apps/buyer/components/rfq-components/rfq-status-tracker-ppd';
import { AdditionalProductTable } from 'apps/buyer/components/rfq-components/additional-product-table';

interface PaymentInfo {
  method: string;
  currency: string;
  status: string;
  date: string;
}

interface QuoteData {
  id: string;
  productName: string;
  productQuotePrice: number;
  overallPrice: number;
  estimateTime?: number;
  additionalNotes?: string;
  pickUpAddress?: any;
  packageDimensions?: any;
  trackerData?: any;
}

interface RFQData {
  id: string;
  productName: string;
  createdAt: string;
  quantity?: number;
  unit?: string;
  integrityTracker: boolean;
  additionalNotes?: string;
}

interface SellerOrderProps {
  orderData: any;
  poId?: string;
  rfqType: string;
  vendor?: any;
  paymentInfo: PaymentInfo;
  quoteData: QuoteData;
  rfqData: RFQData;
  readyItems: number;
  totalItems: number;
  ppdPoId?: string;
  router: ReturnType<typeof useRouter>;
  isProcessingStatus: boolean;
  rfqs: any[];
  rfqsLoading: boolean;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  selectedRFQ: string | null;
  isAssigning: boolean;
  handleToggleSelect: (rfqId: string) => void;
  handleAssign: () => void;
  getBoxCount: (rfq: any) => number;
  getVendorName: (rfq: any) => string;
  refetchOrderDetails: () => void;
}

export default function PpdOrder({
  orderData,
  poId,
  rfqType,
  vendor,
  quoteData,
  rfqData,
  readyItems,
  rfqs,
  rfqsLoading,
  searchTerm,
  setSearchTerm,
  selectedRFQ,
  isAssigning,
  handleToggleSelect,
  handleAssign,
  getBoxCount,
  getVendorName,
  refetchOrderDetails,
}: SellerOrderProps) {
  if (!orderData) return null;

  // Ppd-specific data
  const ppd = orderData.ppd || vendor;
  const { data: platformFeeData } = useQuery(GET_PLATFORM_FEE);
  const feedetail = platformFeeData?.getPlatFormFee?.data;
  const platformFeeItem = feedetail?.find(
    (fee: any) => fee.feeType === 'Platform Fee'
  );
  return (
    <>
      {/* Header Section */}
      <TopHeader
        title={orderData.item?.name || orderData.productName || 'Order Details'}
        backoption={true}
      />

      {/* Status Tabs */}
      <div className={styles.statusTabs}>
        <button className={`${styles.tab} ${styles.tabActive}`}>Active</button>
        <button className={styles.tab}>Open RFQ</button>
        <button className={styles.tab}>For PPD</button>
      </div>

      {/* Choose Next Step Section */}
      <div className={styles.workflowSection}>
        <div className={styles.workflowHeader}>
          <h2 className={styles.sectionTitle}>PO{poId}</h2>

          <div className={styles.currentOwner}>
            <span>Current Owner - {orderData.nftDetails?.nftHolder}</span>
          </div>
        </div>

        {/* RFQ Status Tracker */}
        <RFQStatusTrackerPpd
          getVendorName={getVendorName}
          getBoxCount={getBoxCount}
          rfqloading={rfqsLoading}
          handleToggleSelect={handleToggleSelect}
          handleassign={handleAssign}
          selectedRFQ={selectedRFQ || ''}
          isassigning={isAssigning}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          readyItems={readyItems}
          rfqs={rfqs}
          currentStatus={orderData.orderStatus}
          orderId={orderData.id}
          rfqType={rfqType}
          poId={poId}
          poType="Ppd"
          orderData={orderData}
          vendor={ppd}
          quoteData={quoteData}
          rfqData={rfqData}
          refetchOrderDetails={refetchOrderDetails}
          onPostSecondaryMarket={() => {
            window.location.href = '/app/secondary-market';
          }}
          onStatusUpdate={() => {
            // Refetch order details if needed
          }}
        />
      </div>

      {/* Order Overview Section */}
      <OrderOverview orderData={{ ...orderData, platformFeeItem }} />
      <AdditionalProductTable
        additionalRequiredProduct={orderData.additionalRequiredProduct}
      />

      {(quoteData.packageDimensions?.length > 0 ||
        quoteData.pickUpAddress ||
        quoteData.trackerData) && (
        <TransportDetailsCard
          packages={quoteData.packageDimensions || []}
          trackerData={quoteData.trackerData}
          pickupAddress={quoteData.pickUpAddress}
          farmName={orderData?.farmData?.farmName}
        />
      )}

      <AdditionalNotesSummaryCard
        notes={orderData.notes || orderData.additionalNotes || 'N/A'}
        furtherNegotiationText={
          orderData.furtherNegotiationPossible === true
            ? 'Yes'
            : orderData.furtherNegotiationPossible === false
            ? 'No'
            : 'No'
        }
      />
    </>
  );
}
