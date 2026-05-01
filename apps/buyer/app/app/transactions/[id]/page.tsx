'use client';

import React from 'react';
import { useQuery } from '@apollo/client';
import moment from 'moment';
import { useRouter } from 'next/navigation';
import { Spinner } from '@wtx/shared/ui';
import { GET_TRANSACTIONS_DETAIL } from 'apps/buyer/graphql/queries';
import { GET_BANK_ACCOUNT_DETAIL } from 'apps/buyer/graphql/mutation/payx';
import { GET_ADMIN_BANK_DETAIL } from 'apps/buyer/graphql/queries/direct-bank';
import Cookies from 'js-cookie';
import {
  StatusTimeline,
  OrderOverviewCard,
  ActionsPanel,
  TransactionInfoPanel,
  DocumentsSection,
} from 'apps/buyer/components/transaction-detail';
import { handleDownload } from 'apps/buyer/utils/functions';
import styles from './transaction-detail.module.css';

type Props = {
  params: { id: string };
  searchParams: { [key: string]: string | string[] | undefined };
};

export default function Id({ params }: Props) {
  const router = useRouter();

  const getUserCountry = () => {
    const profile = window.localStorage.getItem('profile') || '';
    const ProfileData = JSON.parse(profile);
    return ProfileData;
  };

  const getUserId = () => {
    return Cookies.get('userId') || '';
  };

  const BuyerProfile = getUserCountry();
  const UserId = getUserId();
  const TransactionId: any = params.id;

  const { data, loading: transactionLoader } = useQuery(
    GET_TRANSACTIONS_DETAIL,
    {
      variables: {
        transactionId: TransactionId,
      },
    }
  );

  const { data: BankDetailData } = useQuery(GET_BANK_ACCOUNT_DETAIL, {});

  const { data: BankData } = useQuery(GET_ADMIN_BANK_DETAIL, {
    variables: {
      country: BuyerProfile?.country,
    },
  });

  const transactionDetail = data?.getTransactionById?.items;
  const bankData = BankData?.adminBankDetails?.bankList;
  const AccountData = BankDetailData?.getBankAccount?.data;

  const getTransactionStatus = (value: any) => {
    switch (value) {
      case 'INITIATED':
        return { name: 'Initiated', className: 'status_open' };
      case 'PENDING':
        return { name: 'pending', className: 'status_open' };
      case 'FAILED':
        return { name: 'Failed', className: 'status_open' };
      case 'REJECTED':
        return { name: 'Rejected', className: 'status_open' };
      case 'CANCELLED':
        return { name: 'Cancelled', className: 'status_open' };
      case 'IN_ESCROW':
        return { name: 'In Escrow', className: 'status_pickup' };
      case 'PROCESSING':
        return { name: 'Processing', className: 'status_transnit' };
      case 'PAID':
        return { name: 'Paid', className: 'badge bg-success' };
      case 'REFUNDED':
        return { name: 'Refunded', className: 'status_pickup' };
      default:
        return { name: value || 'Unknown', className: 'status_open' };
    }
  };

  const transactionStatus = transactionDetail?.transactionStatus;
  const statusInfo = getTransactionStatus(transactionStatus);

  // Build timeline steps based on transaction status
  const timelineSteps = [
    {
      label: 'Payment Initiated',
      date: transactionDetail?.createdAt
        ? moment(transactionDetail.createdAt).format('MMM D, h:mm A')
        : undefined,
      completed: ['IN_ESCROW', 'PAID', 'PROCESSING', 'REFUNDED'].includes(transactionStatus),
      active: transactionStatus === 'INITIATED' || transactionStatus === 'PENDING',
    },
    {
      label: 'In Escrow',
      date: transactionDetail?.updatedAt
        ? moment(transactionDetail.updatedAt).format('MMM D, h:mm A')
        : undefined,
      completed: ['PAID', 'PROCESSING', 'REFUNDED'].includes(transactionStatus),
      active: transactionStatus === 'IN_ESCROW' || transactionStatus === 'PROCESSING',
    },
    {
      label: 'Paid',
      date: 'Pending release',
      completed: transactionStatus === 'PAID',
      active: ['IN_ESCROW', 'PROCESSING'].includes(transactionStatus) && transactionStatus !== 'PAID',
    },
  ];

  // Documents (these would come from the API in a real implementation)
  const documents = transactionDetail?.image
    ? [
        {
          type: 'receipt' as const,
          name: 'Payment Receipt',
          date: transactionDetail?.createdAt
            ? moment(transactionDetail.createdAt).format('MMM D, h:mm A')
            : 'Sep 26, 12:35 PM',
          onClick: () => handleDownload(transactionDetail.image),
        },
      ]
    : [];

  return (
    <Spinner show={transactionLoader}>
      <div className={styles.pageWrapper}>
        <header className={styles.header}>
          <button
            type="button"
            className={styles.backButton}
            onClick={() => router.back()}
          >
            <span className={styles.backIcon} aria-hidden="true">
              ←
            </span>
            <span className={styles.headerText}>
              Transaction Detail
              <span className={styles.poId}>
                PO ID: {transactionDetail?.orderId || 'N/A'}
              </span>
            </span>
          </button>
        </header>

        {/* Status Timeline */}
        <StatusTimeline steps={timelineSteps} />

        {/* Main Content Grid */}
        <div className={styles.mainContent}>
          {/* Left Column - Order Overview */}
          <div className={styles.leftColumn}>
            <OrderOverviewCard
              title="Seafood Bulk Order – USA"
              category="Bulk Seafood - International Trade"
              rating={4.7}
              buyerId={transactionDetail?.senderId === UserId ? 'Buyer124555' : undefined}
              vendorName="World TradeX"
              isVendorVerified={true}
              transactionId={transactionDetail?.referenceId || 'N/A'}
              poId={transactionDetail?.orderId || 'N/A'}
              transactionDate={
                transactionDetail?.createdAt
                  ? moment(transactionDetail.createdAt).format('MMM D, YYYY h:mm A')
                  : undefined
              }
              paymentConfirmedDate={
                transactionDetail?.updatedAt
                  ? moment(transactionDetail.updatedAt).format('MMM D, YYYY h:mm A')
                  : undefined
              }
              escrowReleaseDate="30 Sep 2025"
              productQuotePrice={15.61}
              totalEstimatedValue={15.92}
              paymentStatus={`Full payment (USD ${(transactionDetail?.amount || 0).toFixed(2)}), via PayX, paid on ${moment(transactionDetail?.createdAt).format('YYYY-MM-DD HH:mm')}`}
              itemSubtotal={15.61}
              platformFee={transactionDetail?.fees || 0.31}
              trackerFee={transactionDetail?.trackerFee}
              subTotal={15.92}
              total={transactionDetail?.amount || 15.92}
              matchPercentage={80}
            />
          </div>

          {/* Right Column - Actions & Info */}
          <div className={styles.rightColumn}>
            <ActionsPanel
              onRaiseDispute={() => console.log('Raise dispute clicked')}
              onMessageVendor={() => console.log('Message vendor clicked')}
              onViewProfile={() => console.log('View profile clicked')}
            />
            <TransactionInfoPanel
              transactionId={transactionDetail?.referenceId || 'N/A'}
              poId={transactionDetail?.orderId || 'N/A'}
              date={
                transactionDetail?.createdAt
                  ? moment(transactionDetail.createdAt).format('MMM D, YYYY')
                  : undefined
              }
              totalPaid={transactionDetail?.amount || 0}
            />
          </div>
        </div>

        {/* Documents Section */}
        <DocumentsSection documents={documents} />

        {/* Bank Transfer Details (Legacy Section - Can be removed later) */}
        <section className={styles.summaryCard}>
          <div className={styles.summaryHeader}>
            <h2 className={styles.summaryTitle}>
              Transaction ID : {transactionDetail?.referenceId}
            </h2>
          </div>

          <div className={styles.summaryBody}>
            <div className={`${styles.summaryCell} ${styles.summaryCellDivider}`}>
              <h3 className={styles.summaryHeading}>From</h3>
              <div className={styles.summaryList}>
                {transactionDetail?.senderId === UserId && AccountData?.paymentDetails ? (
                  <div dangerouslySetInnerHTML={{ __html: AccountData.paymentDetails }} />
                ) : (
                  transactionDetail?.payOutData?.accountDetails ? (
                    <div dangerouslySetInnerHTML={{ __html: transactionDetail.payOutData.accountDetails }} />
                  ) : (
                    <div className={styles.summaryRow}>
                      <span className={styles.summaryLabel}>Details</span>
                      <span className={styles.summaryValue}>Not available</span>
                    </div>
                  )
                )}
              </div>
            </div>
            <div className={styles.summaryCell}>
              <h3 className={styles.summaryHeading}>To</h3>
              <div className={styles.summaryList}>
                {transactionDetail?.senderId === UserId ? (
                  bankData?.length > 0 ? (
                    <div dangerouslySetInnerHTML={{ __html: bankData[0].accountDetails }} />
                  ) : (
                    <div className={styles.summaryRow}>
                      <span className={styles.summaryLabel}>Details</span>
                      <span className={styles.summaryValue}>Not available</span>
                    </div>
                  )
                ) : (
                  [
                    { label: 'Account Number', value: transactionDetail?.payOutData?.accountNumber },
                    { label: 'Account Holder Name', value: transactionDetail?.payOutData?.fullName },
                    { label: 'Bank Name', value: transactionDetail?.payOutData?.bankName },
                    { label: 'IFSC Code', value: transactionDetail?.payOutData?.ifscCode },
                    { label: 'Bank Type', value: transactionDetail?.payOutData?.bankType },
                    { label: 'Account type', value: transactionDetail?.payOutData?.accountType },
                  ].map((item, index) => (
                    <div className={styles.summaryRow} key={index}>
                      <span className={styles.summaryLabel}>{item.label}</span>
                      <span className={styles.summaryValue}>
                        {item.value ?? '—'}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </Spinner>
  );
}