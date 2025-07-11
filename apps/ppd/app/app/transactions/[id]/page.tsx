'use client';

import { useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
import moment from 'moment';
import { useRouter } from 'next/navigation';
import parse from 'html-react-parser';
import { GET_TRANSACTION_DETAIL } from 'apps/ppd/graphql/queries';
import { formatDate } from 'apps/ppd/utils';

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

          <div className="container">
            <div className="transaction-box">
              <div className="row">
                <div className="col-md-6 transaction-detail">
                  {transactionDetail?.payOutData && (
                    <>
                      <p>
                        Name: {transactionDetail?.payOutData?.fullName || 'N/A'}
                      </p>
                      <p>
                        Email: {transactionDetail?.payOutData?.email || 'N/A'}
                      </p>
                    </>
                  )}
                  <p>
                    Transaction ID : {transactionDetail?.referenceId || 'N/A'}
                  </p>
                  <p>
                    Transaction Date :{' '}
                    {formatDate(transactionDetail?.createdAt)}
                  </p>
                  <p>
                    Transaction Amount : $ {transactionDetail?.amount || 'N/A'}
                  </p>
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
