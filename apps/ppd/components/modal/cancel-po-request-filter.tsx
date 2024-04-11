import React from 'react';

// Static imports
import CloseIcon from '../../assets/Close.png';

const Filters = (props: any) => {
  return (
    <div>
      <div
        className="modal show d-block"
        style={{ background: ' #00000080' }}
        id="exampleModalCenter"
        role="dialog"
        aria-labelledby="exampleModalCenterTitle"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content position-relative">
            <div
              className="position-absolute"
              style={{ right: '20px', top: '10px' }}
            >
              <img
                src={CloseIcon.src}
                alt="close"
                className="cursor-pointer"
                onClick={props.onClose}
              />
            </div>
            <div className="modal-header">
              <h5 className="modal-header" id="exampleModalLongTitle">
                Filters
              </h5>
            </div>
            <div
              className="modal-body"
              style={{ marginTop: '-20px', padding: '0px 30px' }}
            >
              <div className="container mb-5">
                <div
                  className="row"
                  style={{
                    borderBottom: '1px solid #E0E0E0',
                    paddingBottom: '20px',
                  }}
                >
                  <div className="col-md-6 col-lg-6">
                    <div className="mb-2">
                      <h2 className="sort-title">Sort By</h2>
                      <div className="d-flex flex-column">
                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="representative_yes"
                            checked
                            id="inlineRadio1"
                            value="Yes"
                            // onChange={(e) => {
                            //   setFieldValue('representative_yes', 'True');
                            //   setFieldValue('representative_no', 'False');
                            //   setPersonal(true);
                            // }}
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio1"
                          >
                            Oldest To Latest
                          </label>
                        </div>
                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="representative_yes"
                            checked
                            id="inlineRadio1"
                            value="Yes"
                            // onChange={(e) => {
                            //   setFieldValue('representative_yes', 'True');
                            //   setFieldValue('representative_no', 'False');
                            //   setPersonal(true);
                            // }}
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio1"
                          >
                            Latest To Oldest
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6 col-lg-6">
                    <h2 className="sort-title">Delivery Date</h2>
                    <div className="d-flex flex-column">
                      <div className="form-check form-check-inline mt-2">
                        <input
                          className="form-check-input"
                          type="radio"
                          name="representative_yes"
                          checked
                          id="inlineRadio1"
                          value="Yes"
                          // onChange={(e) => {
                          //   setFieldValue('representative_yes', 'True');
                          //   setFieldValue('representative_no', 'False');
                          //   setPersonal(true);
                          // }}
                        />
                        <label
                          className="form-check-label-1"
                          htmlFor="inlineRadio1"
                        >
                          This Week
                        </label>
                      </div>
                      <div className="form-check form-check-inline mt-2">
                        <input
                          className="form-check-input"
                          type="radio"
                          name="representative_yes"
                          checked
                          id="inlineRadio1"
                          value="Yes"
                          // onChange={(e) => {
                          //   setFieldValue('representative_yes', 'True');
                          //   setFieldValue('representative_no', 'False');
                          //   setPersonal(true);
                          // }}
                        />
                        <label
                          className="form-check-label-1"
                          htmlFor="inlineRadio1"
                        >
                          In Next 2 months
                        </label>
                      </div>
                      <div className="form-check form-check-inline mt-2">
                        <input
                          className="form-check-input"
                          type="radio"
                          name="representative_yes"
                          checked
                          id="inlineRadio1"
                          value="Yes"
                          // onChange={(e) => {
                          //   setFieldValue('representative_yes', 'True');
                          //   setFieldValue('representative_no', 'False');
                          //   setPersonal(true);
                          // }}
                        />
                        <label
                          className="form-check-label-1"
                          htmlFor="inlineRadio1"
                        >
                          In Next 3 months
                        </label>
                      </div>
                      <div className="form-check form-check-inline mt-2 mb-1">
                        <input
                          className="form-check-input"
                          type="radio"
                          name="representative_yes"
                          checked
                          id="inlineRadio1"
                          value="Yes"
                          // onChange={(e) => {
                          //   setFieldValue('representative_yes', 'True');
                          //   setFieldValue('representative_no', 'False');
                          //   setPersonal(true);
                          // }}
                        />
                        <label
                          className="form-check-label-1"
                          htmlFor="inlineRadio1"
                        >
                          Custom
                        </label>
                      </div>
                    </div>
                    <div className="container">
                      <div className="row" style={{ padding: '0 !important' }}>
                        <div className="col-md-6 col-lg-6 p-0">
                          <input
                            type="text"
                            id="applicant_email_address"
                            className="form-control custom-input"
                            name="applicant_email_address"
                            placeholder="Min"
                            // onChange={handleChange}
                            // value={values.applicant_email_address}
                          />
                        </div>
                        <div className="col-md-6 col-lg-6 p-0 p-md-1 pt-1 pt-lg-0 pt-md-0">
                          <input
                            type="text"
                            placeholder="Max"
                            id="applicant_email_address"
                            className="form-control custom-input w-100"
                            name="applicant_email_address"
                            // onChange={handleChange}
                            // value={values.applicant_email_address}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="container">
                <div
                  className="row"
                  style={{
                    borderBottom: '1px solid #E0E0E0',
                    paddingBottom: '20px',
                  }}
                >
                  <div className="col-md-6 col-lg-6">
                    <div className="mb-2">
                      <h2 className="sort-title">Raised By</h2>
                      <div className="d-flex flex-column">
                        <div className="form-check form-check-inline freight-check1 mb-2 mt-2">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            // onChange={() =>
                            //   setFieldValue('truck_freight', !values.truck_freight)
                            // }
                            value=""
                            id="flexCheckChecked"
                            checked={true}
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio1"
                            style={{ marginTop: '2px' }}
                          >
                            Buyer
                          </label>
                        </div>
                        <div className="form-check form-check-inline freight-check1 mb-2">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            // onChange={() =>
                            //   setFieldValue('truck_freight', !values.truck_freight)
                            // }
                            value=""
                            id="flexCheckChecked"
                            checked={true}
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio1"
                            style={{ marginTop: '2px' }}
                          >
                            Seller
                          </label>
                        </div>
                        <div className="form-check form-check-inline freight-check1 mb-2">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            // onChange={() =>
                            //   setFieldValue('truck_freight', !values.truck_freight)
                            // }
                            value=""
                            id="flexCheckChecked"
                            checked={true}
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio1"
                            style={{ marginTop: '2px' }}
                          >
                            Me
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6 col-lg-6">
                    <h2 className="sort-title">Product Category</h2>
                    <div className="d-flex flex-column">
                      <div className="form-check form-check-inline freight-check1 mb-2 mt-2">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          // onChange={() =>
                          //   setFieldValue('truck_freight', !values.truck_freight)
                          // }
                          value=""
                          id="flexCheckChecked"
                          checked={true}
                        />
                        <label
                          className="form-check-label-1"
                          htmlFor="inlineRadio1"
                          style={{ marginTop: '2px' }}
                        >
                          Category Name
                        </label>
                      </div>
                      <div className="form-check form-check-inline freight-check1 mb-2">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          // onChange={() =>
                          //   setFieldValue('truck_freight', !values.truck_freight)
                          // }
                          value=""
                          id="flexCheckChecked"
                          checked={true}
                        />
                        <label
                          className="form-check-label-1"
                          htmlFor="inlineRadio1"
                          style={{ marginTop: '2px' }}
                        >
                          Category Name
                        </label>
                      </div>
                      <div className="form-check form-check-inline freight-check1 mb-2 d-block">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          // onChange={() =>
                          //   setFieldValue('truck_freight', !values.truck_freight)
                          // }
                          value=""
                          id="flexCheckChecked"
                          checked={true}
                        />
                        <label
                          className="form-check-label-1"
                          htmlFor="inlineRadio1"
                          style={{ marginTop: '2px' }}
                        >
                          Category Name
                        </label>
                      </div>
                      <div className="form-check form-check-inline freight-check1 mb-2">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          // onChange={() =>
                          //   setFieldValue('truck_freight', !values.truck_freight)
                          // }
                          value=""
                          id="flexCheckChecked"
                          checked={true}
                        />
                        <label
                          className="form-check-label-1"
                          htmlFor="inlineRadio1"
                          style={{ marginTop: '2px' }}
                        >
                          Category Name
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              {props?.orderStatus && (
                <div className="container">
                  <div className="row" style={{ paddingTop: '20px' }}>
                    <div className="col-md-6 col-lg-6">
                      <div className="mb-2">
                        <h2 className="sort-title">Order Status</h2>
                        <div className="d-flex flex-column">
                          <div className="form-check form-check-inline freight-check1 mb-2 mt-2">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              // onChange={() =>
                              //   setFieldValue('truck_freight', !values.truck_freight)
                              // }
                              value=""
                              id="flexCheckChecked"
                              checked={true}
                            />
                            <label
                              className="form-check-label-1"
                              htmlFor="inlineRadio1"
                              style={{ marginTop: '2px' }}
                            >
                              Status Name
                            </label>
                          </div>
                          <div className="form-check form-check-inline freight-check1 mb-2">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              // onChange={() =>
                              //   setFieldValue('truck_freight', !values.truck_freight)
                              // }
                              value=""
                              id="flexCheckChecked"
                              checked={true}
                            />
                            <label
                              className="form-check-label-1"
                              htmlFor="inlineRadio1"
                              style={{ marginTop: '2px' }}
                            >
                              Status Name
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              <div
                className="w-100 d-flex"
                style={{ justifyContent: 'space-between' }}
              >
                <button
                  type="submit"
                  className="btn-internal-4 mb-8"
                  data-dismiss="modal"
                >
                  Reset
                </button>
                <button
                  type="submit"
                  className="btn-internal-5 mb-8"
                  data-dismiss="modal"
                >
                  Apply
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Filters;
