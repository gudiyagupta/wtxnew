'use client';

import { useQuery } from '@apollo/client';
import { GET_TRANSACTIONS_DETAIL } from 'apps/buyer/graphql/queries';
import moment from 'moment';
import { useRouter } from 'next/navigation';

type Props = {
  params: { id: string };
  searchParams: { [key: string]: string | string[] | undefined };
};

export default function Id({ params }: Props) {
  const router = useRouter();
  const TransactionId: any = params.id;
  const { data, loading } = useQuery(GET_TRANSACTIONS_DETAIL, {
    variables: {
      transactionId: TransactionId,
    },
  });
  const transactionDetail=data?.getTransactionById?.items

  const getTransactionStatus = (value: any) => {
    switch (value) {
      case 'INITIATED':
        return { name: 'Initiated', className: 'status_open' };
        case 'pending':
          return { name: 'pending', className: 'status_open' };
      case 'FAILED':
        return { name: 'Failed', className: 'status_open' };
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
            <div className="id-title">PO ID: {transactionDetail?.orderId}</div>

            <span
              className={`badge ms-2 ${
                getTransactionStatus(transactionDetail?.status)?.className
              }`}
            >
              {getTransactionStatus(transactionDetail?.status)?.name}
            </span>
          </div>
        </div>
        <div className="container mt-5">
          <div className="card shadow-sm rounded">
            <div className="card-body">
              <div className="mb-4">
                <strong>Transaction ID:</strong> {transactionDetail?.referenceId}
              </div>
              <div className="row mb-4">
                <div className="col-md-6">
                  <h6 className="text-muted">From</h6>
                  <p className="mb-1 fw-bold">John Doe</p>
                  <p className="mb-1 text-muted">john@example.com</p>
                  <p className="mb-1">
                    <strong>Bank:</strong> Chase Bank
                  </p>
                  <p className="mb-1">
                    <strong>Account No:</strong> 1234567890
                  </p>
                  <p className="mb-3">
                    <strong>IFSC:</strong> CHASUS33XXX
                  </p>
                </div>

                <div className="col-md-6">
                  <h6 className="text-muted">To</h6>
                  <p className="mb-1 fw-bold">Jane Smith</p>
                  <p className="mb-1 text-muted">jane@example.com</p>
                  <p className="mb-1">
                    <strong>Bank:</strong> Wells Fargo
                  </p>
                  <p className="mb-1">
                    <strong>Account No:</strong> 0987654321
                  </p>
                  <p className="mb-3">
                    <strong>IFSC:</strong> WFBIUS6S
                  </p>
                </div>
              </div>

              <hr />

              <div className="row mb-2">
                <div className="col-sm-4">
                  <strong>Amount:</strong>
                </div>
                <div className="col-sm-8">${transactionDetail?.amount}</div>
              </div>

              <div className="row mb-2">
                <div className="col-sm-4">
                  <strong>Date:</strong>
                </div>
                <div className="col-sm-8">  {moment(transactionDetail?.createdAt)?.format('lll')}</div>
              </div>

              <div className="row">
                <div className="col-sm-4">
                  <strong>Status:</strong>
                </div>
                <div className="col-sm-8">
                <span
              className={`badge ms-2 ${
                getTransactionStatus(transactionDetail?.status)?.className
              }`}
            >
              {getTransactionStatus(transactionDetail?.status)?.name}
            </span>
                  
                </div>
              </div>
              <div className="mb-2">
                <strong>Payment Receipt:</strong>
                <a
                  id="receiptLink"
                  href={transactionDetail?.image}
                  target="_blank"
                  className="btn btn-outline-primary btn-sm ms-2"
                >
                  Download Receipt
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
