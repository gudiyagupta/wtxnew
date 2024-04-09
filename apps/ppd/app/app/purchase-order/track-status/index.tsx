'use client';
import React from 'react';
import { useRouter } from 'next/navigation';
import Tick from '../../../../assets/tick.png';
import Pending from '../../../../assets/pending.png';
import Image from 'next/image';

const TrackStatus = () => {
  const router = useRouter();

  return (
    <div className="table-tabs rounded rf-det-container position-relative mb-3">
      <div className="d-flex justify-content-between detail-top-box2 ">
        <div
          className="d-flex align-items-center cursor-pointer back-arrow-container"
          onClick={() => router.back()}
        >
          <i
            className="fa fa-angle-left back-arrow"
            style={{ fontSize: '25px', marginRight: '10px', color: '010101' }}
            aria-hidden="true"
          ></i>
          <h5 className="back-button m-0">Track Status</h5>
        </div>
        <button
          type="submit"
          className="btn-absol"
          style={{ background: '#183B59' }}
        >
          Cancel Order
        </button>
      </div>
      <div className="row ">
        <div className="col-xl-12 col-12 mb-5">
          <div className="h-100">
            <div className="p-0 p-md-5 p-sm-5 p-xs-5 pt-2">
              <div className="order-body-container">
                <div className="d-block d-sm-block m-stepper">
                  <div className="stepper d-flex flex-column mt-10 ml-2">
                    <div className="d-flex">
                      <div className="d-flex flex-column pr-4 align-items-center">
                        <div className="rounded-circle step-block text-white">
                          <Image
                            src={Tick}
                            alt="tick"
                            style={{ height: '28px', width: '28px' }}
                          />
                        </div>
                        <div className="line h-100"></div>
                      </div>
                      <div className="d-flex p-5 pt-0">
                        <div className="p-5 pt-0">
                          <p className="ot-1 fw-bold fs-5">Order Status Name</p>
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
                            style={{ height: '28px', width: '28px' }}
                          />
                        </div>
                        <div className="line h-100"></div>
                      </div>
                      <div className="d-flex p-5 pt-0">
                        <div className="p-5 pt-0">
                          <p className="ot-1 fw-bold fs-5">Order Status Name</p>
                          <p className="ot-2 n-marg">May 23, 2021</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex">
                      <div className="d-flex flex-column pr-4 align-items-center">
                        <div className="rounded-circle step-block-1 text-white">
                          <Image
                            src={Tick}
                            alt="tick"
                            style={{ height: '28px', width: '28px' }}
                          />
                        </div>
                        <div className="line h-100"></div>
                      </div>
                      <div className="d-flex p-5 pt-0">
                        <div className="p-5 pt-0">
                          <p className="ot-1 fw-bold fs-5">Order Status Name</p>
                          <p className="ot-2 n-marg">May 23, 2021</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex">
                      <div className="d-flex flex-column pr-4 align-items-center">
                        <div className="rounded-circle step-block text-white">
                          <Image
                            src={Pending}
                            alt="tick"
                            style={{ height: '28px', width: '28px' }}
                          />
                        </div>
                        <div className="line-1 h-100"></div>
                      </div>
                      <div className="d-flex p-5 pt-0">
                        <div className="p-5 pt-0">
                          <p className="ot-1 fw-bold fs-5">Order Status Name</p>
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
                            style={{ height: '28px', width: '28px' }}
                          />
                        </div>
                        <div className="line-1 h-100 d-none"></div>
                      </div>
                      <div className="d-flex p-5 pt-0">
                        <div className="p-5 pt-0 ps-9">
                          <p className="ot-1 fw-bold fs-5">Order Status Name</p>
                          <p className="ot-2 n-marg">May 23, 2021</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrackStatus;
