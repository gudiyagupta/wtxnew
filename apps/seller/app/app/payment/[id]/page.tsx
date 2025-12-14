'use client';

import { useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
import moment from 'moment';
import { useRouter } from 'next/navigation';
import { GET_PAYMENT_DETAILS_BY_ID } from 'apps/seller/graphql/queries/payment';
import Cookies from 'js-cookie';
import styles from './transaction-detail.module.css';

type Props = {
  params: { id: string };
  searchParams: { [key: string]: string | string[] | undefined };
};

export default function Id({ params }: Props) {
  const router = useRouter();
  const getUserId = () => {
    const UserId = Cookies.get('userId') || '';
    return UserId;
  };
  const sellerID = getUserId();

  const TransactionId: any = params.id;
  const { loading: transactionLoader, data: paymentData } = useQuery(
    GET_PAYMENT_DETAILS_BY_ID,
    {
      variables: {
        sellerId: sellerID,
        paymentId: TransactionId,
      },
    }
  );

  const transactionDetail =
    paymentData?.getPaymentDetailsById?.data?.[0]?.payment;

  const getTransactionStatus = (value: any) => {
    switch (value) {
      case 'INITIATED':
        return { name: 'Initiated', variant: 'pending' };
      case 'PENDING':
        return { name: 'Pending', variant: 'pending' };
      case 'FAILED':
        return { name: 'Failed', variant: 'error' };
      case 'REJECTED':
        return { name: 'Rejected', variant: 'error' };
      case 'CANCELLED':
        return { name: 'Cancelled', variant: 'error' };
      case 'IN_ESCROW':
        return { name: 'In Escrow', variant: 'escrow' };
      case 'PROCESSING':
        return { name: 'Processing', variant: 'pending' };
      case 'PAID':
        return { name: 'Paid', variant: 'success' };
      case 'REFUNDED':
        return { name: 'Refunded', variant: 'neutral' };
      default:
        return { name: value ?? 'N/A', variant: 'neutral' };
    }
  };

  const status = getTransactionStatus(transactionDetail?.transactionStatus);
  const formattedDate = transactionDetail?.createdAt
    ? moment(transactionDetail?.createdAt).format('MMM DD, YYYY h:mm A')
    : 'N/A';
  const formattedAmount =
    transactionDetail?.amount !== undefined && transactionDetail?.amount !== null
      ? `$ ${transactionDetail?.amount}`
      : 'N/A';

  return (
    <Spinner show={transactionLoader}>
      <div className={styles.page}>
        <header className={styles.header}>
          <button
            type="button"
            className={styles.backButton}
            onClick={() => router.back()}
            aria-label="Go back"
          >
            <svg
              aria-hidden="true"
              className={styles.backIcon}
              viewBox="0 0 24 24"
              focusable="false"
            >
              <path
                d="M19 12H5m0 0 6-6m-6 6 6 6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <div className={styles.titleGroup}>
            <div className={styles.title}>Transaction Detail</div>
            <div className={styles.subtitle}>
              PO ID: {transactionDetail?.orderNumber ?? 'N/A'}
            </div>
          </div>
        </header>

        <section className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.cardTitle}>
              Transaction ID : {transactionDetail?.referenceId || 'N/A'}
            </span>
          </div>

          <div className={styles.cardBody}>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Transaction Date</span>
              <span className={styles.detailValue}>{formattedDate}</span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Transaction Amount</span>
              <span className={`${styles.detailValue} ${styles.amount}`}>
                {formattedAmount}
              </span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Status</span>
              <span className={styles.detailValue}>
                {transactionDetail?.transactionStatus ? (
                  <span
                    className={`${styles.statusBadge} ${
                      styles[status?.variant] || ''
                    }`}
                  >
                    {status?.name}
                  </span>
                ) : (
                  'N/A'
                )}
              </span>
            </div>
          </div>
        </section>
      </div>
    </Spinner>
  );
}
