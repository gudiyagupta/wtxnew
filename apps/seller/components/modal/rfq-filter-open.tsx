import React, { useState } from 'react';
import moment from 'moment';
import toast from 'react-hot-toast';
import DatePicker from 'react-datepicker';

import 'react-datepicker/dist/react-datepicker.css';
import datePickerImage from '../../assets/datepicker.png';
import CloseIcon from '../../assets/Close.png';

const Filters = (props: any) => {
  const [startDate, SetStartDate] = useState('');
  const [endDate, SetSEndDate] = useState('');
  const {
    openCustomSelected,
    setOpenCustomSelected,
    setOpenFIlter,
    selectOpenFIlter,
    setSelectOpenFIlter,
  } = props;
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
        <div className="modal-dialog  modal-dialog-centered" role="document">
          <div className="modal-content position-relative">
            <div
              className="position-absolute close_icon"
              style={{ left: '93%' }}
            >
              <img
                src={CloseIcon?.src}
                alt="close"
                className="cursor-pointer"
                onClick={props.onClose}
              />
            </div>
            <div className="modal-header">
              <h5 className="" id="exampleModalLongTitle">
                Filters
              </h5>
            </div>
            <div
              className="modal-body"
              style={{ marginTop: '10px', padding: '0px 30px' }}
            >
              <div className="container">
                <div className="row">
                  <div className="col-md-12 col-lg-12 p-0">
                    <div className="mb-2">
                      <h6 className="sort-title">Sort By</h6>
                      <div className="d-flex flex-column">
                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="sort"
                            id="inlineRadio1"
                            checked={
                              selectOpenFIlter?.sortBy === 'OLDEST_TO_LATEST'
                            }
                            onChange={() => {
                              setSelectOpenFIlter({
                                ...selectOpenFIlter,
                                sortBy: 'OLDEST_TO_LATEST',
                              });
                            }}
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
                            name="sort"
                            id="inlineRadio1"
                            checked={
                              selectOpenFIlter?.sortBy === 'LATEST_TO_OLDEST'
                            }
                            onChange={() => {
                              setSelectOpenFIlter({
                                ...selectOpenFIlter,
                                sortBy: 'LATEST_TO_OLDEST',
                              });
                            }}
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
                  <div className="col-md-12 col-lg-12 p-0">
                    <div className="mb-2">
                      <h6 className="sort-title">RFQ Expiry</h6>

                      <div className="d-flex flex-column">
                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="postedOn"
                            id="inlineRadio1"
                            checked={
                              selectOpenFIlter?.postedDate?.postedDateOption ===
                              'TODAY'
                            }
                            onChange={() => {
                              setSelectOpenFIlter({
                                ...selectOpenFIlter,
                                postedDate: {
                                  postedDateOption: 'TODAY',
                                },
                              });
                              setOpenCustomSelected(false);
                            }}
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
                            name="postedOn"
                            id="inlineRadio1"
                            value="Yes"
                            checked={
                              selectOpenFIlter?.postedDate?.postedDateOption ===
                              'IN_THIS_WEEK'
                            }
                            onChange={() => {
                              setSelectOpenFIlter({
                                ...selectOpenFIlter,
                                postedDate: {
                                  postedDateOption: 'IN_THIS_WEEK',
                                },
                              });
                              setOpenCustomSelected(false);
                            }}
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
                            name="postedOn"
                            id="inlineRadio1"
                            value="Yes"
                            checked={
                              selectOpenFIlter?.postedDate?.postedDateOption ===
                              'IN_THIS_MONTH'
                            }
                            onChange={() => {
                              setSelectOpenFIlter({
                                ...selectOpenFIlter,
                                postedDate: {
                                  postedDateOption: 'IN_THIS_MONTH',
                                },
                              });
                              setOpenCustomSelected(false);
                            }}
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio1"
                          >
                            By This Month
                          </label>
                        </div>

                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="postedOn"
                            id="inlineRadio1"
                            checked={openCustomSelected}
                            onChange={() => {
                              setSelectOpenFIlter({
                                ...selectOpenFIlter,
                                postedDate: {
                                  startDate: startDate,
                                  endDate: endDate,
                                },
                              });
                              setOpenCustomSelected(true);
                            }}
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
                            <div className="col-md-6 col-lg-6 p-0 date-picker">
                              <label className="w-100">
                                <DatePicker
                                  showIcon
                                  value={
                                    openCustomSelected &&
                                    selectOpenFIlter?.postedDate?.startDate
                                      ? moment(
                                          selectOpenFIlter?.postedDate
                                            ?.startDate
                                        )?.format('l')
                                      : ''
                                  }
                                  placeholderText="From"
                                  autoComplete="off"
                                  maxDate={moment()?.toDate()}
                                  name="startDate"
                                  icon={
                                    <img
                                      src={datePickerImage?.src}
                                      alt="datePciker"
                                      className="cursor-pointer"
                                    />
                                  }
                                  onChange={(e: any) => {
                                    const formattedDate =
                                      moment(e).toISOString();
                                    setSelectOpenFIlter({
                                      ...selectOpenFIlter,
                                      postedDate: {
                                        startDate: formattedDate,
                                        endDate: null,
                                      },
                                    });
                                    SetStartDate(formattedDate);
                                    SetSEndDate('');
                                  }}
                                  disabled={!openCustomSelected}
                                />
                              </label>
                            </div>
                            <div className="col-md-6 col-lg-6 p-0 p-md-1 date-picker pt-1 pt-lg-0 pt-md-0">
                              <label className="w-100">
                                <DatePicker
                                  showIcon
                                  value={
                                    openCustomSelected &&
                                    selectOpenFIlter?.postedDate?.endDate
                                      ? moment(
                                          selectOpenFIlter?.postedDate?.endDate
                                        )?.format('l')
                                      : ''
                                  }
                                  autoComplete="off"
                                  placeholderText="To"
                                  maxDate={moment().toDate()}
                                  minDate={
                                    selectOpenFIlter?.postedDate?.startDate
                                      ? selectOpenFIlter?.postedDate?.startDate
                                      : ''
                                  }
                                  name="endDate"
                                  icon={
                                    <img
                                      src={datePickerImage.src}
                                      alt="datePciker"
                                      className="cursor-pointer"
                                    />
                                  }
                                  onChange={(e: any) => {
                                    const formattedDate =
                                      moment(e).toISOString();
                                    setSelectOpenFIlter({
                                      ...selectOpenFIlter,
                                      postedDate: {
                                        startDate: startDate,
                                        endDate: formattedDate,
                                      },
                                    });
                                    SetSEndDate(formattedDate);
                                  }}
                                  disabled={!openCustomSelected}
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

              <div
                className="w-100 d-flex"
                style={{ justifyContent: 'space-between' }}
              >
                <button
                  className="btn-internal-4 mb-8"
                  data-dismiss="modal"
                  onClick={(e: any) => {
                    e.preventDefault();
                    setOpenCustomSelected(false);
                    setOpenFIlter({});
                    setSelectOpenFIlter({});
                  }}
                >
                  Reset
                </button>
                <button
                  className="btn-internal-5 mb-8"
                  data-dismiss="modal"
                  onClick={(e: any) => {
                    e.preventDefault();

                    const startDate = moment(
                      selectOpenFIlter?.postedDate?.startDate
                    );
                    const endDate = moment(
                      selectOpenFIlter?.postedDate?.endDate
                    );

                    if (startDate.isAfter(endDate)) {
                      toast.error('Start date is greater than End date');
                      return;
                    }
                    setOpenFIlter(selectOpenFIlter);
                    setSelectOpenFIlter(selectOpenFIlter);
                    props?.onClose();
                  }}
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
