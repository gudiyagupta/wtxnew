'use client';
import { Search } from 'lucide-react';
import styles from './third-party.module.css';
import CenteredLoader from '../loader/CenteredLoader';
import moment from 'moment';
export const ThirdPartySection = ({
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



  return (
    <div className={styles.transportSection}>
      {/* Header */}
      <div className={styles.transportHeader}>
        <h2 className={`${styles.transportTitle} ${rfqs?.length > 0 ? 'mt-3' : ''}`}>
          {readyItems} {readyItems === 1 ? 'Box' : 'Boxes'} Ready for Transport
          lets arrange transport
        </h2>
      </div>

      {/* Search and Action Buttons */}
      <div
        className={`${styles.transportControls} ${
          rfqs?.length === 0 ? styles.transportControlsRight : ''
        }`}
      >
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
            disabled={!selectedRFQ || isassigning}
          >
            {isassigning ? 'Assigning...' : 'Assign'}
          </button>
        </div>
      </div>

      {/* Table */}
      {
        rfqs?.length > 0 && (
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
                {rfqs.map((rfq: any) => {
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
                    displayId = poIdStr.startsWith('PO')
                      ? poIdStr
                      : `PO${poIdStr.slice(-7)}`;
                  } else if (rfq.id) {
                    // For RFQ, use RFQ + last 6-7 chars
                    const rfqIdStr = String(rfq.id);
                    displayId = rfqIdStr.startsWith('RFQ')
                      ? rfqIdStr
                      : `RFQ${rfqIdStr.slice(-6)}`;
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
        )
      }
    </div>
  );
};
