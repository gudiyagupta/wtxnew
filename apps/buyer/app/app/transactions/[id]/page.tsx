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
      <div className="container mt-10 mt-md-4 mb-4 bg-white">
        <div className="h-100 pb-10">
          <div className="d-flex justify-content-between detail-top-box2 px-3">
            <div
              className="d-flex align-items-center cursor-pointer back-arrow-container mt-3"
              onClick={() => router.back()}
            >
              <i
                className="fa fa-angle-left back-arrow arrow-icon"
                aria-hidden="true"
              ></i>
              <h5 className="back-button m-0">Transaction Detail</h5>
            </div>
          </div>
          <div className="p-2">
            <div className="d-flex align-items-center mb-2 mb-md-0 mt-2">
              <div className="id-title">
                PO ID: {transactionDetail?.orderId}
              </div>

              <span
                className={`badge ms-2 ${
                  getTransactionStatus(transactionDetail?.transactionStatus)
                    ?.className
                }`}
              >
                {
                  getTransactionStatus(transactionDetail?.transactionStatus)
                    ?.name
                }
              </span>
            </div>
          </div>
          {/* Buyer */}
          {transactionDetail?.senderId === UserId ? (
            <div className="container mt-5">
              <div className="card shadow-sm rounded">
                <div className="card-body">
                  <div className="mb-4">
                    <strong>Transaction ID:</strong>{' '}
                    {transactionDetail?.referenceId}
                  </div>
                  <div className="row mb-4">
                    <div className="col-md-6">
                      <h6 className="text-muted">From</h6>
                      {AccountData?.paymentDetails &&
                        parse(AccountData?.paymentDetails)}
                    </div>

                    <div className="col-md-6">
                      <h6 className="text-muted">To</h6>
                      {bankData?.length > 0 &&
                        parse(bankData?.[0]?.accountDetails)}
                    </div>
                  </div>

                  <hr />

                  <div className="row mb-2">
                    <div className="col-sm-4">
                      <strong>Amount:</strong>
                    </div>
                    <PriceBreakDownCard
                      orderType="primary"
                      type="transaction"
                      IntegrityTracker={transactionDetail?.integrityTracker}
                      TrackerFee={transactionDetail?.trackerFee}
                      platformFee={transactionDetail?.fees}
                      trackerCost={transactionDetail?.trackerData?.trackerCost}
                      total={transactionDetail?.amount}
                      orderAmoount={transactionDetail?.subTotal}
                    />
                    {/* <div className="col-sm-8">${transactionDetail?.amount}</div> */}
                  </div>

                  <div className="row mb-2">
                    <div className="col-sm-4">
                      <strong>Date:</strong>
                    </div>
                    <div className="col-sm-8">
                      {' '}
                      {moment(transactionDetail?.createdAt)?.format('lll')}
                    </div>
                  </div>

                  <div className="row">
                    <div className="col-sm-4">
                      <strong>Status:</strong>
                    </div>
                    <div className="col-sm-8">
                      <span
                        className={`badge ms-2 ${
                          getTransactionStatus(
                            transactionDetail?.transactionStatus
                          )?.className
                        }`}
                      >
                        {
                          getTransactionStatus(
                            transactionDetail?.transactionStatus
                          )?.name
                        }
                      </span>
                    </div>
                  </div>
                  <div className="mb-2">
                    <strong>Payment Receipt:</strong>
                    <button
                      id="receiptLink"
                      onClick={() => handleDownload(transactionDetail?.image)}
                      className="btn btn-outline-primary btn-sm ms-2"
                    >
                      Download Receipt
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : transactionDetail?.receipientId === UserId ? (
            <div className="container">
              <div className="transaction-box">
                <div className="row">
                  <div className="col-md-6 transaction-detail">
                    <p>Name: {transactionDetail?.payOutData?.fullName}</p>
                    <p>Email: {transactionDetail?.payOutData?.email}</p>
                    <p>
                      Transaction ID :{' '}
                      {transactionDetail?.payOutData?.payoutTransactionId}
                    </p>
                    <p>
                      Transaction Date :{' '}
                      {moment(
                        transactionDetail?.payOutData?.payoutDate
                      )?.format('lll')}
                    </p>
                    <PriceBreakDownCard
                      orderType="primary"
                      type="transaction"
                      IntegrityTracker={transactionDetail?.integrityTracker}
                      TrackerFee={transactionDetail?.trackerFee}
                      platformFee={transactionDetail?.fees}
                      trackerCost={transactionDetail?.trackerData?.trackerCost}
                      total={transactionDetail?.amount}
                      orderAmoount={transactionDetail?.subTotal}
                    />
                    {/* <p>Transaction Amount : $ {transactionDetail?.amount}</p> */}
                  </div>
                  <div className="col-md-6 bank-detail">
                    <p>
                      <strong>Bank Details :</strong>
                    </p>
                    <p>
                      {' '}
                      {transactionDetail?.payOutData?.accountDetails &&
                        parse(transactionDetail?.payOutData?.accountDetails)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            ''
          )}
        </div>
      </div>
    </Spinner>
  );
}
