'use client';

import { useRouter } from 'next/navigation';
import React, { useState } from 'react';

const ViewQuoteControl = (props: any) => {
  const { params } = props;
  const router = useRouter();

  const [open, setOpen] = useState(false);

  return (
    <div className="table-tabs rounded rf-det-container">
      <div className="d-flex justify-content-between detail-top-box">
        <div
          className="d-flex align-items-center cursor-pointer back-arrow-container"
          onClick={() => router.back()}
        >
          <i
            className="fa fa-angle-left back-arrow"
            style={{ fontSize: '25px', marginRight: '10px', color: '010101' }}
            aria-hidden="true"
          ></i>
          <h5 className="back-button m-0">RFQ ID: #XXXXX</h5>
        </div>
        <div className="h-50 d-flex mt-5 mt-sm-0 detail-top-box1">
          <div>
            <button
              onClick={() => router.push('/app/rfq/posted-view-versions')}
              className="btn-internal-1"
              style={{ marginRight: '10px' }}
            >
              View RFQ Versions
            </button>
          </div>
        </div>
      </div>
      <div className="mt-5">
        <div className="">
          <div className="mt-7">
            <div className="container table-list">
              <div className="row">
                <div className="col-lg-7">
                  <div className="w-100">
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mb-3">
                        <div className="col-6">
                          <p className="tit-8">Quote ID</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7"># xxxxx</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mb-3">
                        <div className="col-6">
                          <p className="tit-8">RFQ ID</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7"># xxxxx</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mb-3">
                        <div className="col-6">
                          <p className="tit-8">Product Name</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">Dragon Fruits</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mb-3">
                        <div className="col-6">
                          <p className="tit-8">Category</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">Fruits</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mb-3">
                        <div className="col-6">
                          <p className="tit-8">Sub Category</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">Seasonal Fruits</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mb-3">
                        <div className="col-6">
                          <p className="tit-8">HS Code</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">123456789</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mb-3">
                        <div className="col-6">
                          <p className="tit-8">Packaging Material By</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">Seller</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mb-3">
                        <div className="col-6">
                          <p className="tit-8">Expected Packaging</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">Plastic Containers</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mb-3">
                        <div className="col-6">
                          <p className="tit-8">Insurance By</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">PPD User</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mb-3">
                        <div className="col-6">
                          <p className="tit-8">Expected Delivery Vehicle</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">Flatbed Truck</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mb-3">
                        <div className="col-6">
                          <p className="tit-8">Expected Start Date</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">10/03/2024</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mb-3">
                        <div className="col-6">
                          <p className="tit-8">Delivery Date</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">13/03/2024</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mb-3">
                        <div className="col-6">
                          <p className="tit-8">Order Quanity</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">10000 Units</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mb-3">
                        <div className="col-6">
                          <p className="tit-8">Payment Terms</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">Installment Payment</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mb-3">
                        <div className="col-6">
                          <p className="tit-8">Payment Method</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">Offline</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mb-3">
                        <div className="col-6">
                          <p className="tit-8">Pickup Location</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">
                            3225 Condlelight Drive, Houston, TX 77063
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mb-3">
                        <div className="col-6">
                          <p className="tit-8">Delivery Location</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">
                            3225 Condlelight Drive, Houston, TX 77063
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mb-3">
                        <div className="col-6">
                          <p className="tit-8">
                            Packing & Processing Charges($)
                          </p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">45.99</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mb-3">
                        <div className="col-6">
                          <p className="tit-8">Distribution Charges ($)</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">124.22</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mb-3">
                        <div className="col-6">
                          <p className="tit-8">Insurance Charges ($)</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">100.00</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mb-3">
                        <div className="col-6">
                          <p className="tit-8">GST Charges ($)</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">20.79</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mb-3">
                        <div className="col-6">
                          <p className="tit-8">Total Amount($)</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">291.00</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mb-3">
                        <div className="col-6">
                          <h2 className="details_title mt-2">
                            Cancellation Charges
                          </h2>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mb-3">
                        <div className="col-6">
                          <p className="tit-8">Before PO Acceptance (%)</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">10</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mb-3">
                        <div className="col-6">
                          <p className="tit-8">Before Packaging Starts (%)</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">25</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mb-3">
                        <div className="col-6">
                          <p className="tit-8">Before Pickup (%)</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">50</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mb-3">
                        <div className="col-6">
                          <p className="tit-8">Before Delivery(%)</p>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">100</p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mb-3">
                        <div className="col-6">
                          <h2 className="details_title mt-2">
                            Other Instruction
                          </h2>
                        </div>
                        <div className="col-6">
                          <p className="tit-7">
                            Lorem ipsum dolor sit amet, consectetur adipiscing
                            elit. Vivamus at arcu dignissim, tempus nulla
                            mollis, suscipit libero.
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex align-items-center info-item1">
                      <div className="row w-100 mb-3">
                        <div className="col-6">
                          <h2 className="details_title mt-2">T&C</h2>
                        </div>
                        <div className="col-6">
                          <div className="view_quote_img">
                            <img
                              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-ydlio9w8d5.png"
                              alt="img"
                            />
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
    </div>
  );
};

export default ViewQuoteControl;
