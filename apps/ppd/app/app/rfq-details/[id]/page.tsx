'use client';

import { useRouter } from 'next/navigation';
import React from 'react';

const RFQDetails = (props: any) => {
  const { params } = props;

  console.log(params, "params")

  const router = useRouter();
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
          <h5 className="back-button m-0">RFQ ID: #xxxxxx</h5>
        </div>
        <div className="h-50 d-flex mt-5 mt-sm-0 detail-top-box1">
          <div>
            <button className="btn-internal-2" style={{ marginRight: '10px' }}>
              Current Bid: 29
            </button>
          </div>
          <div>
            <button className="btn-internal-1" style={{ marginRight: '10px' }} onClick={() => router.push("/app/send-quote")}>
              Send Quote
            </button>
            <button className="btn-internal-1" style={{ marginRight: '10px' }}>
              Message
            </button>
          </div>
        </div>
      </div>
      <div className="mt-5 rfq-details2">
        <div className="">
          <div className="h-100 image-container1 d-flex">
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png"
              alt="product"
            />
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png"
              alt="product"
            />
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png"
              alt="product"
            />
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png"
              alt="product"
            />
            <img
              className="p-image1"
              src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-8hlwhh0lob.png"
              alt="product"
            />
          </div>
          <h2 className="table-title1 mt-2">Details</h2>
          <div className="container">
            <div className="row">
              <div className="col-lg-4">
                <div className="w-100">
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">RFQ ID</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7"># xxxxx</p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Product Name</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">Name of the product</p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Category</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">Plant Seed</p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Sub-Category</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">Flower Seeds</p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Packaging Material By</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">Seller</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-lg-1" />
              <div className="col-lg-4">
                <div className="w-100">
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Expected Packaging</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">Plastic Containers</p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Insurance By</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">By PPD User</p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Payment Terms</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">Installment Payment</p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Payment Method</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">Offline</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-lg-3" />
            </div>
          </div>
          <p className="tit-8 mt-3">Description</p>
          <p className="tit-7-a">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus at
            arcu dignissim, tempus nulla mollis, suscipit libero.
          </p>
          <h2 className="table-title1 mt-4">Delivery Details</h2>
          <div className="container">
            <div className="row">
              <div className="col-lg-4">
                <div className="w-100">
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Delivery Type</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">City to City</p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Pickup Location</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">Pickup Location Address</p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Drop Location</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">Drop Location Address</p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Expected Delivery Vehicle</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">Flatbed Truck</p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Expected Start Date</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">10/01/24</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-lg-1" />
              <div className="col-lg-4">
                <div className="w-100">
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Order Quantity</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">10000 Units</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-lg-3" />
            </div>
          </div>
          <h2 className="table-title1 mt-4">User Details</h2>
          <div className="container">
            <div className="row">
              <div className="col-lg-4">
                <div className="w-100">
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">User Name</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">Century Agro Pvt. Ltd</p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">User Address</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">City Name, State</p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Rating</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">4.2/5</p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Present on platform since</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">2 yrs</p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Avg orders/year</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">25</p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Business Category</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">Raw Seeds</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <h2 className="table-title1 mt-4">Other Details</h2>
          <div className="container">
            <div className="row">
              <div className="col-lg-4">
                <div className="w-100">
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Posted On</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">26/02/2024</p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Quotation Send By</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">02/03/2024</p>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex align-items-center info-item1">
                    <div className="row w-100">
                      <div className="col-4">
                        <p className="tit-8">Expected Budget</p>
                      </div>
                      <div className="col-8">
                        <p className="tit-7">$12,000</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {params?.id === 'cancel' ? (
            <div className="mb-3">
              <h2 className="table-title1 mt-4">Cancellation Reason</h2>
              <p className="tit-8">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus
                at arcu dignissim, tempus nulla mollis, suscipit libero. Aliquam
                ipsum neque, vehicula id purus ut, vehicula porttitor eros. Nunc
                at sem{' '}
              </p>
            </div>
          ) : (
            ''
          )}
        </div>
      </div>
    </div>
  );
};

export default RFQDetails;
