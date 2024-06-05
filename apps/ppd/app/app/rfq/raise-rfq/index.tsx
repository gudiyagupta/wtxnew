'use client';

import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import deleteIcon from '../../../../assets/deleteIcon.png';
import copyIcon from '../../../../assets/copyIcon.png';
import DatePicker from 'react-datepicker';
import moment from 'moment';
import datepickerImage from '../../../../assets/datepicker.png';
import 'react-datepicker/dist/react-datepicker.css';
import dropdown from '../../../../assets/dropdown.png';

const ViewRaiseRFQ = (props: any) => {
  const { params } = props;
  const [date, setDate] = useState(moment().toDate());
  const router = useRouter();

  const handleNavigate = () => {
    router.push('/app/carrier');
  };

  return (
    <div className="container">
      <div className="table-tabs rounded rf-det-container">
        <div className="d-flex justify-content-between detail-top-box">
          <div
            className="d-flex align-items-center cursor-pointer back-arrow-container mb-1 mt-1"
            onClick={() => router.back()}
          >
            <i
              className="fa fa-angle-left back-arrow"
              style={{
                fontSize: '25px',
                marginRight: '10px',
                color: '#010101',
              }}
              aria-hidden="true"
            ></i>
            <h5 className="back-button m-0">Go Back</h5>
          </div>
        </div>
        <div className="mt-5">
          <h4 className="text-center mb-9">Shipment Details</h4>

          {/*  Pick Up Address */}
          <div className="row my-4 mx-2 align-items-center">
            <div className="col-md-3">
              <label className="col-form-label">Pick Up Address</label>
            </div>
            <div className="inputBox_alignment col-md-4 mb-md-0 mb-sm-4">
              <input
                type="text"
                id="inputProductName"
                className="form-control"
                placeholder="2 Street"
              />
            </div>
            <div className="col-md-4">
              <input
                type="text"
                id="inputProductName"
                className="form-control"
                placeholder="Nevada Store"
              />
            </div>
          </div>
          <div className="row my-4 mx-2 align-items-center">
            <div className="col-md-3"></div>
            <div className="inputBox_alignment col-md-4 mb-md-0 mb-sm-4">
              <input
                type="text"
                id="inputProductName"
                className="form-control"
                placeholder="USA"
              />
            </div>
            <div className="col-md-4">
              <input
                type="text"
                id="inputProductName"
                className="form-control"
                placeholder="New York"
              />
            </div>
          </div>
          <div className="row my-4 mx-2 align-items-center">
            <div className="col-md-3"></div>
            <div className="inputBox_alignment col-md-4 mb-md-0 mb-sm-4">
              <input
                type="text"
                id="inputProductName"
                className="form-control"
                placeholder="New York"
              />
            </div>
            <div className="col-md-4">
              <input
                type="text"
                id="inputProductName"
                className="form-control"
                placeholder="22002"
              />
            </div>
          </div>

          <div className="mb-5">
            <label htmlFor="textarea-input" className="form-big-label mb-3">
              Package Dimension/Weight
            </label>

            {/* First Dimension */}
            <div className="container p-0 m-0 mt-2">
              <div className="row p-0 m-0">
                <div className="col-12 col-sm-6 m-0 p-0">
                  <label className="form-label-custom" htmlFor="name">
                    <span className="form-label-custom">
                      <span className="form-label-required">*</span>Dimension (L
                      x W x H Per Box)
                    </span>
                  </label>
                  <div className="d-flex align-items-center">
                    <span className="form-label-custom me-2">L</span>
                    <input
                      type="text"
                      id="quantity"
                      className="form-control custom-input w-50 me-2"
                      name="length"
                      defaultValue={12}
                      required
                    />
                    <span className="form-label-custom me-2">W</span>
                    <input
                      type="text"
                      id="quantity"
                      className="form-control custom-input w-50 me-2"
                      name="width"
                      defaultValue={22}
                      required
                    />
                    <span className="form-label-custom me-2">H</span>
                    <input
                      type="text"
                      id="quantity"
                      className="form-control custom-input w-50 me-2"
                      name="height"
                      defaultValue={55}
                      required
                    />
                    <div className="custom-select-dropdown w-50">
                      <select
                        className="form-control"
                        name="unit"
                        defaultValue="1"
                        required
                      >
                        <option value="1">CM</option>
                        <option value="2">TONS</option>
                        <option value="3">METRICS</option>
                        <option value="4">KG</option>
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
                    <span className="form-label-custom ms-2">
                      <span className="form-label-required">*</span>Weight(Per
                      Box)
                    </span>
                  </label>
                  <div className="d-flex align-items-center">
                    <input
                      type="text"
                      id="quantity"
                      className="form-control custom-input w-50 ms-2 me-2"
                      name="weight"
                      defaultValue={12}
                      required
                    />
                    <div className="custom-select-dropdown w-50">
                      <select
                        className="form-control"
                        name="weight_unit"
                        defaultValue="1"
                        required
                      >
                        <option value="1">CM</option>
                        <option value="2">TONS</option>
                        <option value="3">METRICS</option>
                        <option value="4">KG</option>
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
                    <span className="form-label-custom ms-2">
                      <span className="form-label-required">*</span># of Boxes
                    </span>
                  </label>
                  <div className="d-flex align-items-center justify-content-between">
                    <input
                      type="text"
                      id="quantity"
                      disabled
                      className="form-control custom-input w-50 ms-2"
                      name="no_of_box"
                      defaultValue={2}
                      required
                    />
                    <div>
                      <img
                        src={deleteIcon?.src}
                        className="deleteIcon"
                        alt="delete_icon"
                        width={24}
                        height={24}
                      />
                      <img
                        className="copyIcon ms-3"
                        src={copyIcon?.src}
                        alt="copy_icon"
                        width={24}
                        height={24}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* First Dimension ends*/}

            {/* Second Dimension */}
            <div className="container p-0 m-0 mt-2">
              <div className="row p-0 m-0">
                <div className="col-12 col-sm-6 m-0 p-0">
                  <label className="form-label-custom" htmlFor="name">
                    <span className="form-label-custom">
                      <span className="form-label-required">*</span>Dimension (L
                      x W x H Per Box)
                    </span>
                  </label>
                  <div className="d-flex align-items-center">
                    <span className="form-label-custom me-2">L</span>
                    <input
                      type="text"
                      id="quantity"
                      className="form-control custom-input w-50 me-2"
                      name="length"
                      defaultValue={12}
                      required
                    />
                    <span className="form-label-custom me-2">W</span>
                    <input
                      type="text"
                      id="quantity"
                      className="form-control custom-input w-50 me-2"
                      name="width"
                      defaultValue={22}
                      required
                    />
                    <span className="form-label-custom me-2">H</span>
                    <input
                      type="text"
                      id="quantity"
                      className="form-control custom-input w-50 me-2"
                      name="height"
                      defaultValue={55}
                      required
                    />
                    <div className="custom-select-dropdown w-50">
                      <select
                        className="form-control"
                        name="unit"
                        defaultValue="1"
                        required
                      >
                        <option value="1">CM</option>
                        <option value="2">TONS</option>
                        <option value="3">METRICS</option>
                        <option value="4">KG</option>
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
                    <span className="form-label-custom ms-2">
                      <span className="form-label-required">*</span>Weight(Per
                      Box)
                    </span>
                  </label>
                  <div className="d-flex align-items-center">
                    <input
                      type="text"
                      id="quantity"
                      className="form-control custom-input w-50 ms-2 me-2"
                      name="weight"
                      defaultValue={12}
                      required
                    />
                    <div className="custom-select-dropdown w-50">
                      <select
                        className="form-control"
                        name="weight_unit"
                        defaultValue="1"
                        required
                      >
                        <option value="1">CM</option>
                        <option value="2">TONS</option>
                        <option value="3">METRICS</option>
                        <option value="4">KG</option>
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
                    <span className="form-label-custom ms-2">
                      <span className="form-label-required">*</span># of Boxes
                    </span>
                  </label>
                  <div className="d-flex align-items-center justify-content-between">
                    <input
                      type="text"
                      id="quantity"
                      disabled
                      className="form-control custom-input w-50 ms-2"
                      name="no_of_box"
                      defaultValue={2}
                      required
                    />
                    <div>
                      <img
                        src={deleteIcon?.src}
                        className="deleteIcon"
                        alt="delete_icon"
                        width={24}
                        height={24}
                      />
                      <img
                        className="copyIcon ms-3"
                        src={copyIcon?.src}
                        alt="copy_icon"
                        width={24}
                        height={24}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* Second Dimension ends*/}

            {/* Third Dimension */}
            <div className="container p-0 m-0 mt-2">
              <div className="row p-0 m-0">
                <div className="col-12 col-sm-6 m-0 p-0">
                  <label className="form-label-custom" htmlFor="name">
                    <span className="form-label-custom">
                      <span className="form-label-required">*</span>Dimension (L
                      x W x H Per Box)
                    </span>
                  </label>
                  <div className="d-flex align-items-center">
                    <span className="form-label-custom me-2">L</span>
                    <input
                      type="text"
                      id="quantity"
                      className="form-control custom-input w-50 me-2"
                      name="length"
                      defaultValue={12}
                      required
                    />
                    <span className="form-label-custom me-2">W</span>
                    <input
                      type="text"
                      id="quantity"
                      className="form-control custom-input w-50 me-2"
                      name="width"
                      defaultValue={22}
                      required
                    />
                    <span className="form-label-custom me-2">H</span>
                    <input
                      type="text"
                      id="quantity"
                      className="form-control custom-input w-50 me-2"
                      name="height"
                      defaultValue={55}
                      required
                    />
                    <div className="custom-select-dropdown w-50">
                      <select
                        className="form-control"
                        name="unit"
                        defaultValue="1"
                        required
                      >
                        <option value="1">CM</option>
                        <option value="2">TONS</option>
                        <option value="3">METRICS</option>
                        <option value="4">KG</option>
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
                    <span className="form-label-custom ms-2">
                      <span className="form-label-required">*</span>Weight(Per
                      Box)
                    </span>
                  </label>
                  <div className="d-flex align-items-center">
                    <input
                      type="text"
                      id="quantity"
                      className="form-control custom-input w-50 ms-2 me-2"
                      name="weight"
                      defaultValue={12}
                      required
                    />
                    <div className="custom-select-dropdown w-50">
                      <select
                        className="form-control"
                        name="weight_unit"
                        defaultValue="1"
                        required
                      >
                        <option value="1">CM</option>
                        <option value="2">TONS</option>
                        <option value="3">METRICS</option>
                        <option value="4">KG</option>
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
                    <span className="form-label-custom ms-2">
                      <span className="form-label-required">*</span># of Boxes
                    </span>
                  </label>
                  <div className="d-flex align-items-center justify-content-between">
                    <input
                      type="text"
                      id="quantity"
                      disabled
                      className="form-control custom-input w-50 ms-2"
                      name="no_of_box"
                      defaultValue={2}
                      required
                    />
                    <div>
                      <img
                        src={deleteIcon?.src}
                        className="deleteIcon"
                        alt="delete_icon"
                        width={24}
                        height={24}
                      />
                      <img
                        className="copyIcon ms-3"
                        src={copyIcon?.src}
                        alt="copy_icon"
                        width={24}
                        height={24}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* Third Dimension ends*/}
          </div>

          <div className="mt-2">
            <p className="fw-bold">Please fill the below required details:</p>
          </div>
          {/* Delivery Address */}
          <div className="container">
            {/* Delivery Address 1 */}
            <div className="row my-4 mx-2 justify-content-center">
              <div className="d-flex">
                <input
                  type="radio"
                  name="address"
                  id="address3"
                  value="address3"
                  className="me-2 form-input-check"
                />
                <label htmlFor="address3" className="col-form-label mb-0">
                  5 St, Aiswarya, Kattankulathur, Chennai, Tamil Nadu, India,
                  467334
                </label>
              </div>
            </div>
            {/* Delivery Address 1 */}

            {/* Delivery Address 2 */}

            <div className="row my-4 mx-2">
              <div className="d-flex">
                <input
                  type="radio"
                  name="address"
                  id="address3"
                  value="address3"
                  className="me-2 form-input-check"
                />
                <label htmlFor="address3" className="col-form-label mb-0">
                  5 St, Aiswarya, Kattankulathur, Chennai, Tamil Nadu, India,
                  467334
                </label>
              </div>
            </div>

            {/* Delivery Address 2 */}

            {/* Delivery Address 3 */}
            <div className="row my-4 mx-2">
              <div className="d-flex">
                <input
                  type="radio"
                  name="address"
                  id="address3"
                  value="address3"
                  className="me-2 form-input-check"
                />
                <label htmlFor="address3" className="col-form-label mb-0">
                  5 St, Aiswarya, Kattankulathur, Chennai, Tamil Nadu, India,
                  467334
                </label>
              </div>
            </div>

            {/* Delivery Address 3 */}
          </div>

          {/* Shipment Date */}
          <div className="row mt-8 align-items-center my-4 mx-2">
            <div className="col-3">
              <label htmlFor="price" className="col-form-label">
                Shipment Date
              </label>
            </div>
            <div className="col-4">
              <DatePicker
                showIcon
                maxDate={moment().toDate()}
                name="reg_date"
                icon={
                  <img
                    src={datepickerImage.src}
                    alt="datepicker"
                    className="cursor-pointer mt-1"
                  />
                }
                value={moment(date).format('l')}
                onChange={(e: any) => setDate(e)}
              />
            </div>
          </div>
          {/* TODO: Make it as Submit button */}
          <div className="mt-5 mb-10 d-flex justify-content-center">
            <button className="btn btn-outline-dark" onClick={handleNavigate}>
              Proceed
            </button>
          </div>
          {/* TODO: Make it as Submit button */}
        </div>
      </div>
    </div>
  );
};

export default ViewRaiseRFQ;
