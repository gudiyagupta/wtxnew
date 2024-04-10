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
              style={{ right: '10px', top: '10px' }}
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
                      <h2 className="sort-title">Payment Method</h2>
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
                            Debit/Credit Card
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
                            Net Banking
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
                            Wallets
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
                            Offline
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6 col-lg-6">
                    <h2 className="sort-title">Payment Mode Date</h2>
                    <div className="d-flex flex-column">
                      <div className="form-check form-check-inline freight-check1 mb-2 mt-2">
                        <input
                          className="form-check-input"
                          type="radio"
                          name="representative_yes"
                          // checked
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
                          style={{ marginTop: '2px' }}
                        >
                          This Week
                        </label>
                      </div>
                      <div className="form-check form-check-inline freight-check1 mb-2">
                        <input
                          className="form-check-input"
                          type="radio"
                          name="representative_yes"
                          // checked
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
                          style={{ marginTop: '2px' }}
                        >
                          Next Week
                        </label>
                      </div>
                      <div className="form-check form-check-inline freight-check1 mb-2">
                        <input
                          className="form-check-input"
                          type="radio"
                          name="representative_yes"
                          // checked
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
                          style={{ marginTop: '2px' }}
                        >
                          This Month
                        </label>
                      </div>
                      <div className="form-check form-check-inline freight-check1 mb-2">
                        <input
                          className="form-check-input"
                          type="radio"
                          name="representative_yes"
                          checked={true}
                          id="inlineRadio1"
                          value="Yes"
                          // onChange={(e) => {
                          //   setFieldValue('representative_yes', 'True');
                          //   setFieldValue('representative_no', 'False');
                          //   setPersonal(true);
                          // }}
                        />
                        <label
                          className="form-check-label-1 fw-bold"
                          htmlFor="inlineRadio1"
                          style={{ marginTop: '2px' }}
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
                <div className="row" style={{ paddingBottom: '20px' }}>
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
                            Oldest To Latset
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
                </div>
              </div>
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
