import React, { useState } from 'react';
import moment from 'moment';
import toast from 'react-hot-toast';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

import datePickerImage from '../../assets/datepicker.png';
import CloseIcon from '../../assets/Close.png';
import {
  ThisMonthDate,
  ThisWeekDate,
  isoDateToday,
} from '../number-converter/utils';

const RfqFilters = (props: any) => {
  const [startDate, SetStartDate] = useState('');
  const [endDate, SetSEndDate] = useState('');
  const [showOngoingCustom, setShowOngoingCustom] = useState(false);
  const {
    OngoingcustomSelected,
    setOngoingCustomSelected,
    SetOngoingFilter,
    SelectOngoingFilter,
    setSelectOngoingFIlter,
    TabType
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
                            checked={SelectOngoingFilter?.sort === 'OLD_TO_NEW'}
                            onChange={() => {
                              setSelectOngoingFIlter({
                                ...SelectOngoingFilter,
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
                            checked={SelectOngoingFilter?.sort === 'NEW_TO_OLD'}
                            onChange={() => {
                              setSelectOngoingFIlter({
                                ...SelectOngoingFilter,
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
                              SelectOngoingFilter?.postedOn?.startDate ===
                                isoDateToday &&
                              SelectOngoingFilter?.postedOn?.endDate ===
                                isoDateToday
                            }
                            onChange={() => {
                              setSelectOngoingFIlter({
                                ...SelectOngoingFilter,
                                postedOn: {
                                  startDate: isoDateToday,
                                  endDate: isoDateToday,
                                },
                              });
                              setOngoingCustomSelected(false);
                              setShowOngoingCustom(false);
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
                              SelectOngoingFilter?.postedOn?.startDate ===
                                ThisWeekDate?.startDate &&
                              SelectOngoingFilter?.postedOn?.endDate ===
                                ThisWeekDate?.endDate
                            }
                            onChange={() => {
                              setSelectOngoingFIlter({
                                ...SelectOngoingFilter,
                                postedOn: ThisWeekDate,
                              });
                              setOngoingCustomSelected(false);
                              setShowOngoingCustom(false);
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
                              SelectOngoingFilter?.postedOn?.startDate ===
                                ThisMonthDate?.startDate &&
                              SelectOngoingFilter?.postedOn?.endDate ===
                                ThisMonthDate?.endDate
                            }
                            onChange={() => {
                              setSelectOngoingFIlter({
                                ...SelectOngoingFilter,
                                postedOn: ThisMonthDate,
                              });
                              setOngoingCustomSelected(false);
                              setShowOngoingCustom(false);
                            }}
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio1"
                          >
                            This Month
                          </label>
                        </div>

                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="postedOn"
                            id="inlineRadio1"
                            checked={OngoingcustomSelected}
                            onChange={() => {
                              setSelectOngoingFIlter({
                                ...SelectOngoingFilter,
                                postedOn: {
                                  startDate: startDate,
                                  endDate: endDate,
                                },
                              });
                              setOngoingCustomSelected(true);
                              setShowOngoingCustom(true)
                            }}
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio1"
                          >
                            Custom
                          </label>
                        </div>
                        {OngoingcustomSelected && (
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
                                      OngoingcustomSelected &&
                                      SelectOngoingFilter?.postedOn?.startDate
                                        ? moment(
                                            SelectOngoingFilter?.postedOn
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
                                      setSelectOngoingFIlter({
                                        ...SelectOngoingFilter,
                                        postedOn: {
                                          startDate: formattedDate,
                                          endDate: endDate,
                                        },
                                      });
                                      SetStartDate(formattedDate);
                                      setShowOngoingCustom(true);
                                    }}
                                  />
                                </label>
                              </div>

                              <div className="col-md-6 col-lg-6 p-0 p-md-1  add-vehicle pt-1 pt-lg-0 pt-md-0">
                                <label className="w-100">
                                  <DatePicker
                                    showIcon
                                    value={
                                      OngoingcustomSelected &&
                                      SelectOngoingFilter?.postedOn?.endDate
                                        ? moment(
                                            SelectOngoingFilter?.postedOn
                                              ?.endDate
                                          )?.format('l')
                                        : ''
                                    }
                                    autoComplete="off"
                                    placeholderText="To"
                                    maxDate={moment().toDate()}
                                    minDate={
                                      SelectOngoingFilter?.postedOn?.startDate
                                        ? SelectOngoingFilter?.postedOn
                                            ?.startDate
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
                                      setSelectOngoingFIlter({
                                        ...SelectOngoingFilter,
                                        postedOn: {
                                          startDate: startDate,
                                          endDate: formattedDate,
                                        },
                                      });
                                      SetSEndDate(formattedDate);
                                    }}
                                  />
                                </label>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              {  TabType==="Seller" &&
                <div className="container mb-6 mt-6">
                <div className="row">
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
                              checked={SelectOngoingFilter?.type === 'Open'}
                              onChange={() => {
                                setSelectOngoingFIlter({
                                  ...SelectOngoingFilter,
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
                              checked={SelectOngoingFilter?.type === 'Invited'}
                              onChange={() => {
                                setSelectOngoingFIlter({
                                  ...SelectOngoingFilter,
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
                    {/* <div className="col-md-6 col-lg-6">
                      <>
                        <h2 className="sort-title">Update Type</h2>

                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="updateType"
                            id="inlineRadio1"
                            value="Yes"
                            checked={
                              SelectOngoingFilter?.updateType ===
                              'New_Quote_Received'
                            }
                            onChange={() => {
                              setSelectOngoingFIlter({
                                ...SelectOngoingFilter,
                                updateType: 'New_Quote_Received',
                              });
                            }}
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio1"
                          >
                            New quotes received
                          </label>
                        </div>
                        <div className="form-check mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="updateType"
                            id="inlineRadio1"
                            value="Yes"
                            checked={
                              SelectOngoingFilter?.updateType ===
                              'Quote_Updated'
                            }
                            onChange={() => {
                              setSelectOngoingFIlter({
                                ...SelectOngoingFilter,
                                updateType: 'Quote_Updated',
                              });
                            }}
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio1"
                          >
                            Quote Updated
                          </label>
                        </div>
                      </>
                    </div> */}
                  </>
                </div>
              </div>
              }
            
              <div
                className="w-100 d-flex"
                style={{ justifyContent: 'space-between' }}
              >
                <button
                  className="btn-internal-4 mb-8"
                  data-dismiss="modal"
                  onClick={(e: any) => {
                    e.preventDefault();
                    setOngoingCustomSelected(false);
                    SetOngoingFilter({
                      sort: 'NEW_TO_OLD',
                      status: 'Ongoing_Discussion',
                    });
                    setSelectOngoingFIlter({
                      sort: 'NEW_TO_OLD',
                      status: 'Ongoing_Discussion',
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
                      SelectOngoingFilter?.postedOn?.startDate
                    );
                    const endDate = moment(
                      SelectOngoingFilter?.postedOn?.endDate
                    );

                    if (startDate.isAfter(endDate)) {
                      toast.error('Start date is greater than End date');
                      return;
                    }
                    SetOngoingFilter(SelectOngoingFilter);
                    setSelectOngoingFIlter(SelectOngoingFilter);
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

export default RfqFilters;
