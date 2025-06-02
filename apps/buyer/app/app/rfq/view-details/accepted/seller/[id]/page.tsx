'use client';
import { useQuery } from '@apollo/client';
import moment from 'moment';
import { useRouter } from 'next/navigation';
import { Spinner } from '@wtx/shared/ui';
import React from 'react';

import { ACCEPTED_SELLER_RFQ_PURCHASE_DETAIL } from 'apps/buyer/graphql/queries';
import { convertAmountToWords } from 'apps/buyer/components/number-converter/page';
import { formatDecimalPrice } from '../../../../accepted-action-needed';
import { PriceBreakDownCard } from 'apps/buyer/components/cards/price-breakdown';

type Props = {
  params: { id: string };
};
export default function Id({ params }: Props) {
  const router = useRouter();
  const poId: any = params.id;
  const { loading, data } = useQuery(ACCEPTED_SELLER_RFQ_PURCHASE_DETAIL, {
    variables: { poId: poId },
  });
  const Accepted_Seller_Deytail = data?.getPoById?.data;
  return (
    <Spinner show={loading}>
      <div className="table-tabs rounded rf-det-container position-relative mt-2">
        <div className="d-flex justify-content-between detail-top-box2 ms-2">
          <div
            className="d-flex align-items-center cursor-pointer back-arrow-container mt-1"
            onClick={() => router.back()}
          >
            <i
              className="fa fa-angle-left back-arrow"
              style={{ fontSize: '25px', marginRight: '10px', color: '010101' }}
              aria-hidden="true"
            ></i>
            <h5 className="back-button m-0">Purchase Order</h5>
          </div>
        </div>
        <div className="p-2">
          <div className="border-bottom-grey">
            <h2 className="table-title1 mt-2 mb-5 text-center font-size-24">
              Purchase Order
            </h2>
            <div className="d-flex justify-content-between">
              <img
                src="https://wtx-cdn.s3.amazonaws.com/img/world-trade-x.png"
                alt="WTX Logo"
                className="purchase-order-img"
              />
              {Accepted_Seller_Deytail?.isSampleOrder && (
                <div>
                  <button className="basic-button mt-2 mt-sm-0">
                    Sample Product
                  </button>
                </div>
              )}
            </div>
          </div>
          <div className="container max-width-none mt-5">
            <div className="row">
              <div className="col-lg-4">
                <div className="w-100">
                  <h2 className="table-title1 mt-n-15 p-0">Purchase Order</h2>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">PO ID</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">
                          {' '}
                          {Accepted_Seller_Deytail?.poType === 'Ppd'
                            ? Accepted_Seller_Deytail?.ppdPo?.poId
                            : Accepted_Seller_Deytail?.sellerPo?.poId}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">PO Date</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">
                          {moment(
                            Accepted_Seller_Deytail?.poType === 'Ppd'
                              ? Accepted_Seller_Deytail?.ppdPo?.date
                              : Accepted_Seller_Deytail?.sellerPo?.date
                          )
                            .local()
                            .format('D-MMM-YY')
                            .toString()}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">RFQ ID</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">
                          {' '}
                          {Accepted_Seller_Deytail?.poType === 'Ppd'
                            ? Accepted_Seller_Deytail?.ppdPo?.rfqId
                            : Accepted_Seller_Deytail?.sellerPo?.rfqId}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Quote ID</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">
                          {' '}
                          {Accepted_Seller_Deytail?.poType === 'Ppd'
                            ? Accepted_Seller_Deytail?.ppdPo?.quoteId
                            : Accepted_Seller_Deytail?.sellerPo?.quoteId}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-lg-4">
                <div className="mt-n-15">
                  <h2 className="table-title1 p-0">To</h2>
                  <p className="tit-7 m-0">
                    {' '}
                    {Accepted_Seller_Deytail?.seller?.businessName || 'N/A'}
                  </p>
                  <p className="tit-7 m-0 mb-3 mt-1">
                    {` ${
                      Accepted_Seller_Deytail?.pickupAddress?.addressLine1 ?? ''
                    }${
                      Accepted_Seller_Deytail?.pickupAddress?.addressLine2 ?? ''
                    }, ${Accepted_Seller_Deytail?.pickupAddress?.city ?? ''}, ${
                      Accepted_Seller_Deytail?.pickupAddress.state ?? ''
                    }, ${
                      Accepted_Seller_Deytail?.pickupAddress.country ?? ''
                    }, ${
                      Accepted_Seller_Deytail?.pickupAddress?.zipCode ?? ''
                    }`}
                  </p>
                </div>
                <div className="w-100">
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Phone Number</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">
                          {' '}
                          {Accepted_Seller_Deytail?.seller?.phone || 'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Email Address</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">
                          {' '}
                          {Accepted_Seller_Deytail?.seller?.email || 'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-lg-4">
                <div className="mt-n-15">
                  <h2 className="table-title1 p-0">From</h2>
                  <p className="tit-7 m-0">
                    {Accepted_Seller_Deytail?.buyer?.fullName || 'N/A'}
                  </p>
                  <p className="tit-7 m-0 mb-3 mt-1">
                    {` ${
                      Accepted_Seller_Deytail?.buyer?.address?.addressLine1 ??
                      ''
                    } ${
                      Accepted_Seller_Deytail?.buyer?.address?.addressLine2 ??
                      ''
                    }, ${
                      Accepted_Seller_Deytail?.buyer?.address?.city ?? ''
                    }, ${
                      Accepted_Seller_Deytail?.buyer?.address?.state ?? ''
                    }, ${
                      Accepted_Seller_Deytail?.buyer?.address?.country ?? ''
                    }, ${
                      Accepted_Seller_Deytail?.buyer?.address?.zipCode ?? ''
                    }`}
                  </p>
                </div>
                <div className="w-100">
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Phone Number</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">
                          {Accepted_Seller_Deytail?.buyer?.phone || 'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Email Address</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">
                          {Accepted_Seller_Deytail?.buyer?.email || 'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="container max-width-none mt-7">
            <div className="row">
              <div className="col-xl-2-3 p-0 m-0">
                <div className="">
                  <h2 className="table-title1 p-0">Sr. No</h2>
                  <p className="tit-8 m-0">01</p>
                </div>
              </div>
              {/* <div className="col-xl-2-3 p-0 m-0 ">
                <div className="">
                  <h2 className="table-title1 p-0">Product ID</h2>
                  <p className="tit-8 m-0 ">
                    {Accepted_Seller_Deytail?.item?.id || 'N/A'}
                  </p>
                </div>
              </div> */}
              <div className="col-xl-2-3 p-0 m-0">
                <div className="">
                  <h2 className="table-title1 p-0">Product Name</h2>
                  <p className="tit-8 m-0">
                    {Accepted_Seller_Deytail?.item?.name || 'N/A'}
                  </p>
                </div>
              </div>
              <div className="col-xl-2-3 p-0 m-0">
                <div className="">
                  <h2 className="table-title1 p-0">HSN Code</h2>
                  <p className="tit-8 m-0">
                    {Accepted_Seller_Deytail?.item?.HSNCode || 'N/A'}
                  </p>
                </div>
              </div>
              <div className="col-xl-2-3 p-0 m-0">
                <div className="">
                  <h2 className="table-title1 p-0">QTY</h2>
                  <p className="tit-8 m-0">
                    {Accepted_Seller_Deytail?.item?.quantity}{' '}
                    {Accepted_Seller_Deytail?.item?.unit}
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="max-width-none mt-7">
            <div className="row">
              {/* <div className="col-12">
                <h2 className="table-title1 p-0 mt-n-15">Billing Details</h2>
                <div className="d-flex align-items-center info-item1">
                  <div className="row w-100">
                    <div className="col-2">
                      <p className="tit-8">Overall Amount Paid*:</p>
                    </div>
                    <div className="col-2">
                      <p className="tit-7 d-flex justify-content-end">
                        {' '}
                        {formatDecimalPrice(Accepted_Seller_Deytail?.total)}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="d-flex align-items-center info-item1">
                  <div className="row w-100">
                    <div className="col-2">
                      <p className="tit-8">Total Amount (In Words)</p>
                    </div>
                    <div className="col-2 d-flex justify-content-end">
                      <p className="tit-7 text-right">
                        {Accepted_Seller_Deytail?.total &&
                          convertAmountToWords(
                            Accepted_Seller_Deytail?.total
                          )}{' '}
                        only
                      </p>
                    </div>
                  </div>
                </div>
              </div> */}
              {/* Price Breakdown */}
                            <PriceBreakDownCard orderType="primary"
              IntegrityTracker={Accepted_Seller_Deytail?.integrityTracker}
              TrackerFee={Accepted_Seller_Deytail?.trackerFee}
              platformFee={Accepted_Seller_Deytail?.paymentFees}
              trackerCost={Accepted_Seller_Deytail?.trackerData?.trackerCost}
              total={Accepted_Seller_Deytail?.total}
              orderAmoount={Accepted_Seller_Deytail?.subTotal}
                            />
            </div>
          </div>
          <div className="container max-width-none mt-7">
            <div className="row">
              <div className="col-lg-4">
                <div className="w-100">
                  <h2 className="table-title1 mt-n-15 p-0">Payment Details</h2>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Payment Terms</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7 mt-1">Full Payment</p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Payment Method</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7 mt-1">
                          {' '}
                          {Accepted_Seller_Deytail?.paymentMethod
                            ? Accepted_Seller_Deytail?.paymentMethod
                            : 'Online'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-lg-4">
                <div className="mt-n-15">
                  <h2 className="table-title1 p-0">Pickup Details</h2>
                </div>
                <div className="w-100">
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Business Name</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">
                          {Accepted_Seller_Deytail?.seller?.businessName ||
                            'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>
                  <p className="tit-7 mt-n-15 mt-1">
                    {` ${
                      Accepted_Seller_Deytail?.pickupAddress?.addressLine1 ?? ''
                    } ${
                      Accepted_Seller_Deytail?.pickupAddress?.addressLine2 ?? ''
                    }, ${Accepted_Seller_Deytail?.pickupAddress?.city ?? ''}, ${
                      Accepted_Seller_Deytail?.pickupAddress?.state ?? ''
                    }, ${
                      Accepted_Seller_Deytail?.pickupAddress?.zipCode ?? ''
                    }, ${
                      Accepted_Seller_Deytail?.pickupAddress?.country ?? ''
                    }`}
                  </p>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-12">
                        <p className="tit-8">
                          {Accepted_Seller_Deytail?.seller?.email}
                          <br />
                        </p>
                      </div>
                      <div className="col-12">
                        <p className="tit-8">
                          {Accepted_Seller_Deytail?.seller?.phone}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Ready for Pickup Date</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">
                          {(Accepted_Seller_Deytail?.pickupDate &&
                            moment(Accepted_Seller_Deytail?.pickupDate).format(
                              'MM/DD/YYYY HH:mm'
                            )) ||
                            'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="container max-width-none">
            <div className="row">
              <h2 className="table-title1 mt-5 p-0">Detailed Requirements</h2>
              <p className="tit-8 mt-n-15 mt-2">
                {Accepted_Seller_Deytail?.notes
                  ? Accepted_Seller_Deytail.notes
                      .split('\n')
                      .map((line: any, index: any) => (
                        <span key={index}>
                          {line}
                          <br />
                        </span>
                      ))
                  : 'N/A'}
              </p>
            </div>
          </div>
          <div className="container max-width-none">
            <div className="row d-flex">
              <h2 className="table-title1 mt-5 p-0">
                Integrity Tracker required ?
              </h2>
              <p className="tit-8 m-0 p-0">
                {Accepted_Seller_Deytail?.integrityTracker ? 'Yes' : 'No'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </Spinner>
  );
}
