import React, { useState } from 'react';
import CloseIcon from '../../assets/Close.png';
import backButton from '../../assets/backButton.png';
import { useRouter } from 'next/navigation';

const ViewRejectedQuote = (props: any) => {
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
    <div>
      <div
        className="modal show d-block"
        style={{ background: ' #00000080' }}
        id="sendQuoteModal"
        role="dialog"
        aria-labelledby="exampleModalCenterTitle"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content position-relative">
            <div className="position-absolute close_icon px-4">
              <img
                src={CloseIcon.src}
                alt="close"
                className="cursor-pointer"
                onClick={props.onClose}
              />
            </div>
            <form>
              <div className="d-flex align-items-center header-modal">
                <img
                  src={backButton.src}
                  alt="close"
                  className="cursor-pointer"
                  onClick={() => router.back()}
                />
                <h4 className="my-3" id="exampleModalLongTitle">
                  Rejected/Cancelled RFQs
                </h4>
              </div>
              <div className="modal-body mt-5">
                <div className="container">
                  <div className="row mb-3">
                    <div className="d-flex justify-content-between">
                      <div className="col-md-2 d-flex justify-content-between">
                        <h6>RFQ ID</h6>
                        <h6>#XXXXX</h6>
                      </div>
                      <div className="col-md-4 d-flex justify-content-between">
                        <h6>Quote Rejected On: </h6>
                        <h6> 10/10/2024 12:12:15</h6>
                      </div>
                    </div>
                    <div className="mt-8">
                      <div className="row">
                        <div className="d-flex">
                          <div className="col-md-2 d-flex justify-content-between">
                            <h6>Quotation ID</h6>
                            <h6>#XXXXX</h6>
                          </div>
                          <div className="col-md-3"></div>
                          <div className="col-md-3 w-auto">
                            <h5 className="text-center">RFQ/Product Details</h5>
                          </div>
                        </div>
                        <div className="col-lg-12">
                          <div className="card">
                            <div className="card-body">
                              <div className="row">
                                <div className="col-md-5">
                                  <div className="row">
                                    <div className="col-md-6">
                                      <p className="tit-2">Product Name</p>
                                    </div>
                                    <div className="col-md-4">
                                      <p>Dragon Fruits</p>
                                    </div>
                                  </div>
                                  <div className="row">
                                    <div className="col-md-6">
                                      <p className="tit-2">Category</p>
                                    </div>
                                    <div className="col-md-4">
                                      <p>Fruits</p>
                                    </div>
                                  </div>
                                  <div className="row">
                                    <div className="col-md-6">
                                      <p className="tit-2">Sub Category</p>
                                    </div>
                                    <div className="col-md-5">
                                      <p>Seasonal Fruits</p>
                                    </div>
                                  </div>
                                  <div className="row">
                                    <div className="col-md-6">
                                      <p className="tit-2">RFQ Raised Date </p>
                                    </div>
                                    <div className="col-md-6">
                                      <p>10/10/2024 12:12:15</p>
                                    </div>
                                  </div>
                                </div>
                                <div className="col-md-2"></div>
                                <div className="col-md-5">
                                  <div className="row">
                                    <div className="col-md-6">
                                      <p className="tit-2">Qty for Quote</p>
                                    </div>
                                    <div className="col-md-4">
                                      <p>25 kg</p>
                                    </div>
                                  </div>
                                  <div className="row">
                                    <div className="col-md-6">
                                      <p className="tit-2">Estimated Price</p>
                                    </div>
                                    <div className="col-md-4">
                                      <p>$ 100</p>
                                    </div>
                                  </div>
                                  <div className="row">
                                    <div className="col-md-6">
                                      <p className="tit-2">HSN Code</p>
                                    </div>
                                    <div className="col-md-4">
                                      <p>123456789</p>
                                    </div>
                                  </div>
                                  <div className="row">
                                    <div className="col-md-6">
                                      <p className="tit-2">
                                        Expected Ready For Pick Up (Days)
                                      </p>
                                    </div>
                                    <div className="col-md-4">
                                      <p>2</p>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              <div className="row">
                                <div className="col-md-12">
                                  <div className="row">
                                    <div className="col-md-3">
                                      <p className="tit-2">
                                        Additional notes by Buyer
                                      </p>
                                    </div>
                                    <div className="col-md-8">
                                      <p>
                                        Lorem ipsum dolor sit amet, consectetur
                                        adipisicing elit, sed do eiusmod tempor
                                        incididunt ut labore et dolore magna
                                        aliqua. Ut enim ad minim veniam, quis
                                        nostrud exercitation ullamco laboris
                                        nisi ut aliquip ex ea commodo consequat.
                                        Duis aute irure dolor in reprehenderit
                                        in voluptate velit esse cillum dolore eu
                                        fugiat nulla pariatur. Excepteur sint
                                        occaecat cupidatat non proident, sunt in
                                        culpa qui ofcia deserunt mollit anim
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <h5 className="text-center mt-2">User Details</h5>
                        <div className="col-lg-12">
                          <div className="card">
                            <div className="card-body">
                              <div className="row">
                                <div className="col-md-5">
                                  {' '}
                                  <div className="row">
                                    <div className="col-md-6">
                                      <p className="tit-2">Full Name</p>
                                    </div>
                                    <div className="col-md-4">
                                      <p>John Doe</p>
                                    </div>
                                  </div>
                                  <div className="row">
                                    <div className="col-md-12">
                                      <div className="row">
                                        <div className="col-md-6">
                                          <p className="tit-2">Business Name</p>
                                        </div>
                                        <div className="col-md-6">
                                          <p>Century Agro Pvt. Ltd</p>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="row">
                                    <div className="col-md-12">
                                      <div className="row">
                                        <div className="col-md-6">
                                          <p className="tit-2">
                                            Joined WorldTradeX{' '}
                                          </p>
                                        </div>
                                        <div className="col-md-4">
                                          <p>2024</p>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <div className="col-md-2"></div>
                                <div className="col-md-5">
                                  {' '}
                                  <div className="row">
                                    <div className="col-md-12">
                                      <div className="row">
                                        <div className="col-md-6">
                                          <p className="tit-2">
                                            Business Contact No
                                          </p>
                                        </div>
                                        <div className="col-md-4">
                                          <p>+91 ********</p>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="row">
                                    <div className="col-md-12">
                                      <div className="row">
                                        <div className="col-md-6">
                                          <p className="tit-2">Business Type</p>
                                        </div>
                                        <div className="col-md-4">
                                          <p>Reseller</p>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="row">
                                    <div className="col-md-12">
                                      <div className="row">
                                        <div className="col-md-6">
                                          <p className="tit-2">
                                            Avg orders/year
                                          </p>
                                        </div>
                                        <div className="col-md-4">
                                          <p>25</p>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <div className="row">
                                <div className="col-md-12">
                                  <div className="row">
                                    <div className="col-md-2">
                                      <p className="tit-2">Delivery Address</p>
                                    </div>
                                    <div className="col-md-6 mx-9">
                                      <p>
                                        Address line 1, Address line 2, Country,
                                        State, City , Zipcode
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        <h5 className="text-center mt-2">
                          Enter Details for Quote
                        </h5>
                        <div className="col-lg-12">
                          <div className="card">
                            <div className="card-body">
                              <div className="row">
                                <div className="col-md-12">
                                  {' '}
                                  <div className="row mb-2">
                                    <div className="col-md-12">
                                      <div className="row">
                                        <div className="col-md-4">
                                          <p className="tit-2">
                                            Product Quote Price ($)
                                          </p>
                                        </div>
                                        <div className="col-md-4">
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
                                  <div className="row mb-2">
                                    <div className="col-md-12">
                                      <div className="row">
                                        <div className="col-md-4">
                                          <p className="tit-2">
                                            Overall Estimated Invoice amount ($)
                                          </p>
                                        </div>
                                        <div className="col-md-4">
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
                                  <div className="row mb-2">
                                    <div className="col-md-12">
                                      <div className="row">
                                        <div className="col-md-4">
                                          <p className="tit-2">
                                            Estimated Preparation Time (Days)
                                          </p>
                                        </div>
                                        <div className="col-md-4">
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
                                </div>
                              </div>
                              <div className="row mb-2">
                                <div className="col-md-12">
                                  <div className="row">
                                    <div className="col-md-4">
                                      <p className="tit-2">Pick Up Address</p>
                                    </div>
                                    <div className="col-md-8">
                                      <div className="row">
                                        <div className="col-md-6">
                                          <input
                                            type="text"
                                            id="description"
                                            className="form-control custom-input"
                                            name="description"
                                            placeholder="Address Line 1"
                                          />
                                        </div>
                                        <div className="col-md-6">
                                          <input
                                            type="text"
                                            id="description"
                                            className="form-control custom-input"
                                            name="description"
                                            placeholder="Address Line 2"
                                          />
                                        </div>
                                        <div className="col-md-6 mt-3">
                                          <input
                                            type="text"
                                            id="description"
                                            className="form-control custom-input"
                                            name="description"
                                            placeholder="Country"
                                          />
                                        </div>
                                        <div className="col-md-6 mt-3">
                                          <input
                                            type="text"
                                            id="description"
                                            className="form-control custom-input"
                                            name="description"
                                            placeholder="State"
                                          />
                                        </div>
                                        <div className="col-md-6 mt-3">
                                          <input
                                            type="text"
                                            id="description"
                                            className="form-control custom-input"
                                            name="description"
                                            placeholder="City"
                                          />
                                        </div>
                                        <div className="col-md-6 mt-3">
                                          <input
                                            type="text"
                                            id="description"
                                            className="form-control custom-input"
                                            name="description"
                                            placeholder="Zip Code"
                                          />
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <h5 className="mt-5">Package dimension/weight</h5>
                              {packages.map((packageItem, index) => (
                                <>
                                  <div className="row align-items-center mb-3">
                                    <div className="col-lg-5">
                                      <label htmlFor="dimension">
                                        <span className="text-danger  mx-2">
                                          *
                                        </span>
                                        Dimension(L x W x H per box)
                                      </label>
                                      <div className="input-group">
                                        <input
                                          type="text"
                                          id="length"
                                          className="form-control"
                                          placeholder="L"
                                        />
                                        <span className="input-group-text bg-gray border-gray">
                                          <i className="bi bi-x text-gray"></i>
                                        </span>
                                        <input
                                          type="text"
                                          id="width"
                                          className="form-control"
                                          placeholder="W"
                                        />
                                        <span className="input-group-text bg-gray border-gray">
                                          <i className="bi bi-x text-gray"></i>
                                        </span>
                                        <input
                                          type="text"
                                          id="height"
                                          className="form-control"
                                          placeholder="H"
                                        />
                                        <select className="form-select">
                                          <option value="cm">cm</option>
                                          <option value="inch">inch</option>
                                        </select>
                                      </div>
                                    </div>
                                    <div className="col-lg-3">
                                      <label htmlFor="weight">
                                        <span className="text-danger  mx-2">
                                          *
                                        </span>
                                        Weight (Per box)
                                      </label>
                                      <div className="input-group">
                                        <input
                                          type="text"
                                          id="length"
                                          className="form-control"
                                          placeholder=""
                                        />
                                        <select className="form-select">
                                          <option value="cm">KG</option>
                                          <option value="inch">inch</option>
                                        </select>
                                      </div>
                                    </div>
                                    <div className="col-lg-2">
                                      <label htmlFor="boxes">
                                        <span className="text-danger  mx-2">
                                          *
                                        </span>
                                        # of Boxes
                                      </label>
                                      <input
                                        type="number"
                                        id="boxes"
                                        className="form-control"
                                      />
                                    </div>
                                    <div className="col-lg-2">
                                      <i
                                        className="bi bi-trash text-danger mx-4"
                                        onClick={() => removePackage(index)}
                                      ></i>
                                      <i className="bi bi-copy"></i>
                                    </div>
                                  </div>
                                </>
                              ))}
                              <div
                                className="d-flex my-4 send_quote_add_package cursor-pointer"
                                onClick={() => addPackage()}
                              >
                                <i className="bi bi-plus mx-2 add_package_icon"></i>
                                <p className="mb-0 mt-1">
                                  {' '}
                                  Add another package
                                </p>
                              </div>
                              <div className="row">
                                <div className="col-md-12">
                                  <div className="row">
                                    <div className="col-md-3">
                                      <p className="tit-2">Additional notes</p>
                                    </div>
                                    <div className="col-md-8 px-4">
                                      <p>
                                        Lorem ipsum dolor sit amet, consectetur
                                        adipisicing elit, sed do eiusmod tempor
                                        incididunt ut labore et dolore magna
                                        aliqua. Ut enim ad minim veniam, quis
                                        nostrud exercitation ullamco laboris
                                        nisi ut aliquip ex ea commodo consequat.
                                        Duis aute irure dolor in reprehenderit
                                        in voluptate velit esse cillum dolore eu
                                        fugiat nulla pariatur. Excepteur sint
                                        occaecat cupidatat non proident, sunt in
                                        culpa qui ofcia deserunt mollit anim
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <div className="row d-flex">
                                <div className="col-md-3">
                                  <label className="tit-2">
                                    Further Negotiation Possible
                                  </label>
                                </div>
                                <div className="col-md-6">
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
                                  <label className="mx-10">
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
                              <div className="row mt-5">
                                <div className="col-md-12">
                                  <div className="row">
                                    <div className="col-md-3">
                                      <p className="text-danger">
                                       Reason for Rejection
                                      </p>
                                    </div>
                                    <div className="col-md-8">
                                      <p className='text-danger'>
                                        Lorem ipsum dolor sit amet, consectetur
                                        adipisicing elit, sed do eiusmod tempor
                                        incididunt ut labore et dolore magna
                                        aliqua. Ut enim ad minim veniam, quis
                                        nostrud exercitation ullamco laboris
                                        nisi ut aliquip ex ea commodo consequat.
                                        Duis aute irure dolor in reprehenderit
                                        in voluptate velit esse cillum dolore eu
                                        fugiat nulla pariatur. Excepteur sint
                                        occaecat cupidatat non proident, sunt in
                                        culpa qui ofcia deserunt mollit anim
                                      </p>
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
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewRejectedQuote;
