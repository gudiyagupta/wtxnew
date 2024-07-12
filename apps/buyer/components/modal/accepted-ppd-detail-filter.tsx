import React, { useState } from 'react';
import moment from 'moment';
import DatePicker from 'react-datepicker';
import toast from 'react-hot-toast';
import 'react-datepicker/dist/react-datepicker.css';

import datePickerImage from '../../assets/datepicker.png';
import CloseIcon from '../../assets/Close.png';
import {
  ThisNextWeekDate,
  ThisWeekDate,
  isoDateToday,
} from '../number-converter/utils';

const Filters = (props: any) => {
  const [min, setMin] = useState<any>('');
  const [max, setMax] = useState<any>('');
  const [startDate, SetStartDate] = useState('');
  const [endDate, SetSEndDate] = useState('');
  const [acceptedPPdDeatilShow, setAcceptedPPdDetailShow] = useState(false);
  const {
    RfqId,
    PpdDetailCustomSelected,
    setPpdDetailCustomSelected,
    SetPpdDetailFilter,
    SelectppdDetailFilter,
    setSelectPpdDetailFIlter,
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
                src={CloseIcon.src}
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
              style={{ padding: '0px 30px' }}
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
                            checked={
                              SelectppdDetailFilter?.sort === 'OLD_TO_NEW'
                            }
                            onChange={() => {
                              setSelectPpdDetailFIlter({
                                ...SelectppdDetailFilter,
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
                            checked={
                              SelectppdDetailFilter?.sort === 'NEW_TO_OLD'
                            }
                            onChange={() => {
                              setSelectPpdDetailFIlter({
                                ...SelectppdDetailFilter,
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
                              SelectppdDetailFilter?.postedOn?.startDate ===
                                isoDateToday &&
                              SelectppdDetailFilter?.postedOn?.endDate ===
                                isoDateToday
                            }
                            onChange={() => {
                              setSelectPpdDetailFIlter({
                                ...SelectppdDetailFilter,
                                postedOn: {
                                  startDate: isoDateToday,
                                  endDate: isoDateToday,
                                },
                              });
                              setPpdDetailCustomSelected(false);
                              setAcceptedPPdDetailShow(false);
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
                              SelectppdDetailFilter?.postedOn?.startDate ===
                                ThisWeekDate?.startDate &&
                              SelectppdDetailFilter?.postedOn?.endDate ===
                                ThisWeekDate?.endDate
                            }
                            onChange={() => {
                              setSelectPpdDetailFIlter({
                                ...SelectppdDetailFilter,
                                postedOn: ThisWeekDate,
                              });
                              setPpdDetailCustomSelected(false);
                              setAcceptedPPdDetailShow(false);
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
                              SelectppdDetailFilter?.postedOn?.startDate ===
                                ThisNextWeekDate?.startDate &&
                              SelectppdDetailFilter?.postedOn?.endDate ===
                                ThisNextWeekDate?.endDate
                            }
                            onChange={() => {
                              setSelectPpdDetailFIlter({
                                ...SelectppdDetailFilter,
                                postedOn: ThisNextWeekDate,
                              });
                              setPpdDetailCustomSelected(false);
                              setAcceptedPPdDetailShow(false);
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
                            checked={PpdDetailCustomSelected}
                            onChange={() => {
                              setSelectPpdDetailFIlter({
                                ...SelectppdDetailFilter,
                                postedOn: {
                                  startDate: startDate,
                                  endDate: endDate,
                                },
                              });
                              setPpdDetailCustomSelected(true);
                              setAcceptedPPdDetailShow(true);
                            }}
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio1"
                          >
                            Custom
                          </label>
                        </div>
                        {acceptedPPdDeatilShow && (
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
                                      PpdDetailCustomSelected &&
                                      SelectppdDetailFilter?.postedOn?.startDate
                                        ? moment(
                                            SelectppdDetailFilter?.postedOn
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
                                      setSelectPpdDetailFIlter({
                                        ...SelectppdDetailFilter,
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
                                      PpdDetailCustomSelected &&
                                      SelectppdDetailFilter?.postedOn?.endDate
                                        ? moment(
                                            SelectppdDetailFilter?.postedOn
                                              ?.endDate
                                          )?.format('l')
                                        : ''
                                    }
                                    autoComplete="off"
                                    placeholderText="To"
                                    maxDate={moment().toDate()}
                                    minDate={
                                      SelectppdDetailFilter?.postedOn?.startDate
                                        ? SelectppdDetailFilter?.postedOn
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
                                      setSelectPpdDetailFIlter({
                                        ...SelectppdDetailFilter,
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
              <div className="container mb-6 mt-6">
                <div className="row">
                  <div className="col-md-6 col-lg-6">
                    <div className="mb-3">
                      <h2 className="sort-title">Overall Estimated Amount</h2>
                      <div className="d-flex mt-2">
                        <input
                          type="number"
                          id="quantity"
                          placeholder="Min"
                          className="form-control custom-input w-50 me-2"
                          name="min"
                          value={SelectppdDetailFilter?.price?.min}
                          onChange={(e) => {
                            const minimum = Number(e.target.value);
                            setSelectPpdDetailFIlter({
                              ...SelectppdDetailFilter,
                              price: {
                                max: max,
                                min: minimum,
                              },
                            });
                            setMin(minimum);
                          }}
                          required
                        />
                        <input
                          type="number"
                          id="quantity"
                          placeholder="Max"
                          className="form-control custom-input w-50 me-2"
                          name="max"
                          value={SelectppdDetailFilter?.price?.max}
                          onChange={(e) => {
                            const maximum = Number(e.target.value);
                            setSelectPpdDetailFIlter({
                              ...SelectppdDetailFilter,
                              price: {
                                max: maximum,
                                min: min,
                              },
                            });
                            setMax(maximum);
                          }}
                          required
                        />
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6 col-lg-6">
                    <div className="mb-2">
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
                              SelectppdDetailFilter?.updateType ===
                              'New_Quote_Received'
                            }
                            onChange={() => {
                              setSelectPpdDetailFIlter({
                                ...SelectppdDetailFilter,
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
                              SelectppdDetailFilter?.updateType ===
                              'Quote_Updated'
                            }
                            onChange={() => {
                              setSelectPpdDetailFIlter({
                                ...SelectppdDetailFilter,
                                updateType: 'Quote_Updated',
                              });
                            }}
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio1"
                          >
                            All
                          </label>
                        </div>
                      </>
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
                    setPpdDetailCustomSelected(false);
                    SetPpdDetailFilter({
                      rfqType: 'PPD',
                      sort: 'NEW_TO_OLD',
                      rfqId: RfqId,
                    });
                    setSelectPpdDetailFIlter({
                      rfqType: 'PPD',
                      sort: 'NEW_TO_OLD',
                      rfqId: RfqId,
                    });
                  }}
                >
                  Reset
                </button>
                <button
                  type="submit"
                  className="btn-internal-5"
                  data-dismiss="modal"
                  onClick={(e: any) => {
                    e.preventDefault();

                    const startDate = moment(
                      SelectppdDetailFilter?.postedOn?.startDate
                    );
                    const endDate = moment(
                      SelectppdDetailFilter?.postedOn?.endDate
                    );

                    if (startDate.isAfter(endDate)) {
                      toast.error('Start date is greater than End date');
                      return;
                    }
                    SetPpdDetailFilter({
                      ...SelectppdDetailFilter,
                      rfqId: RfqId,
                    });
                    setSelectPpdDetailFIlter({
                      ...SelectppdDetailFilter,
                      rfqId: RfqId,
                    });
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
