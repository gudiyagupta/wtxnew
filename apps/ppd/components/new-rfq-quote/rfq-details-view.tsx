'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@apollo/client';
import moment from 'moment';
import { GET_RFQ_VIEW_DETAIL } from '../../graphql/queries/index';
import styles from './rfq-quote.module.css';
import TopPanel from './components/TopPanel';

const RfqDetailsView: React.FC = () => {
  const router = useRouter();
  const params = useParams();
  const rfqId = params?.id as string;
  const [activePackageIndex, setActivePackageIndex] = React.useState(0);

  // Fetch RFQ details
  const { data, loading, error } = useQuery(GET_RFQ_VIEW_DETAIL, {
    variables: {
      input: {
        id: rfqId,
        type: true,
      },
    },
    skip: !rfqId,
    errorPolicy: 'all',
  });

  const rfqData = data?.getRfqViewDetail?.data;
  const changeRequest = Array.isArray(rfqData?.changeRequest) ? rfqData.changeRequest : [];
  const firstChangeRequest = changeRequest?.[0];
  const hasChangeRequest = !!firstChangeRequest?.message;

  const formatDate = (date: string) => {
    if (!date) return '';
    return moment(date).format('DD MMM YYYY h:mm A');
  };

  const formatAddress = (address: any) => {
    if (!address) return '—';
    if (typeof address === 'string') {
      try {
        address = JSON.parse(address);
      } catch {
        return address;
      }
    }
    const parts = [
      address.addressLine1,
      address.addressLine2,
      address.city,
      address.state,
      address.country,
      address.zipCode || address.pincode,
    ].filter(Boolean);
    return parts.join(', ') || '—';
  };

  const handleUpdateQuotation = () => {
    router.push(`/app/new-rfq-details/${rfqId}?mode=update`);
  };

  if (loading) {
    return (
      <div className={styles.pageWrapper} style={{ paddingTop: 12 }}>
        <div className={styles.inner}>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
            <div>Loading...</div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !rfqData) {
    return (
      <div className={styles.pageWrapper} style={{ paddingTop: 12 }}>
        <div className={styles.inner}>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
            <div>Error loading RFQ details. Please try again.</div>
          </div>
        </div>
      </div>
    );
  }

  const packages = rfqData.packageDimensions || [];
  const activePackage = packages[activePackageIndex] ?? packages[0];
  const requiredMaterials = rfqData.additionalRequiredProduct || [];
  const quotationDate = formatDate(rfqData.quoteUpdated || rfqData.createdAt);
  const estimatedTime = rfqData.estimatedDeliveryTime?.[0] || rfqData.estimateTime || '—';
  const expiryDate = rfqData.expiryDate ? moment(rfqData.expiryDate).fromNow() : '—';

  return (
    <div className={styles.pageWrapper} style={{ paddingTop: 12 }}>
      <div className={styles.inner}>
        {/* Top Card */}
        <TopPanel 
          isViewRfq 
          isChangeRequest={!!hasChangeRequest} 
          rfqData={rfqData}
          onUpdateQuotation={hasChangeRequest ? handleUpdateQuotation : undefined}
        />

        {/* Quote Details */}
        <section className={styles.sectionCard} style={{ marginTop: 16 }}>
          <header className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Quote Details</h2>
          </header>
          <div className={styles.tableResponsive}>
            <table className={styles.table}>
              <tbody>
                <tr>
                  <td>Quotation Date</td>
                  <td>{quotationDate}</td>
                  <td>Qty for quote</td>
                  <td>{rfqData.quantity || '—'}</td>
                </tr>
                <tr>
                  <td>Estimated Preparation Time (days)</td>
                  <td>{estimatedTime}</td>
                  <td>Integrity Tracker Required</td>
                  <td>{rfqData.integrityTracker ? 'Yes' : 'No'}</td>
                </tr>
                <tr>
                  <td>Product Quote Price ($)</td>
                  <td>${rfqData.productQuotePrice || '—'}</td>
                  <td>Expiring in</td>
                  <td>{expiryDate}</td>
                </tr>
                <tr>
                  <td>Total Estimated Value ($)</td>
                  <td>${rfqData.totalEstimatedValue || rfqData.overallPrice || '—'}</td>
                  <td />
                  <td />
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Required Materials */}
        {requiredMaterials.length > 0 && (
          <section className={styles.sectionCard} style={{ marginTop: 16 }}>
            <header className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Required Materials</h2>
            </header>
            <div className={styles.tableResponsive}>
              <table className={styles.table}>
                <thead className={styles.tableLight}>
                  <tr>
                    <th>Material</th>
                    <th>Unit Type</th>
                    <th>Quantity</th>
                    <th>Provider</th>
                    <th>Mandatory</th>
                  </tr>
                </thead>
                <tbody>
                  {requiredMaterials.map((m: any, index: number) => (
                    <tr key={index}>
                      <td>{m.name || '—'}</td>
                      <td>{m.unit || '—'}</td>
                      <td>{m.quantity || '—'}</td>
                      <td>{m.provider || '—'}</td>
                      <td>{m.mandatory === true || m.mandatory === 'true' ? 'Yes' : 'No'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Transport Details */}
        {packages.length > 0 && (
          <section className={styles.sectionCard} style={{ marginTop: 16 }}>
            <header className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Transport Details</h2>
            </header>
            <div className={styles.transportGrid}>
              <div className={styles.packageList}>
                {packages.map((p: any, idx: number) => {
                  const isOpen = activePackageIndex === idx;

                  return (
                    <div key={idx} className={`${styles.packageItem} ${isOpen ? styles.isOpen : ''}`}>
                      <button
                        type="button"
                        className={styles.packageHeader}
                        onClick={() => setActivePackageIndex(idx)}
                        aria-expanded={isOpen}
                        aria-controls={`package-${idx}`}
                      >
                        <span className={styles.packageTitle}>Package {idx + 1}</span>
                        <span className={styles.packageToggle}>{isOpen ? '-' : '+'}</span>
                      </button>
                      {isOpen && (
                        <div id={`package-${idx}`} className={styles.packageBody}>
                          <div className={styles.packageSection}>
                            <div className={styles.packageSectionTitle}>Package dimension/weight</div>
                            <div className={styles.packageGrid}>
                              <span className={styles.packageLabel}>Length</span>
                              <span className={styles.packageValue}>{p.length ? `${p.length} ${p.unit || p.measurementUnit || ''}` : '—'}</span>
                              <span className={styles.packageLabel}>Width</span>
                              <span className={styles.packageValue}>{p.width ? `${p.width} ${p.unit || p.measurementUnit || ''}` : '—'}</span>
                              <span className={styles.packageLabel}>Height</span>
                              <span className={styles.packageValue}>{p.height ? `${p.height} ${p.unit || p.measurementUnit || ''}` : '—'}</span>
                              <span className={styles.packageLabel}>Weight (Per Box)</span>
                              <span className={styles.packageValue}>{p.weight ? `${p.weight} ${p.unit || p.measurementUnit || ''}` : '—'}</span>
                              <span className={styles.packageLabel}>No. of Boxes</span>
                              <span className={styles.packageValue}>{p.boxCount || '—'}</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {activePackage && (
                <div className={styles.addressPanel}>
                  <div className={styles.addressSection}>
                    <div className={styles.addressTitle}>Materials Delivery Address for Preparation</div>
                    <div className={styles.addressText}>
                      {formatAddress(rfqData.materialsDeliveryAddress || rfqData.pickupAddress)}
                    </div>
                  </div>
                  <div className={styles.addressSection}>
                    <div className={styles.addressTitle}>Pickup Address for final delivery</div>
                    <div className={styles.addressText}>
                      {formatAddress(rfqData.pickUpAddress || rfqData.pickupAddress)}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Additional Notes */}
        <section className={styles.sectionCard} style={{ marginTop: 16 }}>
          <header className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Additional Notes</h2>
          </header>
          <div className={styles.sectionContent} style={{ padding: 16 }}>
            {rfqData.quoteAdditionalNotes || rfqData.additionalNotes || 'No additional notes provided.'}
          </div>
          <div style={{ marginTop: 12, color: '#111827', fontWeight: 600, padding: 16, borderTop: '1px solid #e5e7eb' }}>
            Further Negotiation Possible: {rfqData.furtherNegotiationPossible ? 'Yes' : 'No'}
          </div>
        </section>
      </div>
    </div>
  );
};

export default RfqDetailsView;
