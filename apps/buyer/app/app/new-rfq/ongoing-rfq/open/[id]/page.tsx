'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useMemo } from 'react';
import { useQuery } from '@apollo/client';
import moment from 'moment';
import { ArrowLeft, Globe, Bell, Printer, MessageCircle, Building2, CreditCard, CheckCircle2 } from 'lucide-react';
import { QuoteCard, QuoteCardData } from 'apps/buyer/components/new-rfq/quote-card';
import { CenteredLoader } from 'apps/buyer/components';
import { GET_RFQ_QUOTE_DETAIL } from 'apps/buyer/graphql/queries/new-rfq/new-rfq';
import styles from './page.module.css';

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

/**
 * Maps API response to QuoteCardData format
 */
const mapToQuoteCardData = (rfqData: any, quoteData: any): QuoteCardData => {
  const quote = quoteData || {};
  const rfq = rfqData || {};
  
  // Format address from pickUpAddress
  let address = 'N/A';
  if (quote?.pickUpAddress) {
    const addr = quote.pickUpAddress;
    const parts = [
      addr.addressLine1,
      addr.addressLine2,
      addr.city,
      addr.state,
      addr.country,
      addr.zipCode
    ].filter(Boolean);
    address = parts.join(', ') || 'N/A';
  }
  
  // Calculate AI match score
  const aiMatch = quote?.totalScore ? Math.round(quote.totalScore) : 0;
  
  return {
    id: quote?.id || rfq?.id || '',
    productName: quote?.productName || rfq?.productName || 'N/A',
    productImage: quote?.productImage || rfq?.productImage || '',
    sellerName: quote?.sellerName || rfq?.sellerName || 'N/A',
    sellerImage: quote?.sellerImage?.image || '',
    isVerified: false, // Not available in current query
    rating: 0, // Not available in current query
    address: address,
    aiMatch: aiMatch,
    estimatedDays: quote?.estimateTime ? Number(quote.estimateTime) : 0,
    productQuotePrice: quote?.productQuotePrice ? Number(quote.productQuotePrice) : 0,
    overallInvoiceAmount: quote?.overallPrice ? Number(quote.overallPrice) : 0,
    currency: '$',
    hsCode: quote?.HSNCode || rfq?.HSNCode || 'N/A',
    category: quote?.category?.name || rfq?.category?.name || 'N/A',
    subCategory: quote?.subCategory?.name || rfq?.subCategory?.name || 'N/A',
    isHighlighted: quote?.newQuote || quote?.quoteUpdated || false,
  };
};

