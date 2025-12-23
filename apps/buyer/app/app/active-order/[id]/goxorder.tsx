'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import RFQStatusTrackerGox from 'apps/buyer/components/rfq-components/rfq-status-tracker-gox';
import { OrderOverview } from 'apps/buyer/components/active-order';
import RFQDetailsSection from 'apps/buyer/components/rfq-components/rfq-details-section';
import styles from './page.module.css';
import { useState } from 'react';
import ShowQRPickupModal from 'apps/buyer/components/modal/ShowQRPickupModal';
import toast from 'react-hot-toast';
import { GENERATE_BUYER_QR } from 'apps/buyer/graphql/queries/order';
import { useLazyQuery, useMutation, useQuery } from '@apollo/client';
import { GENERATE_LABEL, GENERATE_QR_DATA_B2B_BUYER } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import { AdditionalNotesSummaryCard, TransportDetailsCard } from '@wtx/shared/ui';
import { GET_PLATFORM_FEE } from 'apps/buyer/graphql/queries/direct-bank';
import { TopHeader } from 'apps/buyer/components/new-rfq/common/topHeader';
import ConfirmationModal from 'apps/buyer/components/modal/ConfirmationModal';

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

interface GoxOrderProps {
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
}

export default function GoxOrder({
  orderData,
  poId,
  rfqType,
  quoteData,
  rfqData,
  router,
}: GoxOrderProps) {
  if (!orderData) return null;
  const [showQRModal, setShowQRModal] = useState(false);
  const [qrData, setQrData] = useState<any>(null);
  const [qrLoading, setQrLoading] = useState(false);
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [GenerateQRDataB2B] = useMutation(GENERATE_QR_DATA_B2B_BUYER);
  const [GenerateLabel] = useLazyQuery(GENERATE_LABEL);
  const { data: platformFeeData } = useQuery(GET_PLATFORM_FEE);
  const feedetail = platformFeeData?.getPlatFormFee?.data;
  const platformFeeItem = feedetail?.find(
    (fee: any) => fee.feeType === 'Platform Fee'
  );
  
  // Handler for Generate QR button - called on click
  const handleGenerateQR = async () => {
    // Validate poId before making API call
    if (!poId) {
      toast.error('PO ID is required to generate QR code');
      return;
    }

    setQrLoading(true);
    const toastId = toast.loading('Generating QR code...');
    try {
      // API call to generate buyer QR
      const { data } = await GenerateQRDataB2B({
        variables: {
          poId: poId,
        },
      });
      
      if (data?.generateQRDataB2B?.success) {
        toast.success(data?.generateQRDataB2B?.message || 'QR code generated successfully');
        setQrData(data?.generateQRDataB2B?.data);
        setShowQRModal(true);
        toast.dismiss(toastId);
      } else {
        toast.error(data?.generateQRDataB2B?.message || 'Failed to generate QR code');
        toast.dismiss(toastId);
      }
    } catch (error: any) {
      console.error('Error generating QR code:', error);
      toast.error(error?.message || 'Failed to generate QR code');
      toast.dismiss(toastId);
    } finally {
      setQrLoading(false);
    }
  };
  const handleShippingLabel = () => {
    setShowConfirmationModal(true);
  };
  // Handler for package selection in shipping label
  const handlePackageSelect = async () => {
    const toastId = toast.loading('Generating shipping label...');
    try {
      const { data } = await GenerateLabel({
        variables: {
          poId: orderData?.id,
        },
      });
      if (data?.generateLabel?.success && data?.generateLabel?.labelUrl) {
        toast.success(data?.generateLabel?.message || 'Label generated successfully');
        // Download the label
        window.open(data.generateLabel.labelUrl, '_blank');
        toast.dismiss(toastId);
        setShowConfirmationModal(false);
      } else {
        toast.error(data?.generateLabel?.message || 'Failed to generate label');
        toast.dismiss(toastId);
      }
    } catch (error: any) {
      toast.error(error?.message || 'Failed to generate label');
      toast.dismiss(toastId);
    } finally {
    
    }
  };
  return (
    <>
      {/* Header Section */}
    

    
      <TopHeader 
      title={orderData.item?.name || orderData.productName || 'Order Details'}
      backoption={true}
    />

      {/* Status Tabs */}
      <div className={styles.statusTabs}>
        <button className={`${styles.tab} ${styles.tabActive}`}>
          Active
        </button>
        <button className={styles.tab}>Open RFQ</button>
        <button className={styles.tab}>For Gox</button>
      </div>

      {/* Choose Next Step Section */}
      <div className={styles.workflowSection}>
        <div className={styles.workflowHeader}>
          <h2 className={styles.sectionTitle}>PO{poId}</h2>

          <div className={styles.currentOwner}>
            <span>Current Owner -    {orderData?.nftDetails?.nftHolder ===
                                    'TRANSX_DRIVER' ||
                                    orderData?.nftDetails?.nftHolder ===
                                    'TRANSX_Driver'
                                    ? 'GOX Driver'
                                    : orderData?.nftDetails?.nftHolder || 'N/A'}
              
           
              </span>
          </div>
        </div>

        {/* RFQ Status Tracker */}
        <RFQStatusTrackerGox
          orderData={orderData}
          orderId={orderData.id}
          onGenerateQR={handleGenerateQR}
          qrLoading={qrLoading}
          onShippingLabel={handleShippingLabel}
        />
   
      </div>

      {/* Order Overview Section */}
      <OrderOverview orderData={{ ...orderData, platformFeeItem }} />
      {/* <OrderOverview orderData={orderData} /> */}
      {(quoteData.packageDimensions?.length > 0 ||
          quoteData.pickUpAddress ||
          quoteData.trackerData) && (
          <TransportDetailsCard
            packages={quoteData.packageDimensions || []}
            trackerData={quoteData.trackerData}
            pickupAddress={quoteData.pickUpAddress}
          />
        )}

        {/* Additional Notes Card */}
        <AdditionalNotesSummaryCard
          notes={orderData.notes || orderData.additionalNotes || 'N/A'}
          furtherNegotiationText={
            orderData.furtherNegotiationPossible === true
              ? 'Yes'
              : orderData.furtherNegotiationPossible === false
              ? 'No'
              : 'N/A'
          }
        />

      {/* <OrderOverview orderData={orderData} /> */}

      {/* RFQ Details Section */}
      {/* <div className={styles.rfqDetailsWrapper}>
        <RFQDetailsSection rfqData={rfqData} quoteData={quoteData} />
      </div> */}
         {showConfirmationModal && (
        <ConfirmationModal
          isOpen={showConfirmationModal}
          onClose={() => setShowConfirmationModal(false)}
          onConfirm={() => setShowConfirmationModal(false)}
          onDownloadLabel={handlePackageSelect}
        />
      )}
      {showQRModal && (
        <ShowQRPickupModal
          isOpen={showQRModal}
          onClose={() => setShowQRModal(false)}
          details={{
            assignedDriver:orderData?.assignedDriverName || 'N/A',
            connectNumber: orderData?.driverData?.phone || orderData?.deliveryAddress?.phone || 'N/A',
            vehicle: orderData?.assignedVehicleNumber || 'N/A',
            poId: poId || 'N/A',
            expectedDeliveryDate: orderData?.deliveryDate || undefined,
            generateData: qrData || undefined,
          }}
        />
      )} 
    </>
  );
}
