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
        {/* <header className={styles.header}>
          <button
            type="button"
            className={styles.backButton}
            onClick={() => router.back()}
          >
            <span className={styles.backIcon} aria-hidden="true">
              ←
            </span>
            Transaction Detail
          </button>
        </header> */}

        <section className={styles.summaryCard}>
          <div className={styles.summaryHeader}>
            <h2 className={styles.summaryTitle}>
              Transaction ID : {transactionDetail?.referenceId}
            </h2>
            <span
              className={[
                styles.statusBadge,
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

          <div className={styles.partyGrid}>
            <div className={styles.partyColumn}>
              <h3 className={styles.partyHeading}>From</h3>
              <div className={styles.partyDetails}>
                {transactionDetail?.senderId === UserId
                  ? AccountData?.paymentDetails &&
                    parse(AccountData?.paymentDetails)
                  : transactionDetail?.payOutData?.accountDetails &&
                    parse(transactionDetail?.payOutData?.accountDetails)}
              </div>
            </div>
            <div className={styles.partyColumn}>
              <h3 className={styles.partyHeading}>To</h3>
              <div className={styles.partyDetails}>
                {transactionDetail?.senderId === UserId
                  ? bankData?.length > 0 &&
                    parse(bankData?.[0]?.accountDetails)
                  : (
                      <>
                        <p>{transactionDetail?.payOutData?.fullName}</p>
                        <p>{transactionDetail?.payOutData?.email}</p>
                        <p>
                          Transaction ID:{' '}
                          {transactionDetail?.payOutData?.payoutTransactionId}
                        </p>
                        <p>
                          Transaction Date:{' '}
                          {moment(
                            transactionDetail?.payOutData?.payoutDate
                          )?.format('lll')}
                        </p>
                      </>
                    )}
              </div>
            </div>
          </div>
        </section>

        <section className={styles.breakdownCard}>
          <div className={styles.sectionHeader}>
            <h3 className={styles.sectionTitle}>Price Breakdown</h3>
            <span className={styles.sectionSubtitle}>
              {moment(transactionDetail?.createdAt)?.format('lll')}
            </span>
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

            <div className={styles.breakdownLabel}>Status</div>
            <div>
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