export default function QuoteDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selectedPaymentMode, setSelectedPaymentMode] = useState<'bank' | 'payx'>('bank');
  
  const quoteId = params.id;
  const rfqId = searchParams?.get('rfqId') || '';
  const rfqType = 'Open'; // Based on the page context

  // Fetch RFQ and Quote details
  const { data, loading, error } = useQuery(GET_RFQ_QUOTE_DETAIL, {
    variables: {
      input: {
        quoteId: quoteId || null,
        rfqId: rfqId || null,
        rfqType: rfqType || null,
      },
    },
    skip: !quoteId && !rfqId,
    fetchPolicy: 'network-only',
  });

  const rfqData = data?.getRFQDetails?.data;
  const quoteData = rfqData?.quote;

  // Map to QuoteCardData
  const quoteCardData = useMemo(() => {
    if (!rfqData || !quoteData) return null;
    return mapToQuoteCardData(rfqData, quoteData);
  }, [rfqData, quoteData]);

  // Format date
  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return moment(dateString).local().format('D-MMM-YY, HH:mm');
  };

  // Format pickup address
  const formatPickupAddress = (pickUpAddress: any) => {
    if (!pickUpAddress) return null;
    const parts = [
      pickUpAddress.addressLine1,
      pickUpAddress.addressLine2,
      pickUpAddress.city,
      pickUpAddress.state,
      pickUpAddress.country,
      pickUpAddress.zipCode
    ].filter(Boolean);
    return parts.length > 0 ? parts : null;
  };

  // Calculate current step index (you can update this based on actual status)
  const currentStatus = 'Accepted'; // This should come from API if available
  const currentStepIndex = allSteps.findIndex(step => step === currentStatus);
  const isStepCompleted = (index: number) => index <= currentStepIndex;
  const isStepActive = (index: number) => index === currentStepIndex;

  // Calculate payment breakdown
  const paymentBreakdown = useMemo(() => {
    if (!quoteData) return null;
    
    const itemSubtotal = quoteData.productQuotePrice ? Number(quoteData.productQuotePrice) : 0;
    const platformCharge = quoteData.overallPrice ? (Number(quoteData.overallPrice) - itemSubtotal) : 0;
    const trackerCost = quoteData.trackerData?.trackerCost ? Number(quoteData.trackerData.trackerCost) : 0;
    const subTotal = itemSubtotal + platformCharge + trackerCost;
    const total = quoteData.overallPrice ? Number(quoteData.overallPrice) : subTotal;

    return {
      itemSubtotal,
      platformCharge,
      tracker: trackerCost > 0 ? trackerCost : null,
      subTotal,
      total,
      currency: 'USD',
    };
  }, [quoteData]);

  if (loading) {
    return (
      <div className={styles.container}>
        <CenteredLoader message="Loading quote details..." />
      </div>
    );
  }

  if (error || !rfqData) {
    return (
      <div className={styles.container}>
        <div className={styles.inner}>
          <div className={styles.errorMessage}>
            <p>Error loading quote details. Please try again.</p>
            <button onClick={() => router.back()} className={styles.backButton}>
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  const pickupAddressLines = formatPickupAddress(quoteData?.pickUpAddress);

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
            <h1 className={styles.pageTitle}>
              {rfqData?.productName || 'RFQ Details'}
            </h1>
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
            {quoteData?.totalScore && (
              <button className={styles.statusButton}>
                <span className={styles.aiIcon}>AI</span>
                {Math.round(quoteData.totalScore)}% AI Match
              </button>
            )}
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
          {paymentBreakdown && (
            <div className={styles.paymentContent}>
              {/* Left Panel: Price Breakdown */}
              <div className={styles.priceBreakdown}>
                <h3 className={styles.panelTitle}>Price Breakdown</h3>
                <div className={styles.priceList}>
                  <div className={styles.priceItem}>
                    <span className={styles.priceLabel}>Item subtotal:</span>
                    <span className={styles.priceValue}>
                      {paymentBreakdown.currency} {paymentBreakdown.itemSubtotal.toFixed(2)}
                    </span>
                  </div>
                  <div className={styles.priceItem}>
                    <span className={styles.priceLabel}>Platform change:</span>
                    <span className={styles.priceValue}>
                      {paymentBreakdown.currency} {paymentBreakdown.platformCharge.toFixed(2)}
                    </span>
                  </div>
                  <div className={styles.priceItem}>
                    <span className={styles.priceLabel}>Tracker:</span>
                    <span className={styles.priceValue}>
                      {paymentBreakdown.tracker ? `${paymentBreakdown.currency} ${paymentBreakdown.tracker.toFixed(2)}` : '--'}
                    </span>
                  </div>
                  <div className={styles.priceItem}>
                    <span className={styles.priceLabel}>SubTotal:</span>
                    <span className={styles.priceValue}>
                      {paymentBreakdown.currency} {paymentBreakdown.subTotal.toFixed(2)}
                    </span>
                  </div>
                </div>
                <div className={styles.totalAmount}>
                  <span className={styles.totalLabel}>Total</span>
                  <span className={styles.totalValue}>
                    {paymentBreakdown.currency} {paymentBreakdown.total.toFixed(2)}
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
                      <span className={styles.bankValue}>345676875676</span>
                    </div>
                    <div className={styles.bankDetailItem}>
                      <span className={styles.bankLabel}>Account Holder Name:</span>
                      <span className={styles.bankValue}>World TradeX (US)</span>
                    </div>
                    <div className={styles.bankDetailItem}>
                      <span className={styles.bankLabel}>Bank Name:</span>
                      <span className={styles.bankValue}>Bank of America</span>
                    </div>
                    <div className={styles.bankDetailItem}>
                      <span className={styles.bankLabel}>IFSC Code:</span>
                      <span className={styles.bankValue}>BOI0012191</span>
                    </div>
                    <div className={styles.bankDetailItem}>
                      <span className={styles.bankLabel}>Bank Type:</span>
                      <span className={styles.bankValue}>Current</span>
                    </div>
                    <div className={styles.bankDetailItem}>
                      <span className={styles.bankLabel}>Account type:</span>
                      <span className={styles.bankValue}>Credit</span>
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
          )}

          {/* Payment Button */}
          {paymentBreakdown && (
            <div className={styles.paymentButtonContainer}>
              <button className={styles.payButton}>
                Pay {paymentBreakdown.currency} {paymentBreakdown.total.toFixed(2)}
              </button>
            </div>
          )}
        </div>

        {/* Quote Card */}
        {quoteCardData && (
          <div className={styles.quoteCardWrapper}>
            <QuoteCard quote={quoteCardData} />
          </div>
        )}

        {/* RFQ and Quote Summary Card */}
        <div className={styles.summaryCard}>
          <div className={styles.summaryGrid}>
            <div className={styles.summaryColumn}>
              <div className={styles.summaryItem}>
                <span className={styles.summaryLabel}>RFQ ID</span>
                <span className={styles.summaryValue}>{rfqData?.id?.slice(-6) || 'N/A'}</span>
              </div>
              <div className={styles.summaryItem}>
                <span className={styles.summaryLabel}>Quote ID</span>
                <span className={styles.summaryValue}>{quoteData?.id?.slice(-6) || 'N/A'}</span>
              </div>
              <div className={styles.summaryItem}>
                <span className={styles.summaryLabel}>Product Name</span>
                <span className={styles.summaryValue}>{rfqData?.productName || 'N/A'}</span>
              </div>
            </div>
            <div className={styles.summaryColumn}>
              <div className={styles.summaryItem}>
                <span className={styles.summaryLabel}>RFQ Raised Date</span>
                <span className={styles.summaryValue}>{formatDate(rfqData?.createdAt)}</span>
              </div>
              <div className={styles.summaryItem}>
                <span className={styles.summaryLabel}>Qty for Quote</span>
                <span className={styles.summaryValue}>
                  {rfqData?.quantity || 'N/A'} {rfqData?.unit || ''}
                </span>
              </div>
              <div className={styles.summaryItem}>
                <span className={styles.summaryLabel}>Integrity Tracker required?</span>
                <span className={styles.summaryValue}>
                  {rfqData?.integrityTracker === 'Yes' ? 'Yes' : 'No'}
                </span>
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
                  <span className={styles.detailValue}>
                    {quoteData?.productQuotePrice ? Number(quoteData.productQuotePrice).toFixed(2) : 'N/A'}
                  </span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>Overall Estimated Invoice amount ($)</span>
                  <span className={styles.detailValue}>
                    {quoteData?.overallPrice ? Number(quoteData.overallPrice).toFixed(2) : 'N/A'}
                  </span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>Estimated Preparation Time (Days)</span>
                  <span className={styles.detailValue}>
                    {quoteData?.estimateTime || rfqData?.estimateTime || 'N/A'}
                  </span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>Related Products</span>
                  <span className={`${styles.detailValue} ${styles.linkValue}`}>
                    {quoteData?.productName || rfqData?.productName || 'N/A'}
                  </span>
                </div>
              </div>
            </div>
            <div className={styles.detailsSubSection}>
              <div className={styles.subSectionTitle}>Pickup Address</div>
              <div className={styles.subSectionContent}>
                {pickupAddressLines ? (
                  <div className={styles.addressBlock}>
                    {pickupAddressLines.map((line, index) => (
                      <p key={index} className={styles.addressLine}>{line}</p>
                    ))}
                  </div>
                ) : (
                  <div className={styles.addressBlock}>
                    <p className={styles.addressLine}>N/A</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Section: Package Dimension/Weight and Tracker Requirement */}
          <div className={styles.detailsBottomSection}>
            <div className={styles.detailsSubSection}>
              <div className={styles.subSectionTitle}>Package dimension/weight</div>
              <div className={styles.subSectionContent}>
                {quoteData?.packageDimensions ? (
                  <>
                    <div className={styles.detailItem}>
                      <span className={styles.detailLabel}>Length</span>
                      <span className={styles.detailValue}>
                        {quoteData.packageDimensions.length} {quoteData.packageDimensions.dimensionUnit || quoteData.packageDimensions.measurementUnit || 'IN'}
                      </span>
                    </div>
                    <div className={styles.detailItem}>
                      <span className={styles.detailLabel}>Width</span>
                      <span className={styles.detailValue}>
                        {quoteData.packageDimensions.width} {quoteData.packageDimensions.dimensionUnit || quoteData.packageDimensions.measurementUnit || 'IN'}
                      </span>
                    </div>
                    <div className={styles.detailItem}>
                      <span className={styles.detailLabel}>Height</span>
                      <span className={styles.detailValue}>
                        {quoteData.packageDimensions.height} {quoteData.packageDimensions.dimensionUnit || quoteData.packageDimensions.measurementUnit || 'IN'}
                      </span>
                    </div>
                    <div className={styles.detailItem}>
                      <span className={styles.detailLabel}>Weight (Per Box)</span>
                      <span className={styles.detailValue}>
                        {quoteData.packageDimensions.weight} {quoteData.packageDimensions.unit || 'KG'}
                      </span>
                    </div>
                    <div className={styles.detailItem}>
                      <span className={styles.detailLabel}>No. of Boxes</span>
                      <span className={styles.detailValue}>
                        {quoteData.packageDimensions.boxCount || 'N/A'}
                      </span>
                    </div>
                  </>
                ) : (
                  <div className={styles.detailItem}>
                    <span className={styles.detailValue}>N/A</span>
                  </div>
                )}
              </div>
            </div>
            <div className={styles.detailsSubSection}>
              <div className={styles.subSectionTitle}>Tracker Requirement</div>
              <div className={styles.subSectionContent}>
                {quoteData?.trackerData ? (
                  <>
                    <div className={styles.detailItem}>
                      <span className={styles.detailLabel}>No of Pallets</span>
                      <span className={styles.detailValue}>
                        {quoteData.trackerData.pallets || 'N/A'}
                      </span>
                    </div>
                    <div className={styles.detailItem}>
                      <span className={styles.detailLabel}>Boxes/Pallet</span>
                      <span className={styles.detailValue}>
                        {quoteData.trackerData.boxesPerPallet || 'N/A'}
                      </span>
                    </div>
                    <div className={styles.detailItem}>
                      <span className={styles.detailLabel}>Tracker/Pallet</span>
                      <span className={styles.detailValue}>
                        {quoteData.trackerData.trackerPerPallet || 'N/A'}
                      </span>
                    </div>
                    <div className={styles.detailItem}>
                      <span className={styles.detailLabel}>Trackers Required</span>
                      <span className={styles.detailValue}>
                        {quoteData.trackerData.trackerRequired || 'N/A'}
                      </span>
                    </div>
                    <div className={styles.detailItem}>
                      <span className={styles.detailLabel}>Total Cost $</span>
                      <span className={styles.detailValue}>
                        {quoteData.trackerData.trackerCost ? `$${Number(quoteData.trackerData.trackerCost).toFixed(2)}` : 'N/A'}
                      </span>
                    </div>
                  </>
                ) : (
                  <div className={styles.detailItem}>
                    <span className={styles.detailValue}>N/A</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Additional Notes Section */}
        <div className={styles.notesSection}>
          <div className={styles.sectionTitle}>Additional Notes</div>
          <div className={styles.notesContent}>
            <p className={styles.notesText}>
              {quoteData?.additionalNotes || rfqData?.additionalNotes || 'No additional notes available.'}
            </p>
            {quoteData?.furtherNegotiationPossible && (
              <p className={styles.negotiationText}>Further Negotiation Possible</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
