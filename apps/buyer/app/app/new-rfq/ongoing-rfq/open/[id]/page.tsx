'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowLeft, Globe, Bell, Printer, MessageCircle, Building2, CreditCard, CheckCircle2 } from 'lucide-react';
import { QuoteCard, QuoteCardData } from 'apps/buyer/components/new-rfq/quote-card';
import styles from './page.module.css';

// Dummy data for the quote
const dummyQuoteData: QuoteCardData = {
  id: '1',
  productName: 'Basmati Rice Cake',
  productImage: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&h=200&fit=crop',
  sellerName: 'Packers Processors Distributors',
  isVerified: true,
  rating: 4.7,
  address: '456 Market Street, Apartment 12B',
  aiMatch: 80,
  estimatedDays: 5,
  productQuotePrice: 250,
  overallInvoiceAmount: 300,
  currency: '$',
  hsCode: 'N/A',
  category: 'Baked Goods',
  subCategory: 'Wheat-Based Snacks',
};

// Dummy payment data
const paymentData = {
  itemSubtotal: 290.00,
  platformCharge: 10.00,
  tracker: null,
  subTotal: 300.37,
  total: 300.00,
  currency: 'USD',
  bankDetails: {
    accountNumber: '345676875676',
    accountHolderName: 'World TradeX (US)',
    bankName: 'Bank of America',
    ifscCode: 'BOI0012191',
    bankType: 'Current',
    accountType: 'Credit',
  },
};

// All steps in order
const allSteps = [
  'Accepted',
  'Payment Initiated',
  'Payment Verified',
  'On Hold',
  'Processing',
  'Ready for Pickup',
  'In Transport',
  'Delivered',
];

// Stage groupings
const stageGroups = {
  communication: ['Accepted', 'Payment Initiated', 'Payment Verified', 'On Hold'],
  delivery: ['Processing', 'Ready for Pickup', 'In Transport', 'Delivered'],
};

// Current status - can be changed dynamically
const currentStatus = 'Accepted'; // Change this to test different statuses

