import React, { useState } from 'react';
import moment from 'moment';
import DatePicker from 'react-datepicker';
import toast from 'react-hot-toast';

import datePickerImage from '../../assets/datepicker.png';
import CloseIcon from '../../assets/Close.png';
import 'react-datepicker/dist/react-datepicker.css';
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
  const [showOngoingDetailShow, SetShowOngoingDetailShow] = useState(false);
  const {
    RfqId,
    OngoingDetailCustomSelected,
    setOngoingDetailCustomSelected,
    SetOngoingDetailsFilter,
    SelectOngoingDetailFilter,
    setSelectOngoingDetailFIlter,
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
                              SelectOngoingDetailFilter?.sort === 'OLD_TO_NEW'
                            }
                            onChange={() => {
                              setSelectOngoingDetailFIlter({
                                ...SelectOngoingDetailFilter,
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
                              SelectOngoingDetailFilter?.sort === 'NEW_TO_OLD'
                            }
                            onChange={() => {
                              setSelectOngoingDetailFIlter({
                                ...SelectOngoingDetailFilter,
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
                              SelectOngoingDetailFilter?.postedOn?.startDate ===
                                isoDateToday &&
                              SelectOngoingDetailFilter?.postedOn?.endDate ===
                                isoDateToday
                            }
                            onChange={() => {
                              setSelectOngoingDetailFIlter({
                                ...SelectOngoingDetailFilter,
                                postedOn: {
                                  startDate: isoDateToday,
                                  endDate: isoDateToday,
                                },
                              });
                              setOngoingDetailCustomSelected(false);
                              SetShowOngoingDetailShow(false);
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
                              SelectOngoingDetailFilter?.postedOn?.startDate ===
                                ThisWeekDate?.startDate &&
                              SelectOngoingDetailFilter?.postedOn?.endDate ===
                                ThisWeekDate?.endDate
                            }
                            onChange={() => {
                              setSelectOngoingDetailFIlter({
                                ...SelectOngoingDetailFilter,
                                postedOn: ThisWeekDate,
                              });
                              setOngoingDetailCustomSelected(false);
                              SetShowOngoingDetailShow(false);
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
                              SelectOngoingDetailFilter?.postedOn?.startDate ===
                                ThisNextWeekDate?.startDate &&
                              SelectOngoingDetailFilter?.postedOn?.endDate ===
                                ThisNextWeekDate?.endDate
                            }
                            onChange={() => {
                              setSelectOngoingDetailFIlter({
                                ...SelectOngoingDetailFilter,
                                postedOn: ThisNextWeekDate,
                              });
                              setOngoingDetailCustomSelected(false);
                              SetShowOngoingDetailShow(false);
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
                            checked={OngoingDetailCustomSelected}
                            onChange={() => {
                              setSelectOngoingDetailFIlter({
                                ...SelectOngoingDetailFilter,
                                postedOn: {
                                  startDate: startDate,
                                  endDate: endDate,
                                },
                              });
                              setOngoingDetailCustomSelected(true);
                              SetShowOngoingDetailShow(true);
                            }}
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio1"
                          >
                            Custom
                          </label>
                        </div>
                        {OngoingDetailCustomSelected && (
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
                                      OngoingDetailCustomSelected &&
                                      SelectOngoingDetailFilter?.postedOn
                                        ?.startDate
                                        ? moment(
                                            SelectOngoingDetailFilter?.postedOn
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
                                      setSelectOngoingDetailFIlter({
                                        ...SelectOngoingDetailFilter,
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
                                      OngoingDetailCustomSelected &&
                                      SelectOngoingDetailFilter?.postedOn
                                        ?.endDate
                                        ? moment(
                                            SelectOngoingDetailFilter?.postedOn
                                              ?.endDate
                                          )?.format('l')
                                        : ''
                                    }
                                    autoComplete="off"
                                    placeholderText="To"
                                    maxDate={moment().toDate()}
                                    minDate={
                                      SelectOngoingDetailFilter?.postedOn
                                        ?.startDate
                                        ? SelectOngoingDetailFilter?.postedOn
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
                                      setSelectOngoingDetailFIlter({
                                        ...SelectOngoingDetailFilter,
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
                          value={SelectOngoingDetailFilter?.price?.min}
                          onChange={(e) => {
                            const minimum = Number(e.target.value);
                            setSelectOngoingDetailFIlter({
                              ...SelectOngoingDetailFilter,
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
                          value={SelectOngoingDetailFilter?.price?.max}
                          onChange={(e) => {
                            const maximum = Number(e.target.value);
                            setSelectOngoingDetailFIlter({
                              ...SelectOngoingDetailFilter,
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
                              SelectOngoingDetailFilter?.updateType ===
                              'New_Quote_Received'
                            }
                            onChange={() => {
                              setSelectOngoingDetailFIlter({
                                ...SelectOngoingDetailFilter,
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
                              SelectOngoingDetailFilter?.updateType ===
                              'Quote_Updated'
                            }
                            onChange={() => {
                              setSelectOngoingDetailFIlter({
                                ...SelectOngoingDetailFilter,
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
                  <div className="col-md-6 col-lg-6">
                    <div className="mb-2">
                      <h2 className="sort-title">Product Rating</h2>
                      <div className="d-flex flex-column">
                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="minRating"
                            id="inlineRadio1"
                            value="Yes"
                            checked={SelectOngoingDetailFilter?.minRating === 0}
                            onChange={() => {
                              setSelectOngoingDetailFIlter({
                                ...SelectOngoingDetailFilter,
                                minRating: 0,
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
                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="minRating"
                            id="inlineRadio1"
                            value="Yes"
                            checked={SelectOngoingDetailFilter?.minRating === 1}
                            onChange={() => {
                              setSelectOngoingDetailFIlter({
                                ...SelectOngoingDetailFilter,
                                minRating: 1,
                              });
                            }}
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
                            name="minRating"
                            id="inlineRadio1"
                            value="Yes"
                            checked={SelectOngoingDetailFilter?.minRating === 2}
                            onChange={() => {
                              setSelectOngoingDetailFIlter({
                                ...SelectOngoingDetailFilter,
                                minRating: 2,
                              });
                            }}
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
                            name="minRating"
                            id="inlineRadio1"
                            value="Yes"
                            checked={SelectOngoingDetailFilter?.minRating === 3}
                            onChange={() => {
                              setSelectOngoingDetailFIlter({
                                ...SelectOngoingDetailFilter,
                                minRating: 3,
                              });
                            }}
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
                            name="minRating"
                            id="inlineRadio1"
                            value="Yes"
                            checked={SelectOngoingDetailFilter?.minRating === 4}
                            onChange={() => {
                              setSelectOngoingDetailFIlter({
                                ...SelectOngoingDetailFilter,
                                minRating: 4,
                              });
                            }}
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
                            name="minRating"
                            id="inlineRadio1"
                            value="Yes"
                            checked={SelectOngoingDetailFilter?.minRating === 5}
                            onChange={() => {
                              setSelectOngoingDetailFIlter({
                                ...SelectOngoingDetailFilter,
                                minRating: 5,
                              });
                            }}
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
                            name="minRating"
                            id="inlineRadio1"
                            value="Yes"
                            checked={SelectOngoingDetailFilter?.minRating === 5}
                            onChange={() => {
                              setSelectOngoingDetailFIlter({
                                ...SelectOngoingDetailFilter,
                                minRating: 5,
                              });
                            }}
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
                  className="btn-internal-4 mb-8"
                  data-dismiss="modal"
                  onClick={(e: any) => {
                    e.preventDefault();
                    setOngoingDetailCustomSelected(false);
                    SetOngoingDetailsFilter({
                      rfqType: 'Seller',
                      sort: 'NEW_TO_OLD',
                      rfqId: RfqId,
                    });
                    setSelectOngoingDetailFIlter({
                      rfqType: 'Seller',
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
                      SelectOngoingDetailFilter?.postedOn?.startDate
                    );
                    const endDate = moment(
                      SelectOngoingDetailFilter?.postedOn?.endDate
                    );

                    if (startDate.isAfter(endDate)) {
                      toast.error('Start date is greater than End date');
                      return;
                    }
                    SetOngoingDetailsFilter({
                      ...SelectOngoingDetailFilter,
                      rfqId: RfqId,
                    });
                    setSelectOngoingDetailFIlter({
                      ...SelectOngoingDetailFilter,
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
