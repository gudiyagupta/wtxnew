'use client';

import { useRouter } from 'next/navigation';
import React from 'react';

// Static imports
import 'react-datepicker/dist/react-datepicker.css';
import dropdown from '../../../../../assets/dropdown.png';

const ViewAcceptedDetails = (props: any) => {
  const router = useRouter();
  const values = {
    length: '12',
    width: '22',
    height: '55',
    unit: 'CM',
    weight: '12',
    weight_unit: 'KG',
    no_of_box: '2',
  };
  return (
    <div className="table-tabs rounded rf-det-container position-relative mt-2">
      <div className="d-flex justify-content-between detail-top-box2 ms-2">
        <div
          className="d-flex align-items-center cursor-pointer back-arrow-container"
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
        <div>
          <h2 className="table-title1 mt-2 mb-5 text-center font-size-24">
            Purchase Order
          </h2>
          <img
            src="https://wtx101702-prod.s3.us-east-1.amazonaws.com/public/WTX-y32xgqbkemr.png"
            alt="product"
            className="purchase-order-img"
          />
        </div>
        <div className="container max-width-none">
          <div className="row">
            <div className="col-lg-4">
              <div className="w-100">
                <h2 className="table-title1 mt-n-15 mt-5 p-0">
                  Purchase Order
                </h2>
                <div className="d-flex align-items-center info-item1">
                  <div className="row w-100">
                    <div className="col-4">
                      <p className="tit-8">PO ID</p>
                    </div>
                    <div className="col-8">
                      <p className="tit-7"># xxxxx</p>
                    </div>
                  </div>
                </div>
                <div className="d-flex align-items-center info-item1">
                  <div className="row w-100">
                    <div className="col-4">
                      <p className="tit-8">PO Date</p>
                    </div>
                    <div className="col-8">
                      <p className="tit-7">dd/mm/yyyy</p>
                    </div>
                  </div>
                </div>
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
                      <p className="tit-8">Quote ID</p>
                    </div>
                    <div className="col-8">
                      <p className="tit-7"># xxxxx</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-lg-4">
              <div className="mt-n-15">
                <h2 className="table-title1 mt-5 p-0">To</h2>
                <p className="tit-7 m-0">PPD Business Name</p>
                <p className="tit-7 m-0 mb-3 mt-1">
                  3269 Evergreen Lane, South Gate, CA, USA 90280
                </p>
              </div>
              <div className="w-100">
                <div className="d-flex align-items-center info-item1">
                  <div className="row w-100">
                    <div className="col-4">
                      <p className="tit-8">Phone Number</p>
                    </div>
                    <div className="col-8">
                      <p className="tit-7">+1 760-899-8229</p>
                    </div>
                  </div>
                </div>
                <div className="d-flex align-items-center info-item1">
                  <div className="row w-100">
                    <div className="col-4">
                      <p className="tit-8">Email Address</p>
                    </div>
                    <div className="col-8">
                      <p className="tit-7">lacey.w@gmail.com</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-lg-4">
              <div className="mt-n-15">
                <h2 className="table-title1 mt-5 p-0">From</h2>
                <p className="tit-7 m-0">Buyer Name</p>
                <p className="tit-7 m-0 mb-3 mt-1">
                  4458 Pratt Avenue, Portland, WA 97232
                </p>
              </div>
              <div className="w-100">
                <div className="d-flex align-items-center info-item1">
                  <div className="row w-100">
                    <div className="col-4">
                      <p className="tit-8">Phone Number</p>
                    </div>
                    <div className="col-8">
                      <p className="tit-7">+1 360-909-9355</p>
                    </div>
                  </div>
                </div>
                <div className="d-flex align-items-center info-item1">
                  <div className="row w-100">
                    <div className="col-4">
                      <p className="tit-8">Email Address</p>
                    </div>
                    <div className="col-8">
                      <p className="tit-7">willie.s@gmail.com</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="container max-width-none mt-5">
          <div className="row">
            <div className="col-xl-2-3 p-0 m-0">
              <div className="">
                <h2 className="table-title1 mt-5 p-0">Sr. No</h2>
                <p className="tit-8 m-0">01</p>
              </div>
            </div>
            <div className="col-xl-2-3 p-0 m-0">
              <div className="">
                <h2 className="table-title1 mt-5 p-0">Product ID</h2>
                <p className="tit-8 m-0">WTXFP0134</p>
              </div>
            </div>
            <div className="col-xl-2-3 p-0 m-0">
              <div className="">
                <h2 className="table-title1 mt-5 p-0">Product Name</h2>
                <p className="tit-8 m-0">Dragon Fruits</p>
              </div>
            </div>
            <div className="col-xl-2-3 p-0 m-0">
              <div className="">
                <h2 className="table-title1 mt-5 p-0">HSN Code</h2>
                <p className="tit-8 m-0">123456789</p>
              </div>
            </div>
            <div className="col-xl-2-3 p-0 m-0">
              <div className="">
                <h2 className="table-title1 mt-5 p-0">QTY</h2>
                <p className="tit-8 m-0">50 Boxes</p>
              </div>
            </div>
          </div>
        </div>
        <div className="container max-width-none mt-5">
          <div className="row">
            <div className="col-12">
              <h2 className="table-title1 mt-5 p-0 mt-n-15">Billing Details</h2>
              <div className="d-flex align-items-center info-item1">
                <div className="row w-100">
                  <div className="col-6">
                    <p className="tit-8">Overall Amount Paid*:</p>
                  </div>
                  <div className="col-6">
                    <p className="tit-7 d-flex justify-content-end">983.28</p>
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
                      Nine Hundred and Eighty Three Dollars And Twenty Eight
                      Cents only
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="container max-width-none">
          <div className="row">
            <div className="col-lg-4">
              <div className="w-100">
                <h2 className="table-title1 mt-n-15 mt-5 p-0">
                  Payment Details
                </h2>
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
                      <p className="tit-7">Online</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-lg-4">
              <div className="mt-n-15">
                <h2 className="table-title1 mt-5 p-0">Pickup Details</h2>
              </div>
              <div className="w-100">
                <div className="d-flex align-items-center info-item1">
                  <div className="row w-100">
                    <div className="col-4">
                      <p className="tit-8">Seller Name</p>
                    </div>
                    <div className="col-8">
                      <p className="tit-7">Willie G. Schneider</p>
                    </div>
                  </div>
                </div>
                <p className="tit-7 mt-n-15 mt-1">
                  3225 Candlelight Drive Houston, TX 77063
                </p>
                <div className="d-flex align-items-center info-item1">
                  <div className="row w-100">
                    <div className="col-4">
                      <p className="tit-8">Phone Number</p>
                    </div>
                    <div className="col-8">
                      <p className="tit-7">+1 360-909-9355</p>
                    </div>
                  </div>
                </div>
                <div className="d-flex align-items-center info-item1">
                  <div className="row w-100">
                    <div className="col-4">
                      <p className="tit-8">Ready for Pickup Date</p>
                    </div>
                    <div className="col-8">
                      <p className="tit-7">04/04/2024</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="mb-3">
          <label htmlFor="textarea-input" className="form-big-label mb-3">
            Pickup Package Dimension/Weight
          </label>
          {[0, 1, 2].map((item: any) => (
            <div key={item} className="container p-0 m-0 mt-2">
              <div className="row p-0 m-0">
                <div className="col-12 col-sm-6 m-0 p-0">
                  <label className="form-label-custom" htmlFor="name">
                    <span className="form-label-custom">
                      Dimension (L x W x H Per Box)
                    </span>
                    {/* <span className="form-label-required">*</span> */}
                  </label>
                  <div className="d-flex align-items-center">
                    <span className="form-label-custom me-2">L</span>
                    <input
                      type="text"
                      id="quantity"
                      disabled
                      className="form-control custom-input w-50 me-2"
                      name="length"
                      // onChange={handleChange}
                      value={values.length}
                      required
                    />
                    <span className="form-label-custom me-2">W</span>
                    <input
                      type="text"
                      id="quantity"
                      disabled
                      className="form-control custom-input w-50 me-2"
                      name="width"
                      // onChange={handleChange}
                      value={values.width}
                      required
                    />
                    <span className="form-label-custom me-2">H</span>
                    <input
                      type="text"
                      id="quantity"
                      disabled
                      className="form-control custom-input w-50 me-2"
                      name="height"
                      // onChange={handleChange}
                      value={values.height}
                      required
                    />
                    <div className="custom-select-dropdown w-50">
                      <select
                        className="form-control"
                        name="unit"
                        // onChange={handleChange}
                        value={values.unit}
                        required
                        disabled
                      >
                        <option value="CM">CM</option>
                      </select>
                      <img
                        src={dropdown.src}
                        className="dropdown-icon"
                        alt="dropdown"
                      />
                    </div>
                  </div>
                </div>
                <div className="col-12 col-sm-3 p-0 m-0 mt-2 mt-sm-0">
                  <label className="form-label-custom" htmlFor="name">
                    <span className="form-label-custom">Weight(Per Box)</span>
                    {/* <span className="form-label-required">*</span> */}
                  </label>
                  <div className="d-flex align-items-center">
                    <input
                      type="text"
                      id="quantity"
                      disabled
                      className="form-control custom-input w-50 ms-2 me-2"
                      name="weight"
                      // onChange={handleChange}
                      value={values.weight}
                      required
                    />
                    <div className="custom-select-dropdown w-50">
                      <select
                        className="form-control"
                        name="weight_unit"
                        // onChange={handleChange}
                        value={values.weight_unit}
                        required
                        disabled
                      >
                        <option value="KG">KG</option>
                      </select>
                      <img
                        src={dropdown.src}
                        className="dropdown-icon"
                        alt="dropdown"
                      />
                    </div>
                  </div>
                </div>
                <div className="col-12 col-sm-2 p-0 m-0 mt-2 mt-sm-0">
                  <label className="form-label-custom" htmlFor="name">
                    <span className="form-label-custom"># of Boxes</span>
                    {/* <span className="form-label-required">*</span> */}
                  </label>
                  <input
                    type="text"
                    id="quantity"
                    disabled
                    className="form-control custom-input w-50 ms-2"
                    name="no_of_box"
                    // onChange={handleChange}
                    value={values.no_of_box}
                    required
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="container max-width-none">
          <div className="row">
            <h2 className="table-title1 mt-5 p-0">
              Packaging Requirements and Additional Notes:
            </h2>
            <p className="tit-8 mt-n-15 mt-3">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus
              at arcu dignissim, tempus nulla mollis, suscipit libero. Aliquam
              ipsum neque, vehicula id purus ut, vehicula porttitor eros. Nunc
              at sem sit amet enim hendrerit mattis. Sed sit amet maximus nibh.
              Ut tempor urna at condimentum, at accumsan erat mollis. Nunc
              porta, sem non sodales iaculis, est felis tempus augue, eu sodales
              mi arcu quis arcu. Integer ut magna sit amet urna aliquam
              lobortis. Vivamus sed sapien a mi tincidunt auctor. Aliquam
              laoreet massa nec nibh euismod, ut ultrices dolor lacinia. Lorem
              ipsum dolor sit amet, consectetur adipiscing elit. Vivamus at arcu
              dignissim, tempus nulla mollis, suscipit libero. Aliquam ipsum
              neque, vehicula id purus ut, vehicula porttitor eros. Nunc at sem
              sit amet enim hendrerit mattis. Sed sit amet maximus nibh. Ut
              tempor urna at condimentum, at accumsan erat mollis. Nunc porta,
              sem non sodales iaculis, est felis tempus augue, eu sodales mi
              arcu quis arcu. Integer ut magna sit amet urna aliquam lobortis.
              Vivamus sed sapien a mi tincidunt auctor. Aliquam laoreet massa
              nec nibh euismod,
            </p>
          </div>
        </div>
        <div className="container max-width-none">
          <div className="row">
            <div className="col-lg-4">
              <div className="w-100">
                <h2 className="table-title1 mt-n-15 mt-5 p-0">
                  Delivery Address 1
                </h2>
                <div className="d-flex align-items-center info-item1">
                  <div className="row w-100">
                    <div className="col-4">
                      <p className="tit-8">Name</p>
                    </div>
                    <div className="col-8">
                      <p className="tit-7">John Smith</p>
                    </div>
                  </div>
                </div>
                <p className="tit-7 mt-n-15 mt-1">
                  3225 Candlelight Drive Houston, TX 77063
                </p>
                <div className="d-flex align-items-center info-item1">
                  <div className="row w-100">
                    <div className="col-4">
                      <p className="tit-8">Phone Number</p>
                    </div>
                    <div className="col-8">
                      <p className="tit-7">+1 360-909-9355</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-lg-4">
              <div className="mt-n-15">
                <h2 className="table-title1 mt-5 p-0">Delivery Address 2</h2>
              </div>
              <div className="w-100">
                <div className="d-flex align-items-center info-item1">
                  <div className="row w-100">
                    <div className="col-4">
                      <p className="tit-8">Name</p>
                    </div>
                    <div className="col-8">
                      <p className="tit-7">John Smith</p>
                    </div>
                  </div>
                </div>
                <p className="tit-7 mt-n-15 mt-1">
                  3225 Candlelight Drive Houston, TX 77063
                </p>
                <div className="d-flex align-items-center info-item1">
                  <div className="row w-100">
                    <div className="col-4">
                      <p className="tit-8">Phone Number</p>
                    </div>
                    <div className="col-8">
                      <p className="tit-7">+1 360-909-9355</p>
                    </div>
                  </div>
                </div>
                <div className="d-flex align-items-center info-item1">
                  <div className="row w-100">
                    <div className="col-4">
                      <p className="tit-8">Ready for Pickup Date</p>
                    </div>
                    <div className="col-8">
                      <p className="tit-7">04/04/2024</p>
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

export default ViewAcceptedDetails;
