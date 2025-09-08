'use client';

import { useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
import { GET_TRANSACTIONS_DETAIL } from 'apps/buyer/graphql/queries';
import moment from 'moment';
import { useRouter } from 'next/navigation';
import parse from 'html-react-parser';
import { GET_PAYMENT_DETAILS_BY_ID } from 'apps/seller/graphql/queries/payment';
import Cookies from 'js-cookie';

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
  console.log('transactionDetail', transactionDetail);
  return (
    <Spinner show={transactionLoader}>
      <div className="container mt-4 mb-4 bg-white">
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
                PO ID: {transactionDetail?.orderNumber}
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

          <div className="container">
            <div className="transaction-box">
              <div className="row">
                <div className="col-md-6 transaction-detail">
                  <>
                    {transactionDetail?.payOutData && (
                      <>
                        <p>
                          Name:{' '}
                          {transactionDetail?.payOutData?.fullName || 'N/A'}
                        </p>
                        <p>
                          Email: {transactionDetail?.payOutData?.email || 'N/A'}
                        </p>
                      </>
                    )}
                  </>
                  <p>
                    Transaction ID : {transactionDetail?.referenceId || 'N/A'}
                  </p>

                  <p>
                    Transaction Date :{' '}
                    {moment(transactionDetail?.createdAt)?.format(
                      'lll'
                    ) || 'N/A'}
                  </p>

                  <p>Transaction Amount : $ {transactionDetail?.amount}</p>
                </div>
                {transactionDetail?.payOutData?.accountDetails && (
                  <div className="col-md-6 bank-detail">
                    <p>
                      <strong>Bank Details :</strong>
                    </p>
                    <p>
                      {' '}
                      {(transactionDetail?.payOutData?.accountDetails &&
                        parse(transactionDetail?.payOutData?.accountDetails)) ||
                        'N/A'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Spinner>
  );
}
