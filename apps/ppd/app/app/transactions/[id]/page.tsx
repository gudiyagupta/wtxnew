'use client';

import { useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
import { useRouter } from 'next/navigation';
import { GET_TRANSACTION_DETAIL } from 'apps/ppd/graphql/queries';
import { formatDate } from 'apps/ppd/utils';
import styles from './transaction-detail.module.css';

type Props = {
  params: { id: string };
  searchParams: { [key: string]: string | string[] | undefined };
};

export default function Id({ params }: Props) {
  const router = useRouter();
  const TransactionId: any = params.id;
  const { data, loading: transactionLoader } = useQuery(
    GET_TRANSACTION_DETAIL,
    {
      variables: {
        transactionId: TransactionId,
      },
    }
  );

  const transactionDetail = data?.getTransactionById?.items;

  const getDisplayValue = (value?: string | number | null) =>
    value || value === 0 ? String(value) : 'N/A';

  const formattedAmount =
    transactionDetail?.amount || transactionDetail?.amount === 0
      ? `$ ${transactionDetail.amount}`
      : 'N/A';

  const formattedDate =
    transactionDetail?.createdAt && transactionDetail.createdAt !== ''
      ? formatDate(transactionDetail.createdAt) || 'N/A'
      : 'N/A';

  const fromDetails = [
    { label: 'Acc', value: getDisplayValue(transactionDetail?.senderId) },
    {
      label: 'Payment By',
      value: getDisplayValue(transactionDetail?.paymentBy),
    },
  ];

  const toDetails = [
    {
      label: 'Account Holder Name',
      value: getDisplayValue(transactionDetail?.payOutData?.fullName),
    },
    {
      label: 'Account Number',
      value: getDisplayValue(transactionDetail?.payOutData?.accountNumber),
    },
    {
      label: 'Account Type',
      value: getDisplayValue(transactionDetail?.payOutData?.accountType),
    },
    {
      label: 'Bank Name',
      value: getDisplayValue(transactionDetail?.payOutData?.bankName),
    },
    {
      label: 'Routing Number',
      value: getDisplayValue(transactionDetail?.payOutData?.routingNumber),
    },
  ];
  const statusInfo = getTransactionStatus(transactionDetail?.transactionStatus);
  const badgeClassName = [styles.statusBadge, statusInfo?.className]
    .filter(Boolean)
    .join(' ');
  const priceRows = [
    {
      label: 'Platform fee',
      value:
        transactionDetail?.fees || transactionDetail?.fee
          ? `$ ${transactionDetail?.fees ?? transactionDetail?.fee}`
          : 'N/A',
    },
    {
      label: 'To Pay',
      value: formattedAmount,
    },
    {
      label: 'Date',
      value: formattedDate,
    },
  ];
  const receiptUrl = transactionDetail?.image;
  const downloadReceipt = () => {
    if (!receiptUrl) return;
    window.open(receiptUrl, '_blank');
  };

  function getTransactionStatus(value: any) {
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
        return;
    }
  }

  return (
    <Spinner show={transactionLoader}>
      <div className="container mt-4 mb-4">
        <div className={styles.pageWrapper}>
          <div className={styles.detailHeader}>
            <div className={styles.headerLeft}>
              <button
                type="button"
                className={styles.backButton}
                onClick={() => router.back()}
              >
                <i className="fa fa-angle-left" aria-hidden="true"></i>
              </button>
              <div className={styles.titleBlock}>
                <h1 className={styles.pageTitle}>Transaction Detail</h1>
                <p className={styles.poId}>
                  PO ID: {transactionDetail?.orderId ?? 'N/A'}
                </p>
              </div>
            </div>
          </div>

          <section className={styles.detailCard}>
            <div className={styles.cardTitle}>
              <h2>
                Transaction ID : {transactionDetail?.referenceId ?? 'N/A'}
              </h2>
            </div>
            <div className={styles.cardBody}>
              <div className={styles.detailColumn}>
                <h3 className={styles.detailColumnTitle}>From</h3>
                <div className={styles.detailsList}>
                  {fromDetails.map((detail) => (
                    <div className={styles.detailRow} key={detail.label}>
                      <span className={styles.detailLabel}>{detail.label}</span>
                      <span className={styles.detailValue}>{detail.value}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className={styles.detailColumn}>
                <h3 className={styles.detailColumnTitle}>To</h3>
                <div className={styles.detailsList}>
                  <div className={styles.toGrid}>
                    {toDetails.map((detail) => (
                      <div className={styles.toGridRow} key={detail.label}>
                        <span className={styles.toGridLabel}>{detail.label}</span>
                        <span className={styles.toGridValue}>{detail.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className={styles.priceCard}>
            <div className={styles.priceHeader}>
              <h3 className={styles.priceTitle}>Price Breakdown</h3>
            </div>
            <div className={styles.priceBody}>
              {priceRows.map((row) => (
                <div className={styles.breakdownRow} key={row.label}>
                  <span className={styles.breakdownLabel}>{row.label}</span>
                  <span className={styles.breakdownValue}>{row.value}</span>
                </div>
              ))}
              <div className={styles.breakdownRow}>
                <span className={styles.breakdownLabel}>Status</span>
                <span className={styles.breakdownValue}>
                  <span className={badgeClassName}>
                    {statusInfo?.name ?? 'N/A'}
                  </span>
                </span>
              </div>
            </div>
            <div className={styles.receiptRow}>
              <span className={styles.receiptLabel}>Payment Receipt</span>
              <button
                type="button"
                className={styles.receiptButton}
                onClick={downloadReceipt}
                disabled={!receiptUrl}
              >
                Download Receipt
              </button>
            </div>
          </section>
        </div>
      </div>
    </Spinner>
  );
}
