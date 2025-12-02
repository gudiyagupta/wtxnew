'use client';

import { useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
import { GET_TRANSACTIONS_DETAIL } from 'apps/buyer/graphql/queries';
import { GET_ADMIN_BANK_DETAIL } from 'apps/buyer/graphql/queries/direct-bank';
import moment from 'moment';
import { useRouter } from 'next/navigation';
import parse from 'html-react-parser';
import { GET_BANK_ACCOUNT_DETAIL } from 'apps/buyer/graphql/mutation/payx';
import { PriceBreakDownCard } from 'apps/buyer/components/cards/price-breakdown';
import { handleDownload } from 'apps/buyer/utils/functions';
import Cookies from 'js-cookie';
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
    const BuyerProfile = ProfileData;
    return BuyerProfile;
  };
  const getUserId = () => {
    const UserId = Cookies.get('userId') || '';
    return UserId;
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
        return;
    }
  };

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
            <span className='d-flex flex-column align-items-start'>
            Transaction Detail 
            <span className={styles.poId}>PO ID: {transactionDetail?.orderId}</span>
            </span>
          </button>
        </header>

        <section className={styles.summaryCard}>
          <div className={styles.summaryHeader}>
            <h2 className={styles.summaryTitle}>
              Transaction ID : {transactionDetail?.referenceId}
            </h2>
          </div>

          <div className={styles.summaryBody}>
            <div className={`${styles.summaryCell} ${styles.summaryCellDivider}`}>
              <h3 className={styles.summaryHeading}>From</h3>
              <div className={`${styles.summaryList} ${styles.summaryListHtml}`}>
                {transactionDetail?.senderId === UserId
                  ? AccountData?.paymentDetails &&
                    parse(AccountData?.paymentDetails)
                  : transactionDetail?.payOutData?.accountDetails &&
                    parse(transactionDetail?.payOutData?.accountDetails)}
              </div>
            </div>
            <div className={styles.summaryCell}>
              <h3 className={styles.summaryHeading}>To</h3>
              <div
                className={
                  transactionDetail?.senderId === UserId
                    ? `${styles.summaryList} ${styles.summaryListHtml}`
                    : styles.summaryList
                }
              >
                {transactionDetail?.senderId === UserId ? (
                  bankData?.length > 0 ? (
                    parse(bankData?.[0]?.accountDetails)
                  ) : (
                    <div className={styles.summaryRow}>
                      <span className={styles.summaryLabel}>Details</span>
                      <span className={styles.summaryValue}>Not available</span>
                    </div>
                  )
                ) : (
                  [
                    {
                      label: 'Account Number',
                      value: transactionDetail?.payOutData?.accountNumber,
                    },
                    {
                      label: 'Account Holder Name',
                      value: transactionDetail?.payOutData?.fullName,
                    },
                    {
                      label: 'Bank Name',
                      value: transactionDetail?.payOutData?.bankName,
                    },
                    {
                      label: 'IFSC Code',
                      value: transactionDetail?.payOutData?.ifscCode,
                    },
                    {
                      label: 'Bank Type',
                      value: transactionDetail?.payOutData?.bankType,
                    },
                    {
                      label: 'Account type',
                      value: transactionDetail?.payOutData?.accountType,
                    },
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

        <section className={styles.breakdownCard}>
          <div className={styles.sectionHeader}>
            <h3 className={styles.sectionTitle}>Price Breakdown</h3>
          </div>

          <div className={styles.breakdownGrid}>
            <div className={styles.breakdownLabel}>Platform fee</div>
            <div className={styles.breakdownValue}>
              ${transactionDetail?.fees ?? 0}
            </div>

            <div className={styles.breakdownLabel}>To Pay</div>
            <div className={styles.breakdownValue}>
              ${transactionDetail?.amount ?? 0}
            </div>

            <div className={styles.breakdownLabel}>Date</div>
            <div className={styles.breakdownValue}>{moment(transactionDetail?.createdAt)?.format('lll')}</div>

            <div className={styles.breakdownLabel}>Status</div>
            <div className={styles.breakdownValue}>
              <span
                className={[
                  styles.statusBadge,
                  styles.statusSoft,
                  styles[
                    getTransactionStatus(transactionDetail?.transactionStatus)
                      ?.className || 'status_open'
                  ],
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                {
                  getTransactionStatus(transactionDetail?.transactionStatus)
                    ?.name
                }
              </span>
            </div>
          </div>

          {transactionDetail?.image && (
            <div className={styles.actionsRow}>
              <span className={styles.receiptLabel}>Payment Receipt</span>
              <button
                type="button"
                className={styles.primaryButton}
                onClick={() => handleDownload(transactionDetail?.image)}
              >
                Download Receipt
              </button>
            </div>
          )}
        </section>
      </div>
    </Spinner>
  );
}
