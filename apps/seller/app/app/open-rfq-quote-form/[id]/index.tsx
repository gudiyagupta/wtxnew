'use client';

import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import backButton from '../../../../assets/Chevron-left.png';
import dropdown from '../../../../assets/dropdown.png';
import article from '../../../../assets/article.png';
import galleryBlack from '../../../../assets/galleryBlack.png';
import pdfPic from '../../../../assets/picture_as_pdf.png';
import download from '../../../../assets/Download.png';
import library_books from '../../../../assets/library_books.png';
import trash from '../../../../assets/trash.png';

const RfqOpenSendQuote = (props: any) => {
  const { params } = props;

  const [furtherNegotiation, setFurtherNegotiation] = useState('');

  const [packages, setPackages] = useState([
    {
      id: 1,
      dimension: { length: '', width: '', height: '' },
      weight: '',
      numberOfBoxes: '',
    },
  ]);

  const addPackage = () => {
    const newPackage = {
      id: packages.length + 1,
      dimension: { length: '', width: '', height: '' },
      weight: '',
      numberOfBoxes: '',
    };
    setPackages([...packages, newPackage]);
  };

  const removePackage = (index: any) => {
    const updatedPackages = packages.filter((_, i) => i !== index);
    setPackages(updatedPackages);
  };

  const handleFurtherNegotiationChange = (e: any) => {
    setFurtherNegotiation(e.target.value);
  };

  const router = useRouter();

  return (
    <section className="">
      <div className="container">
        <div className="row">
          <div className="col-12 col-md-12 col-lg-12">
            <div className="card mt-3">
              <div className="card_header">
                <div className="profile_header">
                  <div className="d-flex align-items-center">
                    <img
                      src={backButton.src}
                      alt="close"
                      className="cursor-pointer"
                      onClick={() => router.back()}
                    />
                    <h5 className="my-3" id="exampleModalLongTitle">
                      Open RFQ
                    </h5>
                  </div>
                </div>
                <form>
                  <div className="row mb-3">
                    <div className="mt-2">
                      <h3 className="mb-2 mt-4">RFQ Details</h3>

                      <div className="row">
                        <div className="col-12 col-md-6 col-lg-5">
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8"> RFQ ID</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-2-a"># XXXXX</p>
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8"> Quote ID</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-2-a"># XXXXX</p>
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8">Product Name</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-2-a">Dragon Fruits</p>
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8">RFQ Raised Date</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-2-a">10/10/2024 12:12:15</p>
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8">Qty for quote</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-1">25kg</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="row">
                        <h5 className="mb-2 mt-4">
                          Additional Notes by Seller
                        </h5>
                        <div className="col-md-12">
                          <p className="tit-2-a">
                            Lorem ipsum dolor sit amet, consectetur adipisicing
                            elit, sed do eiusmod tempor incididunt ut labore et
                            dolore magna aliqua. Ut enim ad minim veniam, quis
                            nostrud exercitation ullamco laboris nisi ut aliquip
                            ex ea commodo consequat. Duis aute irure dolor in
                            reprehenderit in voluptate velit esse cillum dolore
                            eu fugiat nulla pariatur. Excepteur sint occaecat
                            cupidatat non proident, sunt in culpa qui ofcia
                            deserunt mollit anim
                          </p>
                        </div>
                        <div className="rfq_attachents">
                          <p className="tit-7 ms-0">Attachments</p>
                          <div className="col-lg-3 col-md-4 d-flex mt-2 justify-content-between col-9">
                            <img
                              src={galleryBlack.src}
                              className="rfq_images"
                              alt="gallery"
                            />
                            <p className="mb-0 me-8 product_info">
                              Product Image
                            </p>
                            <img
                              src={download.src}
                              className="rfq_images"
                              alt="gallery"
                            />
                          </div>
                          <div className="col-lg-3 col-md-4 d-flex mt-2 justify-content-between col-9">
                            <img
                              src={article.src}
                              className="rfq_images"
                              alt="gallery"
                            />
                            <p className="mb-0 me-8 product_info">
                              Product Image
                            </p>
                            <img
                              src={download.src}
                              className="rfq_images"
                              alt="gallery"
                            />
                          </div>
                          <div className="col-lg-3 col-md-4 d-flex mt-2 justify-content-between col-9">
                            <img
                              src={pdfPic.src}
                              className="rfq_images"
                              alt="gallery"
                            />
                            <p className="mb-0 me-8 product_info">
                              Product Image
                            </p>
                            <img
                              src={download.src}
                              className="rfq_images"
                              alt="gallery"
                            />
                          </div>
                        </div>
                      </div>
                      <h3 className="mb-2 mt-4">User Details</h3>
                      <div className="row">
                        <div className="col-12 col-md-6 col-lg-5">
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8">Full Name</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-2-a">John Doe</p>
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8">Business Name</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-2-a">Century Agro Pvt. Ltd</p>
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8">Joined WorldTradeX</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-2-a">2024</p>
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8">Delivery Address</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-2-a">
                                Address line 1, Address line 2, Country, State,
                                City , Zipcode
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="col-12 col-md-6 col-lg-5">
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8">Business Contact No.</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-2-a">+91 **********</p>
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8">Business Type</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-2-a">Reseller</p>
                            </div>
                          </div>
                          <div className="row">
                            <div className="col-md-6 col-6">
                              <p className="tit-8">Avg orders/year</p>
                            </div>
                            <div className="col-md-6 col-6">
                              <p className="tit-2-a">25</p>
                            </div>
                          </div>
                        </div>
                      </div>
                      <h3 className="mb-2 mt-4">Enter details for Quote</h3>
                      <div className="row">
                        <div className="col-12 col-md-6 col-lg-5 mt-3">
                          <div className="row mb-2">
                            <div className="col-md-12">
                              <label className="tit-2-a">Select Product</label>
                              <div className="custom-select-dropdown">
                                <select
                                  className="form-control"
                                  name="country"
                                  required
                                >
                                  <option value="">Select</option>
                                  <option value="">Select 1</option>
                                </select>
                                <img
                                  src={dropdown.src}
                                  className="dropdown-icon"
                                  alt="dropdown"
                                />
                              </div>
                            </div>
                          </div>
                          <div className="row mb-2">
                            <div className="col-md-12">
                              <label className="tit-2-a">Category</label>
                              <input
                                type="text"
                                id="description"
                                className="form-control custom-input"
                                name="description"
                              />
                            </div>
                          </div>
                          <div className="row mb-2">
                            <div className="col-md-12">
                              <label className="tit-2-a">
                                Product Quote Price ($)
                              </label>
                              <input
                                type="text"
                                id="description"
                                className="form-control custom-input"
                                name="description"
                              />
                            </div>
                          </div>
                          <div className="row mb-2">
                            <div className="col-md-12">
                              <label className="tit-2-a">
                                Estimated Preparation Time (Days)
                              </label>
                              <input
                                type="text"
                                id="description"
                                className="form-control custom-input"
                                name="description"
                              />
                            </div>
                          </div>
                          <div className="row mb-2">
                            <div className="col-md-12">
                              <label className="tit-2-a">HSN Code</label>
                              <input
                                type="text"
                                id="description"
                                className="form-control custom-input"
                                name="description"
                              />
                            </div>
                          </div>
                          <div className="row mb-2">
                            <div className="col-md-12">
                              <label className="tit-2-a">Sub-Category</label>
                              <input
                                type="text"
                                id="description"
                                className="form-control custom-input"
                                name="description"
                              />
                            </div>
                          </div>
                          <div className="row mb-2">
                            <div className="col-md-12">
                              <label className="tit-2-a">
                                {' '}
                                Overall Estimated Invoice amount ($)
                              </label>
                              <input
                                type="text"
                                id="description"
                                className="form-control custom-input"
                                name="description"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                      <h3 className="mb-2 mt-4">Pickup Address</h3>
                      <div className="row">
                        <div className="col-12 col-md-6 col-lg-5 mt-3">
                          <div className="row mb-2">
                            <div className="col-md-12">
                              <input
                                type="text"
                                id="description"
                                className="form-control custom-input"
                                name="description"
                                value="Address Line 1"
                              />
                              <input
                                type="text"
                                id="description"
                                className="form-control custom-input mt-3"
                                name="description"
                                value="Country"
                              />
                              <input
                                type="text"
                                id="description"
                                className="form-control custom-input mt-3"
                                value="City"
                              />
                              <input
                                type="text"
                                id="description"
                                className="form-control custom-input mt-3"
                                value="Address Line 2"
                              />
                              <input
                                type="text"
                                id="description"
                                className="form-control custom-input mt-3"
                                name="description"
                                value="State"
                              />
                              <input
                                type="text"
                                id="description"
                                className="form-control custom-input mt-3"
                                name="description"
                                value="Zip Code"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="row">
                        <div className="col-12 col-md-6 col-lg-12 mt-3">
                          <div className="row mb-2">
                            <div className="col-md-12">
                              <h5 className="mt-5">Package dimension/weight</h5>
                              {packages.map((packageItem, index) => (
                                <>
                                  <div className="row align-items-center mb-3 dimensions_section">
                                    <div className="col-12 col-sm-12 col-lg-12 mt-3">
                                      <div className="row mb-2">
                                        <div className="col-sm-12">
                                          <h5 className="mt-5">
                                            Package Dimension/Weight
                                          </h5>

                                          <div className="row align-items-center mb-3 dimensions_section position-relative">
                                            <div className="col-md-6">
                                              <label
                                                htmlFor="dimension"
                                                className="py-2"
                                              >
                                                Dimension (L x W x H Per Box)
                                              </label>
                                              <div className="d-flex ">
                                                <div className="d-flex align-items-center input-group me-1">
                                                  <label
                                                    htmlFor="length"
                                                    className="me-2"
                                                  >
                                                    L
                                                  </label>
                                                  <input
                                                    type="text"
                                                    id="length"
                                                    className="form-control "
                                                    placeholder="L"
                                                  />
                                                </div>
                                                <div className="d-flex align-items-center input-group me-1">
                                                  <label
                                                    htmlFor="width"
                                                    className="me-2"
                                                  >
                                                    W
                                                  </label>
                                                  <input
                                                    type="text"
                                                    id="width"
                                                    className="form-control"
                                                    placeholder=""
                                                  />
                                                </div>
                                                <div className="d-flex align-items-center input-group me-1">
                                                  <label
                                                    htmlFor="height"
                                                    className="me-2"
                                                  >
                                                    H
                                                  </label>
                                                  <input
                                                    type="text"
                                                    id="height"
                                                    className="form-control"
                                                    placeholder="H"
                                                  />
                                                </div>
                                                <select
                                                  className="input-group-text"
                                                  id="lengthUnit"
                                                >
                                                  <option
                                                    value="cm"
                                                    className="text-start"
                                                  >
                                                    CM
                                                  </option>
                                                  <option
                                                    value="in"
                                                    className="text-start"
                                                  >
                                                    IN
                                                  </option>
                                                </select>
                                              </div>
                                            </div>
                                            <div className="col-md-5 d-flex justify-items-evenly">
                                              <div className="col-lg-6 mb-md-0 mb-2 d-flex flex-column justify-content-between  text-start me-2">
                                                <label
                                                  htmlFor="weight-div"
                                                  className="py-2"
                                                >
                                                  Weight (Per Box)
                                                </label>
                                                <div
                                                  id="weight-div"
                                                  className="d-flex flex-row"
                                                >
                                                  <input
                                                    type="text"
                                                    id="weight"
                                                    className="form-control me-2 w-50"
                                                    placeholder=""
                                                  />
                                                  <select
                                                    className="input-group-text w-50"
                                                    id="weightUnit"
                                                  >
                                                    <option
                                                      value="kg"
                                                      className="text-start"
                                                    >
                                                      KG
                                                    </option>
                                                    <option
                                                      value="lbs"
                                                      className="text-start"
                                                    >
                                                      LBS
                                                    </option>
                                                    <option
                                                      value="pounds"
                                                      className="text-start"
                                                    >
                                                      Pounds
                                                    </option>
                                                  </select>
                                                </div>
                                              </div>
                                              <div className="col-lg-6">
                                                <label
                                                  htmlFor="boxes"
                                                  className="py-2"
                                                >
                                                  # of Boxes
                                                </label>
                                                <input
                                                  type="number"
                                                  id="boxes"
                                                  className="form-control"
                                                />
                                              </div>
                                            </div>
                                            {/* Put delete and other icon here...  */}
                                            {/* This one is for smaller devices... */}
                                            <div className="col-md-1 d-flex position-absolute d-md-none top-0 end-0">
                                              <img src={library_books.src} />
                                              <img
                                                src={trash.src}
                                                onClick={() =>
                                                  removePackage(index)
                                                }
                                              />
                                            </div>
                                            {/* This one is for bigger screens... */}
                                            <div className="col-md-1 mt-4 d-none d-md-flex align-items-md-end align-self-end">
                                              <img src={library_books.src} />
                                              <img
                                                src={trash.src}
                                                onClick={() =>
                                                  removePackage(index)
                                                }
                                              />
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </>
                              ))}
                              <div
                                className="d-flex my-4 tit-11 cursor-pointer"
                                onClick={() => addPackage()}
                              >
                                <i className="bi bi-plus mx-2 add_package_icon"></i>
                                <p className="mb-0 mt-1">
                                  {' '}
                                  Add another package
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="row">
                        <h5 className="mb-2 mt-4">Additional Notes</h5>
                        <div className="col-md-12">
                          <div className="notes_descp">
                            <p className="tit-2-a">
                              Lorem ipsum dolor sit amet, consectetur
                              adipisicing elit, sed do eiusmod tempor incididunt
                              ut labore et dolore magna aliqua. Ut enim ad minim
                              veniam, quis nostrud exercitation ullamco laboris
                              nisi ut aliquip ex ea commodo consequat. Duis aute
                              irure dolor in reprehenderit in voluptate velit
                              esse cillum dolore eu fugiat nulla pariatur.
                              Excepteur sint occaecat cupidatat non proident,
                              sunt in culpa qui ofcia deserunt mollit anim
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="row">
                        <h5 className="mb-2 mt-4">
                          {' '}
                          Further Negotiation Possible
                        </h5>
                        <div className="col-12">
                          <div className="col-md-3 mt-3">
                            <label>
                              <input
                                type="radio"
                                value="Yes"
                                checked={furtherNegotiation === 'Yes'}
                                onChange={handleFurtherNegotiationChange}
                                className="mx-1"
                              />
                              Yes
                            </label>
                            <label className="ms-10">
                              <input
                                type="radio"
                                value="No"
                                checked={furtherNegotiation === 'No'}
                                onChange={handleFurtherNegotiationChange}
                                className="mx-1"
                              />
                              No
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="row mt-8 mb-15 submit_quote_btn">
                      <div className="col-12 col-12 p-0">
                        <button className="btn-submit">Submit Quote</button>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default RfqOpenSendQuote;
