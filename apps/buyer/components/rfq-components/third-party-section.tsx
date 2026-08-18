'use client';
import { Search } from 'lucide-react';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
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

// Fallback when packageType is missing: infer it from whichever nested
// dimensions object the order actually carries
const PACKAGE_TYPE_BY_DIMENSIONS: Array<[string, string]> = [
  ['boxDimensions', 'Box'],
  ['bagDimensions', 'Bag'],
  ['barrelDimensions', 'Barrel'],
  ['containerDimensions', 'Container'],
];

const parsePackages = (packageData: any): any[] => {
  if (Array.isArray(packageData)) return packageData;
  if (typeof packageData === 'string') {
    try {
      const parsed = JSON.parse(packageData);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
};

const resolvePackageType = (pkg: any) => {
  const explicitType = String(pkg?.packageType || '').trim();
  if (explicitType) return explicitType;

  const inferred = PACKAGE_TYPE_BY_DIMENSIONS.find(([key]) => pkg?.[key]);
  return inferred ? inferred[1] : '';
};

const pluralize = (label: string, count: number) => {
  if (count === 1) return label;
  return /(?:s|x|ch|sh)$/i.test(label) ? `${label}es` : `${label}s`;
};

// A single package is labelled by its own type (Box/Bag/Barrel/Container);
// mixed packages have no one type, so they stay on the generic Unit/Units
const resolveTransportUnitLabel = (orderData: any, count: number) => {
  const packages = parsePackages(orderData?.packageData);
  const singlePackageType =
    packages.length === 1 ? resolvePackageType(packages[0]) : '';

  return pluralize(singlePackageType || 'Unit', count);
};

const extractLivestockDetails = (rfq: any) => {
  const notes = String(rfq?.additionalNotes || '');

  // Species - check multiple sources
  const speciesFromPayload =
    rfq?.species ||
    rfq?.animalType ||
    rfq?.productSubCategory ||
    rfq?.subCategory ||
    rfq?.category ||
    rfq?.productCategory ||
    rfq?.shipmentDetails?.species ||
    rfq?.livestockData?.shipmentDetails?.species ||
    rfq?.livestock?.species ||
    rfq?.livestockData?.productSummary?.productSubCategory ||
    rfq?.livestockData?.productSummary?.subCategory ||
    null;

  // Headcount - check multiple sources
  const headcountFromPayload =
    rfq?.headcount ??
    rfq?.quantity ??
    rfq?.numberOfAnimals ??
    rfq?.numberOfAnimalsHeadcount ??
    rfq?.shipmentDetails?.headcount ??
    rfq?.livestockData?.shipmentDetails?.headcount ??
    rfq?.livestock?.headcount ??
    rfq?.item?.quantity ??
    rfq?.livestockData?.productSummary?.quantity ??
    null;

  // Try to extract from notes if not found in payload
  const speciesMatch =
    notes.match(/(?:^|\n)\s*-\s*Species\s*:\s*([^\n]+)/i) ||
    notes.match(/\bSpecies\s*:\s*([^\n]+)/i) ||
    notes.match(/\bBreed\s*:\s*([^\n]+)/i);
  const headcountMatch =
    notes.match(
      /(?:Number of Animals\s*\(Headcount\)|Headcount|No\.?\s*of\s*Animals|Number of Animals|Quantity)\s*:\s*([0-9]+)/i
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
  const router = useRouter();
  const [showIoTModal, setShowIoTModal] = useState(false);
  const ppdPoId = orderData?.ppdPo?.poId || orderData?.poId || orderData?.id || '';
  const isLivestockOrder = resolveLivestockFlag(orderData);
  const transportUnitCount = orderData?.remainingBoxes ?? readyItems ?? 0;
  const transportUnitLabel = resolveTransportUnitLabel(
    orderData,
    Number(transportUnitCount)
  );
  const hasExistingThirdPartyTransport =
    (Array.isArray(orderData?.deliveryData) && orderData.deliveryData.length > 0) ||
    (Array.isArray(orderData?.fedexTranxOrder) && orderData.fedexTranxOrder.length > 0);
  const hasTransxRfq =
    Array.isArray(orderData?.transxRfqDetails) &&
    orderData.transxRfqDetails.length > 0;
  if (isLivestockOrder && hasTransxRfq) return null;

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
        <h2 className={`${styles.transportTitle}`}>
          {isLivestockOrder
            ? "Let's arrange transport for this Livestock Order"
            : `${transportUnitCount} ${transportUnitLabel} Ready for transport lets arrange transport`}
        </h2>
      </div>

      {/* For livestock orders, only show Post New Requirement button */}
      {isLivestockOrder ? (
        <div className={styles.transportActionButtons}>
          <button
            className={styles.transportButton}
            onClick={() => {
              const returnUrl = window.location.pathname + window.location.search;
              console.log('Setting sessionStorage returnToActiveOrder:', returnUrl);
              sessionStorage.setItem('returnToActiveOrder', returnUrl);
              router.push(`/app/new-rfq/create-gox-rfq?ppdPoId=${ppdPoId}&productType=livestock`);
            }}
          >
            Request new quote from Open Logistics Network
          </button>
          <button
            className={styles.assignButton}
            onClick={handleAssign}
            disabled={!selectedRFQ || isassigning}
          >
            {isassigning ? 'Assigning...' : 'Assign'}
          </button>
        </div>
      ) : (
        <>
          {/* Search and Action Buttons for non-livestock */}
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
            <button
              className={styles.transportButton}
              onClick={handleThirdPartyClick}
            >
              3rd Party Transport
            </button>
              <button
                className={styles.transportButton}
                onClick={() => {
                  window.location.href = `/app/new-rfq/create-gox-rfq?ppdPoId=${ppdPoId}`;
                }}
              >
                    Request new quote from Open Logistics Network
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

          {/* Table for non-livestock */}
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
                          <th>Status</th>
                      <th>No. of Box</th>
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

                      // Format ID
                      let displayId = 'N/A';
                      if (rfq.poId) {
                        const poIdStr = String(rfq.poId);
                        displayId = poIdStr.startsWith('PO')
                          ? poIdStr
                          : `PO ${poIdStr.slice(-7)}`;
                      } else if (rfq.id) {
                        const rfqIdStr = String(rfq.id);
                        displayId = rfqIdStr.startsWith('RFQ')
                          ? rfqIdStr
                          : `RFQ ${rfqIdStr.slice(-6)}`;
                      }

                      return (
                        <tr key={rfqId}>
                          <td className={styles.boxColumn}>
                            {vendorName !== '--' ? vendorName : <span>--</span>}
                          </td>
                          <td className={styles.boxColumn}>{displayId}</td>
                          <td className={styles.boxColumn}>{rfqTitle}</td>
                          <td className={styles.boxColumn}>{postedDate}</td>
                             <td className={styles.statusColumn}>{rfq?.status ?? '-'}</td>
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
        </>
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