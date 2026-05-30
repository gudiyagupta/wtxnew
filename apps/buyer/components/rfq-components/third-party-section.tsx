'use client';
import { Search } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './third-party.module.css';
import CenteredLoader from '../loader/CenteredLoader';
import moment from 'moment';
import IoTWarningModal from '../third-party-flow/IoTWarningModal';
import { getStatusDisplay } from './material-provisioning-card/utils';

export const ThirdPartySection = ({
  pickupDate,
  readyItems,
  rfqs,
  getVendorName,
  getBoxCount,
  rfqloading,
  handleToggleSelect,
  handleAssign,
  selectedRFQ,
  isassigning,
  searchTerm,
  setSearchTerm,
  orderData,
}: any) => {
  const router = useRouter();
  const [showIoTModal, setShowIoTModal] = useState(false);
  const ppdPoId = orderData?.ppdPo?.poId || orderData?.poId || orderData?.id || '';

  const handleThirdPartyClick = () => {
    setShowIoTModal(true);
    if (pickupDate && moment(pickupDate).isValid()) {
      const normalizedPickupDate = moment(pickupDate);
      localStorage.setItem('pickupDate', normalizedPickupDate.toISOString());
      return;
    }

    localStorage.removeItem('pickupDate');
  };

  const handleProceed = () => {
    setShowIoTModal(false);
    window.location.href = `/app/active-order/arrange-transport?ppdPoId=${ppdPoId}`;
    // Add your proceed logic here
    // For example, navigate to a page or trigger an action
  };

  return (
    <div className={styles.transportSection}>
      {/* Header */}
      <div className={styles.transportHeader}>
        <h2 className={`${styles.transportTitle} ${rfqs?.length > 0 ? 'mt-3' : ''}`}>
          {orderData?.remainingBoxes ?? readyItems ?? 0} {(orderData?.remainingBoxes ?? readyItems ?? 0) === 1 ? 'Box' : 'Boxes'} Ready for transport lets arrange transport
        </h2>
      </div>

      {/* Search and Action Buttons */}
      <div
        className={`${styles.transportControls} ${
          rfqs?.length === 0 && !searchTerm ? styles.transportControlsRight : ''
        }`}
      >
        {/* Show search bar if there are RFQs OR if user has searched (to keep it visible during search) */}
        {(rfqs?.length > 0 || searchTerm) && (
          <div className={styles.searchWrapper}>
            <Search size={20} className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search by ID or Name"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={styles.searchInput}
            />
          </div>
        )}
        <div className={styles.transportActionButtons}>
          <button 
            className={styles.transportButton}
            onClick={handleThirdPartyClick}
          >
            3rd Party Transport
          </button>
          <button
            className={styles.transportButton}
            onClick={() => {
              const returnUrl = window.location.pathname + window.location.search;
              console.log('Setting sessionStorage returnToActiveOrder:', returnUrl);
              sessionStorage.setItem('returnToActiveOrder', returnUrl);
              router.push(`/app/new-rfq/create-gox-rfq?ppdPoId=${ppdPoId}`);
            }}
          >
            Post New GoX Requirement
          </button>
          <button
            className={styles.assignButton}
            onClick={handleAssign}
            disabled={!selectedRFQ || isassigning}
          >
            {isassigning ? 'Assigning...' : 'Assign'}
          </button>
        </div>
      </div>

      {/* Table */}
      {(rfqs?.length > 0 || searchTerm) && (
        <div className={styles.transportTable}>
          {rfqs?.length > 0 ? (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Vendor</th>
                  <th>ID</th>
                  <th>Project Heading</th>
                  <th>Status</th>
                  <th>Posted Date</th>
                  <th>No. of Box</th>
                </tr>
              </thead>
              <tbody>
                {rfqs.map((rfq: any) => {
                  const rfqId = rfq?.id || '';
                  const isSelected = selectedRFQ === rfqId;
                  const rfqTitle =  rfq?.title ||rfq?.productName || 'N/A';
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
                    displayId = poIdStr.startsWith('PO')
                      ? poIdStr
                      : `PO ${poIdStr.slice(-7)}`;
                  } else if (rfq.id) {
                    // For RFQ, use RFQ + last 6-7 chars
                    const rfqIdStr = String(rfq.id);
                    displayId = rfqIdStr.startsWith('RFQ')
                      ? rfqIdStr
                      : `RFQ ${rfqIdStr.slice(-6)}`;
                  }

                  return (
                    <tr key={rfqId}>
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
                      <td className={styles.idColumn}>{displayId}</td>
                      <td className={styles.headingColumn}>{rfqTitle}</td>
                      <td className={styles.statusColumn}>{getStatusDisplay(rfq.status)}</td>
                      <td className={styles.dateColumn}>{postedDate}</td>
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
          ) : (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>
              No results found for &quot;{searchTerm}&quot;
            </div>
          )}
        </div>
      )}

      {/* IoT Warning Modal */}
      {showIoTModal && (
        <IoTWarningModal
          onClose={() => setShowIoTModal(false)}
          onProceed={handleProceed}
        />
      )}
    </div>
  );
};
