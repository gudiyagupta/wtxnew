'use client';
import { Search } from 'lucide-react';
import { useState } from 'react';
import styles from './third-party.module.css';
import CenteredLoader from '../loader/CenteredLoader';
import moment from 'moment';
import IoTWarningModal from '../third-party-flow/IoTWarningModal';

const resolveLivestockFlag = (orderData: any) => {
  const productType = String(
    orderData?.productType ||
      orderData?.productData?.attributes?.productType ||
      orderData?.livestockData?.productSummary?.productType ||
      orderData?.livestockData?.attributes?.productType ||
      orderData?.livestockData?.shipmentDetails?.shipmentType ||
      ''
  )
    .toLowerCase()
    .trim();

  return (
    productType === 'livestock' ||
    String(orderData?.item?.unit || '').toLowerCase().trim() === 'head'
  );
};

const extractLivestockDetails = (rfq: any) => {
  const notes = String(rfq?.additionalNotes || '');

  const speciesFromPayload =
    rfq?.species ||
    rfq?.animalType ||
    rfq?.shipmentDetails?.species ||
    rfq?.livestockData?.shipmentDetails?.species ||
    rfq?.livestock?.species ||
    null;
  const headcountFromPayload =
    rfq?.headcount ??
    rfq?.numberOfAnimals ??
    rfq?.numberOfAnimalsHeadcount ??
    rfq?.shipmentDetails?.headcount ??
    rfq?.livestockData?.shipmentDetails?.headcount ??
    rfq?.livestock?.headcount ??
    null;

  const speciesMatch =
    notes.match(/(?:^|\n)\s*-\s*Species\s*:\s*([^\n]+)/i) ||
    notes.match(/\bSpecies\s*:\s*([^\n]+)/i);
  const headcountMatch =
    notes.match(
      /(?:Number of Animals\s*\(Headcount\)|Headcount|No\.?\s*of\s*Animals|Number of Animals)\s*:\s*([0-9]+)/i
    ) || notes.match(/\bHeadcount\s*:\s*([0-9]+)/i);

  const species = String(speciesFromPayload || speciesMatch?.[1] || 'N/A').trim();
  const headcount = String(headcountFromPayload ?? headcountMatch?.[1] ?? '--').trim();

  return {
    species,
    headcount,
  };
};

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
  const [showIoTModal, setShowIoTModal] = useState(false);
  const ppdPoId = orderData?.ppdPo?.poId || orderData?.poId || orderData?.id || '';
  const isLivestockOrder = resolveLivestockFlag(orderData);
  const hasExistingThirdPartyTransport =
    (Array.isArray(orderData?.deliveryData) && orderData.deliveryData.length > 0) ||
    (Array.isArray(orderData?.fedexTranxOrder) && orderData.fedexTranxOrder.length > 0);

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
          {isLivestockOrder
            ? "Let's arrange transport for this Livestock Order"
            : `${orderData?.remainingBoxes ?? readyItems ?? 0} ${
                (orderData?.remainingBoxes ?? readyItems ?? 0) === 1 ? 'Box' : 'Boxes'
              } Ready for transport lets arrange transport`}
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
              placeholder="Search by Quote ID or Name"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={styles.searchInput}
            />
          </div>
        )}
        <div className={styles.transportActionButtons}>
        {!isLivestockOrder && (  
          <button 
            className={styles.transportButton}
            onClick={handleThirdPartyClick}>
            {hasExistingThirdPartyTransport ? 'Add More Transport' : '3rd Party Transport'}
          </button>)}
          <button
            className={styles.transportButton}
            onClick={() => {
              window.location.href = `/app/new-rfq/create-gox-rfq?ppdPoId=${ppdPoId}`;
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

      {/* Table*/}
      {(rfqs?.length > 0 || searchTerm) && (
        <div className={styles.transportTable}>
          {rfqs?.length > 0 ? (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Vendor</th>
                  <th>ID</th>
                  <th>Project Heading</th>
                  <th>Posted Date</th>
                  <th>No. of Box</th>
                  {isLivestockOrder && <th>Species</th>}
                  {isLivestockOrder && <th>Headcount</th>}
                </tr>
              </thead>
              <tbody>
                {rfqs.map((rfq: any) => {
                  const rfqId = rfq?.id || '';
                  const isSelected = selectedRFQ === rfqId;
                  const rfqTitle = rfq?.title || rfq?.productName || 'N/A';
                  const postedDate = rfq?.createdAt
                    ? moment(rfq.createdAt).format('DD MMM YYYY')
                    : 'N/A';
                  const vendorName = getVendorName(rfq);
                  const boxCount = getBoxCount(rfq);
                  const { species, headcount } = extractLivestockDetails(rfq);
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
                            }}
                            className={styles.vendorLink}
                          >
                            {vendorName}
                          </a>
                        ) : (
                          <span>--</span>
                        )}
                      </td>
                      <td className={styles.boxColumn}>{displayId}</td>
                      <td className={styles.boxColumn}>{rfqTitle}</td>
                      <td className={styles.boxColumn}>{postedDate}</td>
                      <td className={styles.boxColumn}>
                        <div className={styles.boxCountWrapper}>
                          <span>{isLivestockOrder ? '--' : boxCount}</span>
                        </div>
                      </td>
                      {isLivestockOrder && (
                        <td className={styles.boxColumn}>{species}</td>
                      )}
                      {isLivestockOrder && (
                        <td className={styles.boxColumn}>
                          <div className={styles.boxCountWrapper}>
                            <span>{headcount}</span>
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => handleToggleSelect(rfqId)}
                              className={styles.checkbox}
                            />
                          </div>
                        </td>
                      )}
                      {!isLivestockOrder && (
                        <td className={styles.boxColumn}>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleToggleSelect(rfqId)}
                            className={styles.checkbox}
                          />
                        </td>
                      )}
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