import React, { useState } from 'react';
import moment from 'moment';
import DatePicker from 'react-datepicker';
import { toast } from 'react-hot-toast';

// Static imports
import datePickerImage from '../../assets/datepicker.png';
import CloseIcon from '../../assets/Close.png';
import {
  ThisNextWeekDate,
  ThisWeekDate,
  isoDateToday,
} from '../number-converter/utils';
import 'react-datepicker/dist/react-datepicker.css';

const Filters = (props: any) => {
  const { selectFilter, setSelectFilter } = props;
  const [localState, setLocalState] = useState(selectFilter);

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
                            id="inlineRadio1"
                            checked={localState.sortBy === 'oldest_to_latest'}
                            onChange={() => {
                              setLocalState({
                                ...localState,
                                sortBy: 'oldest_to_latest',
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
                            name="sort_by"
                            id="inlineRadio1"
                            checked={localState.sortBy === 'latest_to_oldest'}
                            onChange={(e: any) => {
                              console.log('i am clicked');

                              setLocalState({
                                ...localState,
                                sortBy: 'latest_to_oldest',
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
                            name="posted_on"
                            id="inlineRadio1"
                            checked={
                              localState?.postedOn?.fromDate === isoDateToday &&
                              localState?.postedOn?.toDate === isoDateToday
                            }
                            value={
                              localState.postedOn === 'today' ? 'Yes' : 'No'
                            }
                            onChange={() => {
                              setLocalState({
                                ...localState,
                                postedOn: {
                                  fromDate: isoDateToday,
                                  toDate: isoDateToday,
                                },
                              });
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
                            name="posted_on"
                            id="inlineRadio1"
                            checked={
                              localState?.postedOn?.fromDate ===
                                ThisWeekDate.startDate &&
                              localState?.postedOn?.toDate ===
                                ThisWeekDate.endDate
                            }
                            value={
                              localState.postedOn === 'this_week' ? 'Yes' : 'No'
                            }
                            onChange={() => {
                              setLocalState({
                                ...localState,
                                postedOn: {
                                  fromDate: ThisWeekDate.startDate,
                                  toDate: ThisWeekDate.endDate,
                                },
                              });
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
                            name="posted_on"
                            id="inlineRadio1"
                            checked={
                              localState?.postedOn?.fromDate ===
                                ThisNextWeekDate.startDate &&
                              localState?.postedOn?.toDate ===
                                ThisNextWeekDate.endDate
                            }
                            value={
                              localState.postedOn === 'next_week' ? 'Yes' : 'No'
                            }
                            onChange={() => {
                              setLocalState({
                                ...localState,
                                postedOn: {
                                  fromDate: ThisNextWeekDate.startDate,
                                  toDate: ThisNextWeekDate.endDate,
                                },
                              });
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
                            name="posted_on"
                            id="inlineRadio1"
                            checked={localState.postedOn === 'custom'}
                            value={
                              localState.postedOn === 'custom' ? 'Yes' : 'No'
                            }
                            onChange={() => {
                              setLocalState({
                                ...localState,
                                postedOn: 'custom',
                              });
                            }}
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio1"
                          >
                            Custom
                          </label>
                        </div>
                        {localState.postedOn === 'custom' && (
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
                                      localState?.fromDate
                                        ? moment(localState?.fromDate).format(
                                            'l'
                                          )
                                        : ''
                                    }
                                    placeholderText="From"
                                    autoComplete="off"
                                    maxDate={moment().toDate()}
                                    // minDate={
                                    //   localState?.toDate ?localState?.toDate : ""
                                    // }
                                    name="pickup_date"
                                    icon={
                                      <img
                                        src={datePickerImage.src}
                                        alt="datePciker"
                                        className="cursor-pointer"
                                      />
                                    }
                                    onChange={(e: any) =>
                                      setLocalState({
                                        ...localState,
                                        fromDate: e,
                                      })
                                    }
                                  />
                                </label>
                              </div>
                              <div className="col-md-6 col-lg-6 p-0 p-md-1  add-vehicle pt-1 pt-lg-0 pt-md-0">
                                <label className="w-100">
                                  <DatePicker
                                    showIcon
                                    value={
                                      localState?.toDate
                                        ? moment(localState?.toDate).format('l')
                                        : ''
                                    }
                                    autoComplete="off"
                                    placeholderText="To"
                                    maxDate={moment().toDate()}
                                    minDate={
                                      localState?.fromDate
                                        ? localState?.fromDate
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
                                    onChange={(e: any) =>
                                      setLocalState({
                                        ...localState,
                                        toDate: e,
                                      })
                                    }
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
              <div className="container mb-5">
                <div
                  className="row"
                  style={{
                    paddingBottom: '20px',
                  }}
                >
                  <>
                    <div className="col-md-6 col-lg-6">
                      <div className="mb-2">
                        <h2 className="sort-title">Transported By</h2>
                        <div className="d-flex flex-column">
                          <div className="form-check form-check-inline mt-2">
                            <input
                              checked={localState.transportedBy.includes('PPD')}
                              className="form-check-input"
                              type="checkbox"
                              onChange={() =>
                                setLocalState({
                                  ...localState,
                                  transportedBy: [
                                    ...localState.transportedBy,
                                    'PPD',
                                  ],
                                })
                              }
                              value=""
                              id="flexCheckChecked"
                            />
                            <label
                              className="form-check-label-1"
                              htmlFor="inlineRadio1"
                            >
                              PPD
                            </label>
                          </div>
                          <div className="form-check form-check-inline mt-2">
                            <input
                              className="form-check-input"
                              checked={localState.transportedBy.includes(
                                'Logistics'
                              )}
                              type="checkbox"
                              onChange={() =>
                                setLocalState({
                                  ...localState,
                                  transportedBy: [
                                    ...localState.transportedBy,
                                    'Logistics',
                                  ],
                                })
                              }
                              value=""
                              id="flexCheckChecked"
                            />
                            <label
                              className="form-check-label-1"
                              htmlFor="inlineRadio1"
                            >
                              Logistics
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="col-md-6 col-lg-6">
                      <div className="mb-2">
                        <h2 className="sort-title">Status</h2>
                        <div className="d-flex flex-column">
                          <div className="form-check form-check-inline mt-2">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              value=""
                              checked={localState.status.includes('OPEN')}
                              onChange={() =>
                                setLocalState({
                                  ...localState,
                                  status: [...localState.status, 'OPEN'],
                                })
                              }
                              id="flexCheckChecked"
                            />
                            <label
                              className="form-check-label-1"
                              htmlFor="inlineRadio1"
                            >
                              Open
                            </label>
                          </div>
                          <div className="form-check form-check-inline mt-2">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              checked={localState.status.includes(
                                'READY_FOR_PICKUP_SELLER'
                              )}
                              onChange={() =>
                                setLocalState({
                                  ...localState,
                                  status: [
                                    ...localState.status,
                                    'READY_FOR_PICKUP_SELLER',
                                  ],
                                })
                              }
                              value=""
                              id="flexCheckChecked"
                            />
                            <label
                              className="form-check-label-1"
                              htmlFor="inlineRadio1"
                            >
                              Ready for Pickup (seller)
                            </label>
                          </div>
                          <div className="form-check form-check-inline mt-2">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              checked={localState.status.includes('IN_TRANSIT')}
                              onChange={() =>
                                setLocalState({
                                  ...localState,
                                  status: [...localState.status, 'IN_TRANSIT'],
                                })
                              }
                              value=""
                              id="flexCheckChecked"
                            />
                            <label
                              className="form-check-label-1"
                              htmlFor="inlineRadio1"
                            >
                              In Transit
                            </label>
                          </div>
                          <div className="form-check form-check-inline mt-2">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              checked={localState.status.includes('PROCESSING')}
                              onChange={() =>
                                setLocalState({
                                  ...localState,
                                  status: [...localState.status, 'PROCESSING'],
                                })
                              }
                              value=""
                              id="flexCheckChecked"
                            />
                            <label
                              className="form-check-label-1"
                              htmlFor="inlineRadio1"
                            >
                              Processing
                            </label>
                          </div>
                          <div className="form-check form-check-inline mt-2">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              checked={localState.status.includes(
                                'READY_FOR_PICKUP_PPD'
                              )}
                              onChange={() =>
                                setLocalState({
                                  ...localState,
                                  status: [
                                    ...localState.status,
                                    'READY_FOR_PICKUP_PPD',
                                  ],
                                })
                              }
                              value=""
                              id="flexCheckChecked"
                            />
                            <label
                              className="form-check-label-1"
                              htmlFor="inlineRadio1"
                            >
                              Ready for Pickup (PPD)
                            </label>
                          </div>
                          <div className="form-check form-check-inline mt-2">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              checked={localState.status.includes('DELIVERED')}
                              onChange={() =>
                                setLocalState({
                                  ...localState,
                                  status: [...localState.status, 'DELIVERED'],
                                })
                              }
                              value=""
                              id="flexCheckChecked"
                            />
                            <label
                              className="form-check-label-1"
                              htmlFor="inlineRadio1"
                            >
                              Delivered
                            </label>
                          </div>
                          <div className="form-check form-check-inline mt-2">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              checked={localState.status.includes('RETURNED')}
                              onChange={() =>
                                setLocalState({
                                  ...localState,
                                  status: [...localState.status, 'RETURNED'],
                                })
                              }
                              value=""
                              id="flexCheckChecked"
                            />
                            <label
                              className="form-check-label-1"
                              htmlFor="inlineRadio1"
                            >
                              Returned
                            </label>
                          </div>
                          <div className="form-check form-check-inline mt-2">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              checked={localState.status.includes('CANCELLED')}
                              onChange={() =>
                                setLocalState({
                                  ...localState,
                                  status: [...localState.status, 'CANCELLED'],
                                })
                              }
                              value=""
                              id="flexCheckChecked"
                            />
                            <label
                              className="form-check-label-1"
                              htmlFor="inlineRadio1"
                            >
                              Cancelled
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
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
                    setLocalState({
                      sortBy: 'oldest_to_latest',
                      postedOn: '',
                      transportedBy: [],
                      status: [],
                      fromDate: null,
                      toDate: null,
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
                    const startDate = moment(localState.fromDate);
                    const endDate = moment(localState.toDate);

                    if (startDate.isAfter(endDate)) {
                      // Start date is after than end date
                      toast.error('Start date is greater than End date');
                      return;
                    }
                    setSelectFilter(localState);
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
