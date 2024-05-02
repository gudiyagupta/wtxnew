import React, { useState } from 'react';
import moment from 'moment';
import DatePicker from 'react-datepicker';

// Static imports
import datePickerImage from '../../assets/datepicker.png';
import CloseIcon from '../../assets/Close.png';
import 'react-datepicker/dist/react-datepicker.css';

const Filters = (props: any) => {
  const [min, setMin] = useState('');
  const [max, setMax] = useState('');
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
        <div
          className="modal-dialog filter-modal modal-dialog-centered"
          role="document"
        >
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
                    paddingBottom: '20px',
                    borderBottom: '1px solid #E0E0E0',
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
                            name="sort_by"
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
                            name="sort_by"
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
                    <div className="mb-2">
                      <h2 className="sort-title">Sent On</h2>
                      <div className="d-flex flex-column">
                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="posted_on"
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
                            Today
                          </label>
                        </div>
                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="posted_on"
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
                            name="posted_on"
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
                            Next Week
                          </label>
                        </div>
                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="posted_on"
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
                        <div className="container">
                          <div
                            className="row"
                            style={{ padding: '0 !important' }}
                          >
                            <div className="col-md-6 col-lg-6 p-0 add-vehicle">
                              <label className="w-100">
                                <DatePicker
                                  showIcon
                                  value={min ? moment(min).format('l') : ''}
                                  placeholderText="From"
                                  maxDate={moment().toDate()}
                                  name="pickup_date"
                                  icon={
                                    <img
                                      src={datePickerImage.src}
                                      alt="datePciker"
                                      className="cursor-pointer"
                                    />
                                  }
                                  onChange={(e: any) => setMin(e)}
                                />
                              </label>
                            </div>
                            <div className="col-md-6 col-lg-6 p-0 p-md-1  add-vehicle pt-1 pt-lg-0 pt-md-0">
                              <label className="w-100">
                                <DatePicker
                                  showIcon
                                  value={max ? moment(max).format('l') : ''}
                                  placeholderText="To"
                                  maxDate={moment().toDate()}
                                  name="pickup_date"
                                  icon={
                                    <img
                                      src={datePickerImage.src}
                                      alt="datePciker"
                                      className="cursor-pointer"
                                    />
                                  }
                                  onChange={(e: any) => setMax(e)}
                                />
                              </label>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="container mb-5">
                <div
                  className="row"
                  style={{
                    paddingBottom: '20px',
                  }}
                >
                  <div className="col-md-6 col-lg-6">
                    <div className="mb-3">
                      <h2 className="sort-title mt-2">
                        Overall Estimated Amount
                      </h2>
                      <div className="d-flex mt-2">
                        <input
                          type="number"
                          id="quantity"
                          placeholder="Min"
                          className="form-control custom-input w-50 me-2"
                          name="max"
                          //   onChange={handleChange}
                          //   value={item.width}
                          required
                        />
                        <input
                          type="number"
                          id="quantity"
                          className="form-control custom-input w-50 me-2"
                          name="min"
                          placeholder="Max"
                          //   onChange={handleChange}
                          //   value={item.width}
                          required
                        />
                      </div>
                    </div>
                    <div className="mb-2">
                      <h2 className="sort-title mt-2">Update Type</h2>
                      <div className="form-check form-check-inline mt-2">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          // onChange={() =>
                          //   setFieldValue('truck_freight', !values.truck_freight)
                          // }
                          value=""
                          id="flexCheckChecked"
                          // checked={true}
                        />
                        <label
                          className="form-check-label-1"
                          htmlFor="inlineRadio1"
                        >
                          New quotes received
                        </label>
                      </div>
                      <div className="form-check form-check-inline mt-2 d-block">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          // onChange={() =>
                          //   setFieldValue('truck_freight', !values.truck_freight)
                          // }
                          value=""
                          id="flexCheckChecked"
                          // checked={true}
                        />
                        <label
                          className="form-check-label-1"
                          htmlFor="inlineRadio1"
                        >
                          All
                        </label>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6 col-lg-6">
                    <div className="mb-2">
                      <h2 className="sort-title">Seller Reviews</h2>
                      <div className="d-flex flex-column">
                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="ratings"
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
                            All
                          </label>
                        </div>
                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="ratings"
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
                            1.0 & up
                          </label>
                        </div>
                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="ratings"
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
                            2.0 & up
                          </label>
                        </div>
                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="ratings"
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
                            3.0 & up
                          </label>
                        </div>
                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="ratings"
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
                            4.0 & up
                          </label>
                        </div>
                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="ratings"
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
                            4.5 & up
                          </label>
                        </div>
                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="ratings"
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
                            5.0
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
