'use client';
import { useQuery } from '@apollo/client';
import moment from 'moment';
import { useRouter } from 'next/navigation';
import { Spinner } from '@wtx/shared/ui';
import React from 'react';

import { convertAmountToWords } from 'apps/ppd/components/number-converter/page';
import { ACCEPTED_SELLER_RFQ_PURCHASE_DETAIL } from 'apps/ppd/graphql/queries';

type Props = {
  params: { id: string };
};
export default function Id({ params }: Props) {
  const router = useRouter();
  const poId: any = params.id;
  const { loading, data } = useQuery(ACCEPTED_SELLER_RFQ_PURCHASE_DETAIL, {
    variables: { poId: poId },
  });
  const Accepted_Seller_Detail = data?.getPoById?.data;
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
            <img
              src="https://wtx-cdn.s3.amazonaws.com/img/world-trade-x.png"
              alt="WTX Logo"
              className="purchase-order-img"
            />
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
                          #{' '}
                          {Accepted_Seller_Detail?.poType === 'Ppd'
                            ? Accepted_Seller_Detail?.ppdPo?.poId
                            : Accepted_Seller_Detail?.sellerPo?.poId}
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
                            Accepted_Seller_Detail?.poType === 'Ppd'
                              ? Accepted_Seller_Detail?.ppdPo?.date
                              : Accepted_Seller_Detail?.sellerPo?.date
                          )
                            .local()
                            .format('MM/DD/YYYY')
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
                          #{' '}
                          {Accepted_Seller_Detail?.poType === 'Ppd'
                            ? Accepted_Seller_Detail?.ppdPo?.rfqId
                            : Accepted_Seller_Detail?.sellerPo?.rfqId}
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
                          #{' '}
                          {Accepted_Seller_Detail?.poType === 'Ppd'
                            ? Accepted_Seller_Detail?.ppdPo?.quoteId
                            : Accepted_Seller_Detail?.sellerPo?.quoteId}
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
                    {Accepted_Seller_Detail?.seller?.businessName || 'N/A'}
                  </p>
                  <p className="tit-7 m-0 mb-3 mt-1">
                    {Accepted_Seller_Detail?.seller?.address?.addressLine1 ||
                      'N/A'}
                    ,{Accepted_Seller_Detail?.seller?.address?.city || 'N/A'},
                    {Accepted_Seller_Detail?.seller?.address?.state || 'N/A'},
                    {Accepted_Seller_Detail?.seller?.address?.country || 'N/A'},
                    {Accepted_Seller_Detail?.seller?.address?.pincode || 'N/A'}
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
                          {Accepted_Seller_Detail?.seller?.phone || 'N/A'}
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
                          {Accepted_Seller_Detail?.seller?.email || 'N/A'}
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
                    {Accepted_Seller_Detail?.buyer?.fullName || 'N/A'}
                  </p>
                  <p className="tit-7 m-0 mb-3 mt-1">
                    {Accepted_Seller_Detail?.buyer?.address?.addressLine1 ||
                      'N/A'}
                    ,
                    {Accepted_Seller_Detail?.buyer?.address?.addressLine2 ||
                      ''}
                    {Accepted_Seller_Detail?.buyer?.address?.addressLine2 ? ',': ''}
                    {Accepted_Seller_Detail?.buyer?.address?.city || 'N/A'},
                    {Accepted_Seller_Detail?.buyer?.address?.country || 'N/A'},
                    {Accepted_Seller_Detail?.buyer?.address?.pincode || 'N/A'}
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
                          {Accepted_Seller_Detail?.buyer?.phone || 'N/A'}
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
                          {Accepted_Seller_Detail?.buyer?.email || 'N/A'}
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
                    {Accepted_Seller_Detail?.item?.id || 'N/A'}
                  </p>
                </div>
              </div> */}
              <div className="col-xl-2-3 p-0 m-0">
                <div className="">
                  <h2 className="table-title1 p-0">Product Name</h2>
                  <p className="tit-8 m-0">
                    {Accepted_Seller_Detail?.item?.name || 'N/A'}
                  </p>
                </div>
              </div>
              <div className="col-xl-2-3 p-0 m-0">
                <div className="">
                  <h2 className="table-title1 p-0">HSN Code</h2>
                  <p className="tit-8 m-0">
                    {Accepted_Seller_Detail?.item?.HSNCode || 'N/A'}
                  </p>
                </div>
              </div>
              <div className="col-xl-2-3 p-0 m-0">
                <div className="">
                  <h2 className="table-title1 p-0">QTY</h2>
                  <p className="tit-8 m-0">
                    {Accepted_Seller_Detail?.item?.quantity}{' '}
                    {Accepted_Seller_Detail?.item?.unit}
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="container max-width-none mt-7">
            <div className="row">
              <div className="col-12">
                <h2 className="table-title1 p-0 mt-n-15">Billing Details</h2>
                <div className="d-flex align-items-center info-item1">
                  <div className="row w-100">
                    <div className="col-6">
                      <p className="tit-8">Overall Amount Paid*:</p>
                    </div>
                    <div className="col-6">
                      <p className="tit-7 d-flex justify-content-end">
                        {' '}
                        {Accepted_Seller_Detail?.ppdPo?.total}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="d-flex align-items-center info-item1">
                  <div className="row w-100">
                    <div className="col-6">
                      <p className="tit-8">Total Amount (In Words)</p>
                    </div>
                    <div className="col-6 d-flex justify-content-end">
                      <p className="tit-7 text-right">
                        {convertAmountToWords(Accepted_Seller_Detail?.ppdPo?.total)} only
                      </p>
                    </div>
                  </div>
                </div>
              </div>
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
                        <p className="tit-7">Full Payment</p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Payment Method</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">
                          {' '}
                          {Accepted_Seller_Detail?.paymentMethod
                            ? Accepted_Seller_Detail?.paymentMethod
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
                        <p className="tit-8">Seller Name</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">
                          {Accepted_Seller_Detail?.seller?.businessName ||
                            'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>
                  <p className="tit-7 mt-n-15 mt-1">
                    {Accepted_Seller_Detail?.pickupAddress?.addressLine1 ||
                      'N/A'}
                    ,
                    {Accepted_Seller_Detail?.pickupAddress?.addressLine2 ||
                      'N/A'}
                    ,{Accepted_Seller_Detail?.pickupAddress?.city || 'N/A'},
                    {Accepted_Seller_Detail?.pickupAddress?.country || 'N/A'},
                    {Accepted_Seller_Detail?.pickupAddress?.zipCode || 'N/A'}
                  </p>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-12">
                        <p className="tit-8">
                          {Accepted_Seller_Detail?.seller?.email}
                          <br />
                        </p>
                      </div>
                      <div className="col-12">
                        <p className="tit-8">
                          {Accepted_Seller_Detail?.seller?.phone}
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
                          {moment(Accepted_Seller_Detail?.pickupDate)
                            .local()
                            .format('MM/DD/YYYY, HH:mm')
                            .toString()}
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
                {Accepted_Seller_Detail?.notes || 'N/A'}
              </p>
            </div>
          </div>
          <div className="container max-width-none">
            <div className="row d-flex">
              <h2 className="table-title1 mt-5 p-0">
                Integrity Tracker required ?
              </h2>
              <p className="tit-8 m-0 p-0">
                {Accepted_Seller_Detail?.integrityTracker ? 'Yes' : 'No'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </Spinner>
  );
}
