'use client';

import React from 'react';
import styles from './rfq-quote.module.css';
import TopPanel from './components/TopPanel';

const materials = [
  { material: 'Rose Flower', unit: 'KG', qty: '10', provider: 'PPD will provide', mandatory: 'Yes' },
  { material: 'Custored Milks', unit: 'KG', qty: '30', provider: 'PPD will provide', mandatory: 'Yes' },
  { material: 'Plastic Paper', unit: 'Meter', qty: '200', provider: 'Buyer will provide', mandatory: 'Yes' },
  { material: 'Can Drink Bottles - 100 ML', unit: 'Number', qty: '400', provider: 'Buyer will Provide', mandatory: 'Yes' },
];

const packages = [
  {
    title: 'Package 1',
    length: '5 IN',
    width: '3 IN',
    height: '100GM',
    perBox: '10 KG',
    boxes: '05',
    trackers: '05',
    cost: '$50.00',
    materialAddress: '258 Eastport Manor Road Juárez\nUnited States Brookhaven  New York 11949\nMical Jordan\n+01 39323 33030',
    pickupAddress: '258 Eastport Manor Road Juárez\nUnited States Brookhaven  New York 11949\nMical Jordan\n+01 39323 33030',
  },
  {
    title: 'Package 2',
    length: '—',
    width: '—',
    height: '—',
    perBox: '—',
    boxes: '—',
    trackers: '—',
    cost: '—',
    materialAddress: '—',
    pickupAddress: '—',
  },
];

const RfqDetailsView: React.FC = () => {
  const [activePackageIndex, setActivePackageIndex] = React.useState(0);
  const activePackage = packages[activePackageIndex] ?? packages[0];

  return (
    <div className={styles.pageWrapper} style={{ paddingTop: 12 }}>
      <div className={styles.inner}>
        {/* Top Card */}
       <TopPanel isViewRfq isChangeRequest />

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
                  <td>24 Jan 2025 8:00 PM</td>
                  <td>Qty for quote</td>
                  <td>1000</td>
                </tr>
                <tr>
                  <td>Estimated Preparation Time (days)</td>
                  <td>29 Feb 2026</td>
                  <td>Integrity Tracker Required</td>
                  <td>Yes</td>
                </tr>
                <tr>
                  <td>Product Quote Price ($)</td>
                  <td>$40,000</td>
                  <td>Expiring in</td>
                  <td>3 days</td>
                </tr>
                <tr>
                  <td>Total Estimated Value ($)</td>
                  <td>$41,000</td>
                  <td />
                  <td />
                </tr>
              </tbody>
            </table>
          </div>
          {/* <div style={{ marginTop: 12, display: 'flex', gap: 10, alignItems: 'center' }}>
            <div className={styles.serviceThumb} style={{ height: 48, width: 64, background: '#dce7f5' }} />
            <div>
              <div className={styles.serviceTextTitle}>Bottle design to production</div>
              <div className={styles.serviceTextSubtitle}>Packaging. Plastic bottle</div>
            </div>
            <span className={styles.ratingBadge} style={{ marginLeft: 'auto' }}>
              4.7 ★
            </span>
          </div> */}
        </section>

        {/* Required Materials */}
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
                {materials.map((m) => (
                  <tr key={m.material}>
                    <td>{m.material}</td>
                    <td>{m.unit}</td>
                    <td>{m.qty}</td>
                    <td>{m.provider}</td>
                    <td>{m.mandatory}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Transport Details */}
        <section className={styles.sectionCard} style={{ marginTop: 16 }}>
          <header className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Transport Details</h2>
          </header>
          <div className={styles.transportGrid}>
            <div className={styles.packageList}>
              {packages.map((p, idx) => {
                const isOpen = activePackageIndex === idx;

                return (
                  <div key={p.title} className={`${styles.packageItem} ${isOpen ? styles.isOpen : ''}`}>
                    <button
                      type="button"
                      className={styles.packageHeader}
                      onClick={() => setActivePackageIndex(idx)}
                      aria-expanded={isOpen}
                      aria-controls={`package-${idx}`}
                    >
                      <span className={styles.packageTitle}>{p.title}</span>
                      <span className={styles.packageToggle}>{isOpen ? '-' : '+'}</span>
                    </button>
                    {isOpen && (
                      <div id={`package-${idx}`} className={styles.packageBody}>
                        <div className={styles.packageSection}>
                          <div className={styles.packageSectionTitle}>Package dimension/weight</div>
                          <div className={styles.packageGrid}>
                            <span className={styles.packageLabel}>Length</span>
                            <span className={styles.packageValue}>{p.length}</span>
                            <span className={styles.packageLabel}>Width</span>
                            <span className={styles.packageValue}>{p.width}</span>
                            <span className={styles.packageLabel}>Height</span>
                            <span className={styles.packageValue}>{p.height}</span>
                            <span className={styles.packageLabel}>Weight (Per Box)</span>
                            <span className={styles.packageValue}>{p.perBox}</span>
                            <span className={styles.packageLabel}>No. of Boxes</span>
                            <span className={styles.packageValue}>{p.boxes}</span>
                          </div>
                        </div>
                        <div className={styles.packageSection}>
                          <div className={styles.packageSectionTitle}>Package dimension/weight</div>
                          <div className={styles.packageGrid}>
                            <span className={styles.packageLabel}>Trackers Required Per box</span>
                            <span className={styles.packageValue}>{p.trackers}</span>
                            <span className={styles.packageLabel}>Total Cost</span>
                            <span className={styles.packageValue}>{p.cost}</span>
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
                  <div className={styles.addressText}>{activePackage.materialAddress}</div>
                </div>
                <div className={styles.addressSection}>
                  <div className={styles.addressTitle}>Pickup Address for final delivery</div>
                  <div className={styles.addressText}>{activePackage.pickupAddress}</div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Additional Notes */}
        <section className={styles.sectionCard} style={{ marginTop: 16 }}>
          <header className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Additional Notes</h2>
          </header>
          <div className={styles.sectionContent} style={{ padding: 16 }}>
            Our organization is currently looking to procure 2 tons of freshly harvested apples and grapes to support our
            upcoming bulk distribution and processing operations. We aim to partner with reliable suppliers, farmers, or
            distributors who can consistently deliver high-quality, farm-fresh produce that meets our grading, freshness,
            and packaging standards.
          </div>
          <div style={{ marginTop: 12, color: '#111827', fontWeight: 600,padding: 16,borderTop: '1px solid #e5e7eb' }}>Further Negotiation Possible</div>
        </section>
      </div>
    </div>
  );
};

export default RfqDetailsView;

