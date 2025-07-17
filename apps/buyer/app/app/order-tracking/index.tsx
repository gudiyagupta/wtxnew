'use client';
import React, { useState } from 'react';
import OrderTrackingData from '../../../data/payments.json';
import { TableHeader } from '../../../components/table-header/TableHeader';
import { AdminPageHeader } from '@wtx/shared/ui';
import ViewOrder from '../../../components/modal/details-modal';
import Tick from '../../../assets/tick.png';
import Pending from '../../../assets/pending.png';
import Image from 'next/image';

const OrderTracking = () => {
  const [open, setOpen] = useState(false);
  const [currentSeller, setcurrentSeller] = useState<any>(null);
  const [sortingParam, setSortingParam] = useState<any>({
    direction: 'desc',
    field: 'createdAt',
  });

  const orderListData = {
    title: 'Order Number !@#$3333',
    top_title: 'Product Name : Mango',
    top_keys: [
      {
        key: 'Quantity Ordered',
        value: '1000Units',
      },
      {
        key: 'Amount',
        value: '$500',
      },
      {
        key: 'Seller Details',
        value: '1Alex Paine',
      },
    ],
    items: [
      {
        name: 'Payment Details',
        data: [
          'Payment ID : M1243',
          'Payment Date: 5/10/2002',
          'Payment Methord: Credit Card',
          'Card Number: 20XX-XXXX-XX45',
          'Amount: $500',
          'Payer: Seler Name',
          'Batch: S09867DD',
          'Payment Category: Standard',
        ],
      },
      {
        name: 'Payment Status',
        type: 'status',
        data: ['Send to admin for Approval'],
      },
    ],
  };

  const [isLoading, setIsLoading] = useState<boolean>(false);

  return (
    <>
      <AdminPageHeader
        name="Track Order"
        buttonName={
          currentSeller?.seller?.verified && currentSeller?.seller?.active
            ? 'Create Product'
            : ''
        }
        link="/app/product/create"
      />
      <div className="row ">
        <div className="col-xl-12 col-12 mb-5">
          <div className="card h-100 card-lg">
            <TableHeader
              isCalendar={false}
              statusOptions={
                OrderTrackingData?.data[OrderTrackingData?.data?.length - 2]
                  .options || []
              }
              searchPlaceholder="Search"
              // onChange={(e: any) => {
              //   setSearchParam(e.target.value);
              // }}
              // handleChange={(e: any) => setSelectFilter(e.target.value)}
            />

            {isLoading ? (
              <div
                className="d-flex justify-content-center align-items-lg-center"
                style={{ height: '30rem' }}
              >
                <div className="spinner-border primary" role="status"></div>
              </div>
            ) : (
              <div className="card-body p-0 p-md-10 pt-2">
                <div className="order-top-container">
                  <div className="ot-box">
                    <p className="ot-1">Order Placed</p>
                    <p className="ot-2">May 23, 2021</p>
                  </div>
                  <div className="ot-box">
                    <p className="ot-1">Total</p>
                    <p className="ot-2">$500</p>
                  </div>
                  <div className="ot-box">
                    <p className="ot-1">Ship To</p>
                    <p className="ot-2">****8</p>
                  </div>
                  <div className="ot-box">
                    <p className="ot-1">Order</p>
                    <p className="ot-2">87500970</p>
                  </div>
                </div>
                <div className="order-body-container">
                  <div className="w-100">
                    <div>
                      <p className="ot-2" style={{ fontSize: '20px' }}>
                        Order Status :
                        <span style={{ color: '#00D07F' }}> In Transit</span>
                      </p>
                      <p className="ot-1" style={{ fontSize: '16px' }}>
                        Estimated Delivery : June 23, 2021
                      </p>
                    </div>
                    <div className="w-100 d-none d-sm-block">
                      <div className="container padding-bottom-3x mb-1 w-100 track-wrapper">
                        <div className="mb-3 mt-7">
                          <div className="card-body">
                            <div className="steps d-flex flex-wrap flex-sm-nowrap justify-content-between padding-top-2x padding-bottom-1x">
                              <div
                                className="step completed"
                                style={{ marginTop: '1.5em' }}
                              >
                                <div>
                                  <img
                                    src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-lq65sqeo0nh.png"
                                    alt="tick"
                                    // width={66}
                                    // height={66}
                                  />
                                </div>
                                <div className="step-icon-wrap">
                                  <div className="step-icon">
                                    <Image
                                      src={Tick}
                                      alt="tick"
                                      style={{ marginTop: '-2px' }}
                                    />
                                  </div>
                                </div>
                                <div>
                                  <p className="ot-1">Order Placed</p>
                                  <p className="ot-2">May 23, 2021</p>
                                </div>
                              </div>
                              <div className="step completed">
                                <div>
                                  <div>
                                    <img
                                      src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-v3eeubtqke.png"
                                      alt="tick"
                                      // width={66}
                                      // height={66}
                                    />
                                  </div>
                                </div>
                                <div className="step-icon-wrap">
                                  <div className="step-icon">
                                    <Image
                                      src={Tick}
                                      alt="tick"
                                      style={{ marginTop: '-2px' }}
                                    />
                                  </div>
                                </div>
                                <div>
                                  <div>
                                    <p className="ot-1">In Logistics</p>
                                    <p className="ot-2">May 23, 2021</p>
                                  </div>
                                </div>{' '}
                              </div>
                              <div className="step pending">
                                <div>
                                  <img
                                    src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-0z1qc7mg6zgs.png"
                                    alt="tick"
                                    // width={66}
                                    // height={66}
                                  />
                                </div>
                                <div className="step-icon-wrap">
                                  <div className="step-icon">
                                    <Image
                                      src={Pending}
                                      alt="tick"
                                      style={{ marginTop: '-2px' }}
                                    />
                                  </div>
                                </div>
                                <div>
                                  <p className="ot-1">Order Transit</p>
                                  <p className="ot-2">May 23, 2021</p>
                                </div>{' '}
                              </div>
                              <div className="step">
                                <div>
                                  <div>
                                    <img
                                      src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-yxde0t5nqy.png"
                                      alt="tick"
                                      // width={66}
                                      // height={66}
                                    />
                                  </div>
                                </div>
                                <div className="step-icon-wrap">
                                  {/* <div className="step-icon">
                                  <Image src={Tick} alt="tick" />
                                  </div> */}
                                </div>
                                <div>
                                  <p className="ot-1">Shipping</p>
                                  <p className="ot-2">May 23, 2021</p>
                                </div>
                              </div>
                              <div className="step">
                                <div>
                                  <div>
                                    <img
                                      src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-yqq52nwyx0s.png"
                                      alt="tick"
                                      // width={66}
                                      // height={66}
                                    />
                                  </div>
                                </div>
                                <div className="step-icon-wrap">
                                  {/* <div className="step-icon">
                                  <Image src={Tick} alt="tick" />
                                  </div> */}
                                </div>
                                <div>
                                  <p className="ot-1">Delivered</p>
                                  <p className="ot-2">May 23, 2021</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="d-block d-sm-none m-stepper">
                      <div className="stepper d-flex flex-column mt-10 ml-2">
                        <div className="d-flex">
                          <div className="d-flex flex-column pr-4 align-items-center">
                            <div className="rounded-circle step-block text-white">
                              <Image
                                src={Tick}
                                alt="tick"
                                style={{ height: '7px' }}
                              />
                            </div>
                            <div className="line h-100"></div>
                          </div>
                          <div className="d-flex p-5 pt-0">
                            <div>
                              <img
                                src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-lq65sqeo0nh.png"
                                alt="tick"
                                style={{ height: '37px', width: '37px' }}
                              />
                            </div>
                            <div className="p-5 pt-0">
                              <p className="ot-1">Order Placed</p>
                              <p className="ot-2 n-marg">May 23, 2021</p>
                            </div>
                          </div>
                        </div>
                        <div className="d-flex">
                          <div className="d-flex flex-column pr-4 align-items-center">
                            <div className="rounded-circle step-block text-white">
                              <Image
                                src={Tick}
                                alt="tick"
                                style={{ height: '7px' }}
                              />
                            </div>
                            <div className="line h-100"></div>
                          </div>
                          <div className="d-flex p-5 pt-0">
                            <div>
                              <img
                                src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-v3eeubtqke.png"
                                alt="tick"
                                style={{ height: '37px', width: '37px' }}
                              />
                            </div>
                            <div className="p-5 pt-0">
                              <p className="ot-1">In Logistics</p>
                              <p className="ot-2 n-marg">May 23, 2021</p>
                            </div>
                          </div>
                        </div>
                        <div className="d-flex">
                          <div className="d-flex flex-column pr-4 align-items-center">
                            <div className="rounded-circle step-block-1 text-white">
                              <Image
                                src={Pending}
                                alt="tick"
                                style={{ height: '7px' }}
                              />
                            </div>
                            <div className="line-2 h-100"></div>
                          </div>
                          <div className="d-flex p-5 pt-0">
                            <div>
                              <img
                                src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-0z1qc7mg6zgs.png"
                                alt="tick"
                                style={{ height: '37px', width: '37px' }}
                              />
                            </div>
                            <div className="p-5 pt-0">
                              <p className="ot-1">Order Transit</p>
                              <p className="ot-2 n-marg">May 23, 2021</p>
                            </div>
                          </div>
                        </div>
                        <div className="d-flex">
                          <div className="d-flex flex-column pr-4 align-items-center">
                            <div className="rounded-circle step-block d-none text-white">
                              <Image
                                src={Tick}
                                alt="tick"
                                style={{ height: '7px' }}
                              />
                            </div>
                            <div className="line-1 h-100"></div>
                          </div>
                          <div className="d-flex p-5 pt-0">
                            <div>
                              <img
                                src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-yxde0t5nqy.png"
                                alt="tick"
                                style={{ height: '37px', width: '37px' }}
                              />
                            </div>
                            <div className="p-5 pt-0">
                              <p className="ot-1">Shipping</p>
                              <p className="ot-2 n-marg">May 23, 2021</p>
                            </div>
                          </div>
                        </div>
                        <div className="d-flex">
                          <div className="d-flex flex-column pr-4 align-items-center">
                            <div className="rounded-circle step-block d-none text-white">
                              <Image
                                src={Tick}
                                alt="tick"
                                style={{ height: '7px' }}
                              />
                            </div>
                            <div className="line-1 h-100 d-none"></div>
                          </div>
                          <div className="d-flex p-5 pt-0">
                            <div>
                              <img
                                src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-yqq52nwyx0s.png"
                                alt="tick"
                                style={{ height: '37px', width: '37px' }}
                              />
                            </div>
                            <div className="p-5 pt-0">
                              <p className="ot-1">Delivered</p>
                              <p className="ot-2 n-marg">May 23, 2021</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        {open && (
          <ViewOrder data={orderListData} onClose={() => setOpen(false)} />
        )}
      </div>
    </>
  );
};

export default OrderTracking;
