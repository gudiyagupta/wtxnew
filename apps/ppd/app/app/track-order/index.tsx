'use client';
import React from 'react';
import { TableHeader } from '@wtx/shared/ui';
import Tick from '../../../assets/tick.png';
import Pending from '../../../assets/pending.png';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

const TrackOrder = () => {
  const router = useRouter();

  return (
    <div className="container mt-5">
      <div className="row">
        <div className="card">
          <div className="d-flex align-items-center mt-5">
            <button onClick={() => router.back()}>Back</button>
            <h4>Track Order (Page Under Development)</h4>
          </div>
          <TableHeader isCalendar={false} />

          <p className="ot-2" style={{ fontSize: '20px' }}>
            Order Status :<span style={{ color: '#00D07F' }}> Delivered</span>
          </p>
          <p className="ot-1" style={{ fontSize: '16px' }}>
            Estimated Delivery : July 20, 2024
          </p>

          <div className="container mb-1 w-100 track-wrapper">
            <div className="mb-3 mt-7">
              <div className="card-body">
                <div className="steps d-flex flex-wrap flex-sm-nowrap justify-content-between padding-top-2x padding-bottom-1x">
                  <div
                    className="step completed"
                    style={{ marginTop: '1.5em' }}
                  >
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
                    <div className="step-icon-wrap">
                      <div className="step-icon">
                        <Image src={Tick} alt="tick" />
                      </div>
                    </div>
                    <div>
                      <p className="ot-1">Shipping</p>
                      <p className="ot-2">May 23, 2021</p>
                    </div>
                  </div>
                  <div className="step">
                    <div className="step-icon-wrap">
                      {/* <div className="step-icon"> */}
                      <Image src={Tick} alt="tick" />
                      {/* </div> */}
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
                  <Image src={Tick} alt="tick" style={{ height: '7px' }} />
                </div>
                <div className="line h-100"></div>
              </div>
              <div className="d-flex p-5 pt-0">
                <div className="p-5 pt-0">
                  <p className="ot-1">Order Placed</p>
                  <p className="ot-2 n-marg">May 23, 2021</p>
                </div>
              </div>
            </div>
            <div className="d-flex">
              <div className="d-flex flex-column pr-4 align-items-center">
                <div className="rounded-circle step-block text-white">
                  <Image src={Tick} alt="tick" style={{ height: '7px' }} />
                </div>
                <div className="line h-100"></div>
              </div>
              <div className="d-flex p-5 pt-0">
                <div className="p-5 pt-0">
                  <p className="ot-1">In Logistics</p>
                  <p className="ot-2 n-marg">May 23, 2021</p>
                </div>
              </div>
            </div>
            <div className="d-flex">
              <div className="d-flex flex-column pr-4 align-items-center">
                <div className="rounded-circle step-block-1 text-white">
                  <Image src={Pending} alt="tick" style={{ height: '7px' }} />
                </div>
                <div className="line-2 h-100"></div>
              </div>
              <div className="d-flex p-5 pt-0">
                <div className="p-5 pt-0">
                  <p className="ot-1">Order Transit</p>
                  <p className="ot-2 n-marg">May 23, 2021</p>
                </div>
              </div>
            </div>
            <div className="d-flex">
              <div className="d-flex flex-column pr-4 align-items-center">
                <div className="rounded-circle step-block d-none text-white">
                  <Image src={Tick} alt="tick" style={{ height: '7px' }} />
                </div>
                <div className="line-1 h-100"></div>
              </div>
              <div className="d-flex p-5 pt-0">
                <div className="p-5 pt-0">
                  <p className="ot-1">Shipping</p>
                  <p className="ot-2 n-marg">May 23, 2021</p>
                </div>
              </div>
            </div>
            <div className="d-flex">
              <div className="d-flex flex-column pr-4 align-items-center">
                <div className="rounded-circle step-block d-none text-white">
                  <Image src={Tick} alt="tick" style={{ height: '7px' }} />
                </div>
                <div className="line-1 h-100 d-none"></div>
              </div>
              <div className="d-flex p-5 pt-0">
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
  );
};

export default TrackOrder;
