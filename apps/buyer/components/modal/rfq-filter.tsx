import React, { useState } from 'react';
import moment from 'moment';
import toast from 'react-hot-toast';
import DatePicker from 'react-datepicker';

import 'react-datepicker/dist/react-datepicker.css';
import datePickerImage from '../../assets/datepicker.png';
import CloseIcon from '../../assets/Close.png';
import {
  ThisNextWeekDate,
  ThisWeekDate,
  isoDateToday,
} from '../number-converter/utils';

const Filters = (props: any) => {
  const [startDate, SetStartDate] = useState('');
  const [endDate, SetSEndDate] = useState('');
  const {
    customSelected,
    setCustomSelected,
    SetRaisedFilter,
    SelectRaisedFilter,
    setSelectRaisedFilter,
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
                src={CloseIcon?.src}
                alt="close"
                className="cursor-pointer"
                onClick={props.onClose}
              />
            </div>
            <div className="modal-header py-0 mt-8">
              <h5 className="modal-header p-0" id="exampleModalLongTitle">
                Filters
              </h5>
            </div>
            <div
              className="modal-body mb-9 mt-6"
              style={{ marginTop: '', padding: '0px 30px' }}
            >
              <div className="container">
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
                            name="sort"
                            id="inlineRadio1"
                            checked={SelectRaisedFilter?.sort === 'OLD_TO_NEW'}
                            onChange={() => {
                              setSelectRaisedFilter({
                                ...SelectRaisedFilter,
                                sort: 'OLD_TO_NEW',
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
                            checked={SelectRaisedFilter?.sort === 'NEW_TO_OLD'}
                            onChange={() => {
                              setSelectRaisedFilter({
                                ...SelectRaisedFilter,
                                sort: 'NEW_TO_OLD',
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
                  <div className="col-md-6 col-lg-6">
                    <div className="mb-2">
                      <h2 className="sort-title">Posted On</h2>
                      <div className="d-flex flex-column">
                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="postedOn"
                            id="inlineRadio1"
                            checked={
                              SelectRaisedFilter?.postedOn?.startDate ===
                                isoDateToday &&
                              SelectRaisedFilter?.postedOn?.endDate ===
                                isoDateToday
                            }
                            onChange={() => {
                              setSelectRaisedFilter({
                                ...SelectRaisedFilter,
                                postedOn: {
                                  startDate: isoDateToday,
                                  endDate: isoDateToday,
                                },
                              });
                              setCustomSelected(false);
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
                              SelectRaisedFilter?.postedOn?.startDate ===
                                ThisWeekDate?.startDate &&
                              SelectRaisedFilter?.postedOn?.endDate ===
                                ThisWeekDate?.endDate
                            }
                            onChange={() => {
                              setSelectRaisedFilter({
                                ...SelectRaisedFilter,
                                postedOn: ThisWeekDate,
                              });
                              setCustomSelected(false);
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
                              SelectRaisedFilter?.postedOn?.startDate ===
                                ThisNextWeekDate?.startDate &&
                              SelectRaisedFilter?.postedOn?.endDate ===
                                ThisNextWeekDate?.endDate
                            }
                            onChange={() => {
                              setSelectRaisedFilter({
                                ...SelectRaisedFilter,
                                postedOn: ThisNextWeekDate,
                              });
                              setCustomSelected(false);
                            }}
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
                            name="postedOn"
                            id="inlineRadio1"
                            checked={customSelected}
                            onChange={() => {
                              setSelectRaisedFilter({
                                ...SelectRaisedFilter,
                                postedOn: {
                                  startDate: startDate,
                                  endDate: endDate,
                                },
                              });
                              setCustomSelected(true);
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
                            <div className="col-md-6 col-lg-6 p-0 add-vehicle">
                              <label className="w-100">
                                <DatePicker
                                  showIcon
                                  value={
                                    customSelected &&
                                    SelectRaisedFilter?.postedOn?.startDate
                                      ? moment(
                                          SelectRaisedFilter?.postedOn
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
                                    setSelectRaisedFilter({
                                      ...SelectRaisedFilter,
                                      postedOn: {
                                        startDate: formattedDate,
                                        endDate: endDate,
                                      },
                                    });
                                    SetStartDate(formattedDate);
                                  }}
                                />
                              </label>
                            </div>
                            <div className="col-md-6 col-lg-6 p-0 p-md-1  add-vehicle pt-1 pt-lg-0 pt-md-0">
                              <label className="w-100">
                                <DatePicker
                                  showIcon
                                  value={
                                    customSelected &&
                                    SelectRaisedFilter?.postedOn?.endDate
                                      ? moment(
                                          SelectRaisedFilter?.postedOn?.endDate
                                        )?.format('l')
                                      : ''
                                  }
                                  autoComplete="off"
                                  placeholderText="To"
                                  maxDate={moment().toDate()}
                                  minDate={
                                    SelectRaisedFilter?.postedOn?.startDate
                                      ? SelectRaisedFilter?.postedOn?.startDate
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
                                    setSelectRaisedFilter({
                                      ...SelectRaisedFilter,
                                      postedOn: {
                                        startDate: startDate,
                                        endDate: formattedDate,
                                      },
                                    });
                                    SetSEndDate(formattedDate);
                                  }}
                                />
                                {/* <DatePicker
                                  showIcon
                                  value={
                                    endDate ? moment(endDate)?.format('l') : ''
                                  }
                                  autoComplete="off"
                                  placeholderText="To"
                                  maxDate={moment()?.toDate()}
                                  minDate={
                                    SelectRaisedFilter?.postedOn?.startDate
                                      ? SelectRaisedFilter?.postedOn?.startDate
                                      : ''
                                  }
                                  name="pickup_date"
                                  icon={
                                    <img
                                      src={datePickerImage.src}
                                      alt="datePciker"
                                      className="cursor-pointer"
                                    />
                                  }
                                  onChange={(e: any) => {
                                    setSelectRaisedFilter({
                                      ...SelectRaisedFilter,
                                      postedOn: {
                                        startDate: startDate,
                                        endDate: new Date(e).toISOString(),
                                      },
                                    });
                                    SetSEndDate(new Date(e).toISOString());
                                  }}
                                /> */}
                              </label>
                            </div>
                          </div>
                        </div>

                        {/* <div className="container mt-2">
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
                        </div> */}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="container mb-6 mt-6">
                <div className="row">
                  {props.type === 'raised' && (
                    <>
                      <div className="col-md-6 col-lg-6">
                        <div className="mb-2">
                          <h2 className="sort-title">Type</h2>
                          <div className="d-flex flex-column">
                            <div className="form-check form-check-inline mt-2">
                              <input
                                className="form-check-input"
                                type="radio"
                                name="type"
                                id="inlineRadio1"
                                checked={SelectRaisedFilter?.type === 'Open'}
                                onChange={() => {
                                  setSelectRaisedFilter({
                                    ...SelectRaisedFilter,
                                    type: 'Open',
                                  });
                                }}
                              />
                              <label
                                className="form-check-label-1"
                                htmlFor="inlineRadio1"
                              >
                                Open RFQ
                              </label>
                            </div>
                            <div className="form-check form-check-inline mt-2">
                              <input
                                className="form-check-input"
                                type="radio"
                                name="type"
                                id="inlineRadio1"
                                checked={SelectRaisedFilter?.type === 'Invited'}
                                onChange={() => {
                                  setSelectRaisedFilter({
                                    ...SelectRaisedFilter,
                                    type: 'Invited',
                                  });
                                }}
                              />
                              <label
                                className="form-check-label-1"
                                htmlFor="inlineRadio1"
                              >
                                Invited RFQ
                              </label>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="col-md-6 col-lg-6">
                        <>
                          <h2 className="sort-title">Status</h2>

                          <div className="form-check form-check-inline mt-2">
                            <input
                              className="form-check-input"
                              type="radio"
                              name="active"
                              id="inlineRadio1"
                              value="Yes"
                              checked={SelectRaisedFilter?.active === true}
                              onChange={() => {
                                setSelectRaisedFilter({
                                  ...SelectRaisedFilter,
                                  active: true,
                                });
                              }}
                            />
                            <label
                              className="form-check-label-1"
                              htmlFor="inlineRadio1"
                            >
                              Active
                            </label>
                          </div>
                          <div className="form-check mt-2">
                            <input
                              className="form-check-input"
                              type="radio"
                              name="active"
                              id="inlineRadio1"
                              value="Yes"
                              checked={SelectRaisedFilter?.active === false}
                              onChange={() => {
                                setSelectRaisedFilter({
                                  ...SelectRaisedFilter,
                                  active: false,
                                });
                              }}
                            />
                            <label
                              className="form-check-label-1"
                              htmlFor="inlineRadio1"
                            >
                              Expired
                            </label>
                          </div>
                        </>
                      </div>
                    </>
                  )}

                  {/* {props.type === 'ongoing' && (
                    <>
                      <div className="col-md-6 col-lg-6">
                        <div className="mb-2">
                          <h2 className="sort-title">Type</h2>
                          <div className="d-flex flex-column">
                            <div className="form-check form-check-inline mt-2">
                              <input
                                className="form-check-input"
                                type="checkbox"
                                // onChange={() =>
                                //   setFieldValue('truck_freight', !values.truck_freight)
                                // }
                                value=""
                                defaultChecked={true}
                                id="flexCheckChecked"
                              />
                              <label
                                className="form-check-label-1"
                                htmlFor="inlineRadio1"
                              >
                                Raised RFQ
                              </label>
                            </div>
                            <div className="form-check form-check-inline mt-2">
                              <input
                                className="form-check-input"
                                type="checkbox"
                                // onChange={() =>
                                //   setFieldValue('truck_freight', !values.truck_freight)
                                // }
                                value=""
                                id="flexCheckChecked"
                              />
                              <label
                                className="form-check-label-1"
                                htmlFor="inlineRadio1"
                              >
                                Invited RFQ
                              </label>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="col-md-6 col-lg-6">
                        <div className="mb-2">
                          <div className="d-flex flex-column">
                            <>
                              <h2 className="sort-title">Update Type</h2>
                              <div className="form-check form-check-inline mt-2">
                                <input
                                  className="form-check-input"
                                  type="checkbox"
                                  // onChange={() =>
                                  //   setFieldValue('truck_freight', !values.truck_freight)
                                  // }
                                  value=""
                                  id="flexCheckChecked"
                                />
                                <label
                                  className="form-check-label-1"
                                  htmlFor="inlineRadio1"
                                >
                                  New quotes received
                                </label>
                              </div>
                              <div className="form-check form-check-inline mt-2">
                                <input
                                  className="form-check-input"
                                  type="checkbox"
                                  // onChange={() =>
                                  //   setFieldValue('truck_freight', !values.truck_freight)
                                  // }
                                  value=""
                                  id="flexCheckChecked"
                                />
                                <label
                                  className="form-check-label-1"
                                  htmlFor="inlineRadio1"
                                >
                                  Quote Updated
                                </label>
                              </div>
                            </>
                          </div>
                        </div>
                      </div>
                    </>
                  )} */}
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
                    setCustomSelected(false);
                    SetRaisedFilter({
                      sort: 'NEW_TO_OLD',
                      status: 'Raised',
                    });
                    setSelectRaisedFilter({
                      sort: 'NEW_TO_OLD',
                      status: 'Raised',
                    });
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
                      SelectRaisedFilter?.postedOn?.startDate
                    );
                    const endDate = moment(
                      SelectRaisedFilter?.postedOn?.endDate
                    );

                    if (startDate.isAfter(endDate)) {
                      toast.error('Start date is greater than End date');
                      return;
                    }
                    SetRaisedFilter(SelectRaisedFilter);
                    setSelectRaisedFilter(SelectRaisedFilter);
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
