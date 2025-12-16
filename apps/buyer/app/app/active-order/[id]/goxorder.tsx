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
import { useMutation } from '@apollo/client';
import { GENERATE_QR_DATA_B2B_BUYER } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';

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
  const [GenerateQRDataB2B] = useMutation(GENERATE_QR_DATA_B2B_BUYER);
  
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

  return (
    <>
      {/* Header Section */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <button className={styles.backButton} onClick={() => router.back()}>
            <ArrowLeft size={20} />
          </button>
          <h1 className={styles.pageTitle}>
            {orderData.item?.name || orderData.productName || 'Order Details'}
          </h1>
        </div>
      </header>

      {/* Status Tabs */}
      <div className={styles.statusTabs}>
        <button className={`${styles.tab} ${styles.tabActive}`}>Active</button>
        <button className={styles.tab}>Open RFQ</button>
        <button className={styles.tab}>For GOX</button>
      </div>

      {/* Choose Next Step Section */}
      <div className={styles.workflowSection}>
        <div className={styles.workflowHeader}>
          <h2 className={styles.sectionTitle}>Choose next Step</h2>
          <div className={styles.currentOwner}>
            <span>Current Owner - {orderData.nftDetails?.nftHolder}</span>
          </div>
        </div>

        {/* RFQ Status Tracker */}
        <RFQStatusTrackerGox
          orderData={orderData}
          orderId={orderData.id}
          onGenerateQR={handleGenerateQR}
          qrLoading={qrLoading}
        />
      </div>

      {/* Order Overview Section */}
      <OrderOverview orderData={orderData} />

      {/* RFQ Details Section */}
      <div className={styles.rfqDetailsWrapper}>
        <RFQDetailsSection rfqData={rfqData} quoteData={quoteData} />
      </div>
      {showQRModal && (
        <ShowQRPickupModal
          isOpen={showQRModal}
          onClose={() => setShowQRModal(false)}
          details={{
            assignedDriver: orderData?.driverData?.firstName 
              ? `${orderData.driverData.firstName} ${orderData.driverData.lastName || ''}`.trim()
              : orderData?.deliveryAddress?.assignedDriverName || 'N/A',
            connectNumber: orderData?.driverData?.phone || orderData?.deliveryAddress?.phone || 'N/A',
            vehicle: orderData?.vehicleData?.vehicleNumber || orderData?.deliveryAddress?.assignedVehicleId || 'N/A',
            poId: poId || 'N/A',
            expectedDeliveryDate: orderData?.deliveryDate || undefined,
            generateData: qrData || undefined,
          }}
        />
      )}
    </>
  );
}