export default function QuoteDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [selectedPaymentMode, setSelectedPaymentMode] = useState<'bank' | 'payx'>('bank');
  
  // Calculate current step index
  const currentStepIndex = allSteps.findIndex(step => step === currentStatus);
  const isStepCompleted = (index: number) => index <= currentStepIndex;
  const isStepActive = (index: number) => index === currentStepIndex;

  return (
    <div className={styles.container}>
      <div className={styles.inner}>
        {/* Header Section */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <button
              onClick={() => router.back()}
              className={styles.backButton}
              aria-label="Go back"
            >
              <ArrowLeft size={20} />
            </button>
            <h1 className={styles.pageTitle}>Fresh Apple and Grapes Procurement</h1>
          </div>
          <div className={styles.headerRight}>
            <div className={styles.languageSelector}>
              <span className={styles.languageText}>ENG</span>
              <Globe size={16} />
            </div>
            <button className={styles.notificationButton} aria-label="Notifications">
              <Bell size={20} />
            </button>
          </div>
        </div>

        {/* Status and Action Bar */}
        <div className={styles.statusBar}>
          <div className={styles.statusButtons}>
            <button className={`${styles.statusButton} ${styles.statusButtonActive}`}>
              Active
            </button>
            <button className={styles.statusButton}>Open RFQ</button>
            <button className={styles.statusButton}>For Seller</button>
            <button className={styles.statusButton}>
              <span className={styles.aiIcon}>AI</span>
              80% AI Match
            </button>
            <button className={`${styles.statusButton} ${styles.messageButton}`}>
              <MessageCircle size={16} />
              <span className={styles.messageBadge}>02</span>
              02 Message
            </button>
            <button className={styles.statusButton}>Change Request</button>
            <button className={styles.statusButton} aria-label="Print">
              <Printer size={16} />
            </button>
          </div>
          <div className={styles.actionButtons}>
            <button className={`${styles.actionButton} ${styles.acceptButton}`}>
              Accept
            </button>
            <button className={`${styles.actionButton} ${styles.rejectButton}`}>
              Reject
            </button>
          </div>
        </div>

        {/* Payment Completion Section */}
        <div className={styles.paymentSection}>
          <div className={styles.paymentHeader}>
            <h2 className={styles.paymentTitle}>Complete your payment</h2>
            <div className={styles.currentOwner}>
              <span className={styles.ownerLabel}>Current Owner - You</span>
            </div>
          </div>

          {/* Progress Tracker - Horizontal Stepper */}
          <div className={styles.progressTracker}>
            <div className={styles.stageLabels}>
              <div className={styles.stageLabel}>Communication Stage</div>
              <div className={styles.stageLabel}>Delivery Stage</div>
            </div>
            <div className={styles.stepperContainer}>
              <div className={styles.stepperLine}>
                <div 
                  className={styles.stepperLineFill}
                  style={{ 
                    width: currentStepIndex >= 0 
                      ? `${((currentStepIndex + 0.5) / (allSteps.length - 1)) * 100}%` 
                      : '0%'
                  }}
                ></div>
              </div>
              <div className={styles.stepperSteps}>
                {allSteps.map((step, index) => {
                  const completed = isStepCompleted(index);
                  const active = isStepActive(index);
                  
                  return (
                    <div key={step} className={styles.stepperStep}>
                      <div 
                        className={`${styles.stepMarker} ${
                          completed || active ? styles.stepMarkerActive : styles.stepMarkerInactive
                        }`}
                      ></div>
                      <span 
                        className={`${styles.stepLabel} ${
                          completed || active ? styles.stepLabelActive : styles.stepLabelInactive
                        }`}
                      >
                        {step}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <p className={styles.paymentInstruction}>
            Let's process your payment to move to the next step.
          </p>

          {/* Payment Content - Two Columns */}
          <div className={styles.paymentContent}>
            {/* Left Panel: Price Breakdown */}
            <div className={styles.priceBreakdown}>
              <h3 className={styles.panelTitle}>Price Breakdown</h3>
              <div className={styles.priceList}>
                <div className={styles.priceItem}>
                  <span className={styles.priceLabel}>Item subtotal:</span>
                  <span className={styles.priceValue}>
                    {paymentData.currency} {paymentData.itemSubtotal.toFixed(2)}
                  </span>
                </div>
                <div className={styles.priceItem}>
                  <span className={styles.priceLabel}>Platform change:</span>
                  <span className={styles.priceValue}>
                    {paymentData.currency} {paymentData.platformCharge.toFixed(2)}
                  </span>
                </div>
                <div className={styles.priceItem}>
                  <span className={styles.priceLabel}>Tracker:</span>
                  <span className={styles.priceValue}>--</span>
                </div>
                <div className={styles.priceItem}>
                  <span className={styles.priceLabel}>SubTotal:</span>
                  <span className={styles.priceValue}>
                    {paymentData.currency} {paymentData.subTotal.toFixed(2)}
                  </span>
                </div>
              </div>
              <div className={styles.totalAmount}>
                <span className={styles.totalLabel}>Total</span>
                <span className={styles.totalValue}>
                  {paymentData.currency} {paymentData.total.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Right Panel: Payment Mode Selection */}
            <div className={styles.paymentMode}>
              <h3 className={styles.panelTitle}>Select Payment Mode</h3>
              
              <div className={styles.paymentOptions}>
                <label className={styles.paymentOption}>
                  <input
                    type="radio"
                    name="paymentMode"
                    value="bank"
                    checked={selectedPaymentMode === 'bank'}
                    onChange={() => setSelectedPaymentMode('bank')}
                    className={styles.radioInput}
                  />
                  <Building2 size={20} className={styles.optionIcon} />
                  <span>Direct Bank Transfer</span>
                </label>

                <label className={styles.paymentOption}>
                  <input
                    type="radio"
                    name="paymentMode"
                    value="payx"
                    checked={selectedPaymentMode === 'payx'}
                    onChange={() => setSelectedPaymentMode('payx')}
                    className={styles.radioInput}
                  />
                  <CreditCard size={20} className={styles.optionIcon} />
                  <span>PayX</span>
                </label>
              </div>

              {selectedPaymentMode === 'bank' && (
                <div className={styles.bankDetails}>
                  <div className={styles.bankDetailItem}>
                    <span className={styles.bankLabel}>Account Number:</span>
                    <span className={styles.bankValue}>{paymentData.bankDetails.accountNumber}</span>
                  </div>
                  <div className={styles.bankDetailItem}>
                    <span className={styles.bankLabel}>Account Holder Name:</span>
                    <span className={styles.bankValue}>{paymentData.bankDetails.accountHolderName}</span>
                  </div>
                  <div className={styles.bankDetailItem}>
                    <span className={styles.bankLabel}>Bank Name:</span>
                    <span className={styles.bankValue}>{paymentData.bankDetails.bankName}</span>
                  </div>
                  <div className={styles.bankDetailItem}>
                    <span className={styles.bankLabel}>IFSC Code:</span>
                    <span className={styles.bankValue}>{paymentData.bankDetails.ifscCode}</span>
                  </div>
                  <div className={styles.bankDetailItem}>
                    <span className={styles.bankLabel}>Bank Type:</span>
                    <span className={styles.bankValue}>{paymentData.bankDetails.bankType}</span>
                  </div>
                  <div className={styles.bankDetailItem}>
                    <span className={styles.bankLabel}>Account type:</span>
                    <span className={styles.bankValue}>{paymentData.bankDetails.accountType}</span>
                  </div>
                </div>
              )}

              <div className={styles.paymentNote}>
                <p>
                  Please ensure you mention your RFQ or Invoice Number in the payment reference. Once payment is completed, kindly Upload the transaction id or payment receipt for confirmation.
                </p>
              </div>
            </div>
          </div>

          {/* Payment Button */}
          <div className={styles.paymentButtonContainer}>
            <button className={styles.payButton}>
              Pay {paymentData.currency} {paymentData.total.toFixed(2)}
            </button>
          </div>
        </div>

        {/* Quote Card */}
        <div className={styles.quoteCardWrapper}>
          <QuoteCard quote={dummyQuoteData} />
        </div>
        {/* RFQ and Quote Summary Card */}
        <div className={styles.summaryCard}>
          <div className={styles.summaryGrid}>
            <div className={styles.summaryColumn}>
              <div className={styles.summaryItem}>
                <span className={styles.summaryLabel}>RFQ ID</span>
                <span className={styles.summaryValue}>26ba6a</span>
              </div>
              <div className={styles.summaryItem}>
                <span className={styles.summaryLabel}>Quote ID</span>
                <span className={styles.summaryValue}>83174a</span>
              </div>
              <div className={styles.summaryItem}>
                <span className={styles.summaryLabel}>Product Name</span>
                <span className={styles.summaryValue}>Basmati Rice</span>
              </div>
            </div>
            <div className={styles.summaryColumn}>
              <div className={styles.summaryItem}>
                <span className={styles.summaryLabel}>RFQ Raised Date</span>
                <span className={styles.summaryValue}>22-Aug-25, 10:26</span>
              </div>
              <div className={styles.summaryItem}>
                <span className={styles.summaryLabel}>Qty for Quote</span>
                <span className={styles.summaryValue}>150 meters</span>
              </div>
              <div className={styles.summaryItem}>
                <span className={styles.summaryLabel}>Integrity Tracker required?</span>
                <span className={styles.summaryValue}>No</span>
              </div>
            </div>
          </div>
        </div>

    
   

        {/* Combined Details Card */}
        <div className={styles.combinedDetailsCard}>
          {/* Top Section: Quote Details and Pickup Address */}
          <div className={styles.detailsTopSection}>
            <div className={styles.detailsSubSection}>
              <div className={styles.subSectionTitle}>Quote Details</div>
              <div className={styles.subSectionContent}>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>Product Quote Price ($)</span>
                  <span className={styles.detailValue}>503</span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>Overall Estimated Invoice amount ($)</span>
                  <span className={styles.detailValue}>16,000</span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>Estimated Preparation Time (Days)</span>
                  <span className={styles.detailValue}>20</span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>Related Products</span>
                  <span className={`${styles.detailValue} ${styles.linkValue}`}>Product Name</span>
                </div>
              </div>
            </div>
            <div className={styles.detailsSubSection}>
              <div className={styles.subSectionTitle}>Pickup Address</div>
              <div className={styles.subSectionContent}>
                <div className={styles.addressBlock}>
                  <p className={styles.addressLine}>258 Eastport Manor Road Juárez</p>
                  <p className={styles.addressLine}>United States Brookhaven</p>
                  <p className={styles.addressLine}>New York 11949</p>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Section: Package Dimension/Weight and Tracker Requirement */}
          <div className={styles.detailsBottomSection}>
            <div className={styles.detailsSubSection}>
              <div className={styles.subSectionTitle}>Package dimension/weight</div>
              <div className={styles.subSectionContent}>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>Length</span>
                  <span className={styles.detailValue}>40 IN</span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>Width</span>
                  <span className={styles.detailValue}>40 IN</span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>Height</span>
                  <span className={styles.detailValue}>40 IN</span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>Weight (Per Box)</span>
                  <span className={styles.detailValue}>40 KG</span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>No. of Boxes</span>
                  <span className={styles.detailValue}>40</span>
                </div>
              </div>
            </div>
            <div className={styles.detailsSubSection}>
              <div className={styles.subSectionTitle}>Tracker Requirement</div>
              <div className={styles.subSectionContent}>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>No of Pallets</span>
                  <span className={styles.detailValue}>1</span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>Boxes/Pallet</span>
                  <span className={styles.detailValue}>1</span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>Tracker/Pallet</span>
                  <span className={styles.detailValue}>2</span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>Trackers Required</span>
                  <span className={styles.detailValue}>1</span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>Total Cost $</span>
                  <span className={styles.detailValue}>$20.79</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Notes Section */}
        <div className={styles.notesSection}>
          <div className={styles.sectionTitle}>Additional Notes</div>
          <div className={styles.notesContent}>
            <p className={styles.notesText}>
              Our organization is currently looking to procure 2 tons of freshly harvested apples and grapes to support our upcoming bulk distribution and processing operations. We aim to partner with reliable suppliers, farmers, or distributors who can consistently deliver high-quality, farm-fresh produce that meets our grading, freshness, and packaging standards.
            </p>
            <p className={styles.negotiationText}>Further Negotiation Possible</p>
          </div>
        </div>
      </div>
    </div>
  );
}

