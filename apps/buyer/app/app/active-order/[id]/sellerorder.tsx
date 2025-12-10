'use client';

import { useRouter } from 'next/navigation';
import moment from 'moment';
import { ArrowLeft, Search } from 'lucide-react';
import RFQStatusTracker from 'apps/buyer/components/rfq-components/rfq-status-tracker';
import { OrderOverview } from 'apps/buyer/components/active-order';
import RFQDetailsSection from 'apps/buyer/components/rfq-components/rfq-details-section';
import { CenteredLoader } from 'apps/buyer/components';
import styles from './page.module.css';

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

export default function SellerOrder({
  orderData,
  poId,
  rfqType,
  vendor,
  paymentInfo,
  quoteData,
  rfqData,
  readyItems,
  totalItems,
  ppdPoId,
  router,
  isProcessingStatus,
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

  // Seller-specific data
  const seller = orderData.seller || vendor;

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
        <button className={`${styles.tab} ${styles.tabActive}`}>
          Active
        </button>
        <button className={styles.tab}>Open RFQ</button>
        <button className={styles.tab}>For Seller</button>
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
        <RFQStatusTracker
          currentStatus={orderData.orderStatus}
          orderId={orderData.id}
          rfqType={rfqType}
          poId={poId}
          poType="Seller"
          orderData={orderData}
          vendor={seller}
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

      {/* Transport Arrangement Section */}
      {isProcessingStatus  && orderData?.remainingBoxes > 0 && (
        <div className={styles.transportSection}>
          {/* Header */}
          <div className={styles.transportHeader}>
            <h2 className={styles.transportTitle}>
              {readyItems} {readyItems === 1 ? 'Box' : 'Boxes'} Ready for Transport lets arrange transport
            </h2>
          </div>

          {/* Search and Action Buttons */}
          <div className={`${styles.transportControls} ${rfqs?.length === 0 ? styles.transportControlsRight : ''}`}>
            {rfqs?.length > 0 && (
              <div className={styles.searchWrapper}>
                <Search size={20} className={styles.searchIcon} />
                <input
                  type="text"
                  placeholder="Search by Quote ID or Name"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={styles.searchInput}
                />
              </div>
            )}
            <div className={styles.transportActionButtons}>
              <button className={styles.transportButton}>
                3rd Party Transport
              </button>
              <button 
                className={styles.transportButton}
                onClick={() => {
                  window.location.href = `/app/new-rfq/create-gox-rfq?ppdPoId=${orderData.id}`;
                }}
              >
                Post New Requirement
              </button>
              <button 
                className={styles.assignButton}
                onClick={handleAssign}
                disabled={!selectedRFQ || isAssigning}
              >
                {isAssigning ? 'Assigning...' : 'Assign'}
              </button>
            </div>
          </div>

          {/* Table */}
          {rfqsLoading ? (
            <CenteredLoader />
          ) : rfqs.length > 0 && (
            <div className={styles.transportTable}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Project Heading</th>
                    <th>Posted Date</th>
                    <th>Vendor</th>
                    <th>No. of Box</th>
                  </tr>
                </thead>
                <tbody>
                  {rfqs.map((rfq) => {
                    const rfqId = rfq?.id || '';
                    const isSelected = selectedRFQ === rfqId;
                    const rfqTitle = rfq?.productName || rfq?.title || 'N/A';
                    const postedDate = rfq?.createdAt
                      ? moment(rfq.createdAt).format('DD MMM YYYY')
                      : 'N/A';
                    const vendorName = getVendorName(rfq);
                    const boxCount = getBoxCount(rfq);
                    // Format ID - use PO ID or RFQ ID with proper prefix
                    let displayId = 'N/A';
                    if (rfq.poId) {
                      // If PO ID exists, format as PO + last 7-8 chars
                      const poIdStr = String(rfq.poId);
                      displayId = poIdStr.startsWith('PO') ? poIdStr : `PO${poIdStr.slice(-7)}`;
                    } else if (rfq.id) {
                      // For RFQ, use RFQ + last 6-7 chars
                      const rfqIdStr = String(rfq.id);
                      displayId = rfqIdStr.startsWith('RFQ') ? rfqIdStr : `RFQ${rfqIdStr.slice(-6)}`;
                    }

                    return (
                      <tr key={rfqId}>
                        <td className={styles.idColumn}>{displayId}</td>
                        <td className={styles.headingColumn}>{rfqTitle}</td>
                        <td className={styles.dateColumn}>{postedDate}</td>
                        <td className={styles.vendorColumn}>
                          {vendorName !== '--' ? (
                            <a
                              href="#"
                              onClick={(e) => {
                                e.preventDefault();
                                // Handle vendor click if needed
                              }}
                              className={styles.vendorLink}
                            >
                              {vendorName}
                            </a>
                          ) : (
                            <span>--</span>
                          )}
                        </td>
                        <td className={styles.boxColumn}>
                          <div className={styles.boxCountWrapper}>
                            <span>{boxCount}</span>
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => handleToggleSelect(rfqId)}
                              className={styles.checkbox}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) }
        </div>
      )}

      {/* Order Overview Section */}
      <OrderOverview orderData={orderData} />

      {/* RFQ Details Section */}
      <div className={styles.rfqDetailsWrapper}>
        <RFQDetailsSection rfqData={rfqData} quoteData={quoteData} />
      </div>

      {/* Seller Order Specific Details */}
     
    </>
  );
}
