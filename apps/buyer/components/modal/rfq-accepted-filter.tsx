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
  const [customAppectedShow, SetCUstomAcceptedShow] = useState(false);
  const {
    acceptedPpdCustomSelected,
    setAcceptedPpdCustomSelected,
    SetacceptedPpdFilter,
    SelectacceptetPpdFilter,
    setSelectacceptedPpdFilter,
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
                            checked={
                              SelectacceptetPpdFilter?.sort === 'OLD_TO_NEW'
                            }
                            onChange={() => {
                              setSelectacceptedPpdFilter({
                                ...SelectacceptetPpdFilter,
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
                              SelectacceptetPpdFilter?.sort === 'NEW_TO_OLD'
                            }
                            onChange={() => {
                              setSelectacceptedPpdFilter({
                                ...SelectacceptetPpdFilter,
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
                              SelectacceptetPpdFilter?.postedOn?.startDate ===
                                isoDateToday &&
                              SelectacceptetPpdFilter?.postedOn?.endDate ===
                                isoDateToday
                            }
                            onChange={() => {
                              setSelectacceptedPpdFilter({
                                ...SelectacceptetPpdFilter,
                                postedOn: {
                                  startDate: isoDateToday,
                                  endDate: isoDateToday,
                                },
                              });
                              setAcceptedPpdCustomSelected(false);
                              SetCUstomAcceptedShow(false);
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
                              SelectacceptetPpdFilter?.postedOn?.startDate ===
                                ThisWeekDate?.startDate &&
                              SelectacceptetPpdFilter?.postedOn?.endDate ===
                                ThisWeekDate?.endDate
                            }
                            onChange={() => {
                              setSelectacceptedPpdFilter({
                                ...SelectacceptetPpdFilter,
                                postedOn: ThisWeekDate,
                              });
                              setAcceptedPpdCustomSelected(false);
                              SetCUstomAcceptedShow(false);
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
                              SelectacceptetPpdFilter?.postedOn?.startDate ===
                                ThisNextWeekDate?.startDate &&
                              SelectacceptetPpdFilter?.postedOn?.endDate ===
                                ThisNextWeekDate?.endDate
                            }
                            onChange={() => {
                              setSelectacceptedPpdFilter({
                                ...SelectacceptetPpdFilter,
                                postedOn: ThisNextWeekDate,
                              });
                              setAcceptedPpdCustomSelected(false);
                              SetCUstomAcceptedShow(false);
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
                            checked={acceptedPpdCustomSelected}
                            onChange={() => {
                              setSelectacceptedPpdFilter({
                                ...SelectacceptetPpdFilter,
                                postedOn: {
                                  startDate: startDate,
                                  endDate: endDate,
                                },
                              });
                              setAcceptedPpdCustomSelected(true);
                              SetCUstomAcceptedShow(true);
                            }}
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio1"
                          >
                            Custom
                          </label>
                        </div>
                        {acceptedPpdCustomSelected && (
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
                                      acceptedPpdCustomSelected &&
                                      SelectacceptetPpdFilter?.postedOn
                                        ?.startDate
                                        ? moment(
                                            SelectacceptetPpdFilter?.postedOn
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
                                      setSelectacceptedPpdFilter({
                                        ...SelectacceptetPpdFilter,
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
                                      acceptedPpdCustomSelected &&
                                      SelectacceptetPpdFilter?.postedOn?.endDate
                                        ? moment(
                                            SelectacceptetPpdFilter?.postedOn
                                              ?.endDate
                                          )?.format('l')
                                        : ''
                                    }
                                    autoComplete="off"
                                    placeholderText="To"
                                    maxDate={moment().toDate()}
                                    minDate={
                                      SelectacceptetPpdFilter?.postedOn
                                        ?.startDate
                                        ? SelectacceptetPpdFilter?.postedOn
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
                                      setSelectacceptedPpdFilter({
                                        ...SelectacceptetPpdFilter,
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
                              checked={SelectacceptetPpdFilter?.type === 'Open'}
                              onChange={() => {
                                setSelectacceptedPpdFilter({
                                  ...SelectacceptetPpdFilter,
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
                              checked={
                                SelectacceptetPpdFilter?.type === 'Invited'
                              }
                              onChange={() => {
                                setSelectacceptedPpdFilter({
                                  ...SelectacceptetPpdFilter,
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
                        <h2 className="sort-title">Stage</h2>

                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="stage"
                            id="inlineRadio1"
                            value="Yes"
                            checked={
                              SelectacceptetPpdFilter?.stage?.[0] ===
                              'RFQ_Raised'
                            }
                            onChange={() => {
                              setSelectacceptedPpdFilter({
                                ...SelectacceptetPpdFilter,
                                stage: ['RFQ_Raised'],
                              });
                            }}
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio1"
                          >
                            RFQ Raised
                          </label>
                        </div>
                        <div className="form-check mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="stage"
                            id="inlineRadio1"
                            value="Yes"
                            checked={
                              SelectacceptetPpdFilter?.stage?.[0] ===
                              'PO_Received'
                            }
                            onChange={() => {
                              setSelectacceptedPpdFilter({
                                ...SelectacceptetPpdFilter,
                                stage: ['PO_Received'],
                              });
                            }}
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio1"
                          >
                            PO Received
                          </label>
                        </div>
                        <h2 className="sort-title mt-2">Update Type</h2>

                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="updateType"
                            id="inlineRadio1"
                            value="Yes"
                            checked={
                              SelectacceptetPpdFilter?.updateType ===
                              'New_Quote_Received'
                            }
                            onChange={() => {
                              setSelectacceptedPpdFilter({
                                ...SelectacceptetPpdFilter,
                                updateType: 'New_Quote_Received',
                              });
                            }}
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio1"
                          >
                            New Quotes Received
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
                              SelectacceptetPpdFilter?.updateType ===
                              'Quote_Updated'
                            }
                            onChange={() => {
                              setSelectacceptedPpdFilter({
                                ...SelectacceptetPpdFilter,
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
                    setAcceptedPpdCustomSelected(false);
                    SetacceptedPpdFilter({
                      sort: 'NEW_TO_OLD',
                      status: 'Accepted',
                    });
                    setSelectacceptedPpdFilter({
                      sort: 'NEW_TO_OLD',
                      status: 'Accepted',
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
                      SelectacceptetPpdFilter?.postedOn?.startDate
                    );
                    const endDate = moment(
                      SelectacceptetPpdFilter?.postedOn?.endDate
                    );

                    if (startDate.isAfter(endDate)) {
                      toast.error('Start date is greater than End date');
                      return;
                    }
                    SetacceptedPpdFilter(SelectacceptetPpdFilter);
                    setSelectacceptedPpdFilter(SelectacceptetPpdFilter);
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
