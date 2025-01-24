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

const Filters = (props: any) => {
  const [startDate, SetStartDate] = useState('');
  const [endDate, SetSEndDate] = useState('');
  const [showSellerAccepted, setShowSellerAccepted] = useState(false);
  const {
    acceptedSellerCustomSelected,
    setAcceptedSellerCustomSelected,
    SetacceptedSellerFilter,
    SelectacceptedSellerFilter,
    setSelectacceptedsellerfilter,
    TabType,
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
                              SelectacceptedSellerFilter?.sort === 'OLD_TO_NEW'
                            }
                            onChange={() => {
                              setSelectacceptedsellerfilter({
                                ...SelectacceptedSellerFilter,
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
                            id="inlineRadio2"
                            checked={
                              SelectacceptedSellerFilter?.sort === 'NEW_TO_OLD'
                            }
                            onChange={() => {
                              setSelectacceptedsellerfilter({
                                ...SelectacceptedSellerFilter,
                                sort: 'NEW_TO_OLD',
                              });
                            }}
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio2"
                          >
                            Latest To Oldest
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6 col-lg-6">
                    <div className="mb-2">
                      <h2 className="sort-title">Accepted On</h2>
                      <div className="d-flex flex-column">
                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="postedOn"
                            id="inlineRadio3"
                            checked={
                              SelectacceptedSellerFilter?.postedOn
                                ?.startDate === isoDateToday &&
                              SelectacceptedSellerFilter?.postedOn?.endDate ===
                                isoDateToday
                            }
                            onChange={() => {
                              setSelectacceptedsellerfilter({
                                ...SelectacceptedSellerFilter,
                                postedOn: {
                                  startDate: isoDateToday,
                                  endDate: isoDateToday,
                                },
                              });
                              setAcceptedSellerCustomSelected(false);
                              setShowSellerAccepted(false);
                            }}
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio3"
                          >
                            Today
                          </label>
                        </div>
                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="postedOn"
                            id="inlineRadio4"
                            value="Yes"
                            checked={
                              SelectacceptedSellerFilter?.postedOn
                                ?.startDate === ThisWeekDate?.startDate &&
                              SelectacceptedSellerFilter?.postedOn?.endDate ===
                                ThisWeekDate?.endDate
                            }
                            onChange={() => {
                              setSelectacceptedsellerfilter({
                                ...SelectacceptedSellerFilter,
                                postedOn: ThisWeekDate,
                              });
                              setAcceptedSellerCustomSelected(false);
                              setShowSellerAccepted(false);
                            }}
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio4"
                          >
                            This Week
                          </label>
                        </div>
                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="postedOn"
                            id="inlineRadio5"
                            value="Yes"
                            checked={
                              SelectacceptedSellerFilter?.postedOn
                                ?.startDate === ThisMonthDate?.startDate &&
                              SelectacceptedSellerFilter?.postedOn?.endDate ===
                                ThisMonthDate?.endDate
                            }
                            onChange={() => {
                              setSelectacceptedsellerfilter({
                                ...SelectacceptedSellerFilter,
                                postedOn: ThisMonthDate,
                              });
                              setAcceptedSellerCustomSelected(false);
                              setShowSellerAccepted(false);
                            }}
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio5"
                          >
                            This Month
                          </label>
                        </div>

                        <div className="form-check form-check-inline mt-2">
                          <input
                            className="form-check-input"
                            type="radio"
                            name="postedOn"
                            id="inlineRadio6"
                            checked={acceptedSellerCustomSelected}
                            onChange={() => {
                              setSelectacceptedsellerfilter({
                                ...SelectacceptedSellerFilter,
                                postedOn: {
                                  startDate: startDate,
                                  endDate: endDate,
                                },
                              });
                              setAcceptedSellerCustomSelected(true);
                              setShowSellerAccepted(true);
                            }}
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio6"
                          >
                            Custom
                          </label>
                        </div>
                        {acceptedSellerCustomSelected && (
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
                                      acceptedSellerCustomSelected &&
                                      SelectacceptedSellerFilter?.postedOn
                                        ?.startDate
                                        ? moment(
                                            SelectacceptedSellerFilter?.postedOn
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
                                      setSelectacceptedsellerfilter({
                                        ...SelectacceptedSellerFilter,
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
                                      acceptedSellerCustomSelected &&
                                      SelectacceptedSellerFilter?.postedOn
                                        ?.endDate
                                        ? moment(
                                            SelectacceptedSellerFilter?.postedOn
                                              ?.endDate
                                          )?.format('l')
                                        : ''
                                    }
                                    autoComplete="off"
                                    placeholderText="To"
                                    maxDate={moment().toDate()}
                                    minDate={
                                      SelectacceptedSellerFilter?.postedOn
                                        ?.startDate
                                        ? SelectacceptedSellerFilter?.postedOn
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
                                      setSelectacceptedsellerfilter({
                                        ...SelectacceptedSellerFilter,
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
              {TabType === 'Seller' && (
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
                                id="inlineRadio7"
                                checked={
                                  SelectacceptedSellerFilter?.type === 'Open'
                                }
                                onChange={() => {
                                  setSelectacceptedsellerfilter({
                                    ...SelectacceptedSellerFilter,
                                    type: 'Open',
                                  });
                                }}
                              />
                              <label
                                className="form-check-label-1"
                                htmlFor="inlineRadio7"
                              >
                                Open RFQ
                              </label>
                            </div>
                            <div className="form-check form-check-inline mt-2">
                              <input
                                className="form-check-input"
                                type="radio"
                                name="type"
                                id="inlineRadio8"
                                checked={
                                  SelectacceptedSellerFilter?.type === 'Invited'
                                }
                                onChange={() => {
                                  setSelectacceptedsellerfilter({
                                    ...SelectacceptedSellerFilter,
                                    type: 'Invited',
                                  });
                                }}
                              />
                              <label
                                className="form-check-label-1"
                                htmlFor="inlineRadio8"
                              >
                                Invited RFQ
                              </label>
                            </div>
                          </div>
                        </div>
                      </div>
                    </>
                  </div>
                </div>
              )}

              <div
                className="w-100 d-flex"
                style={{ justifyContent: 'space-between' }}
              >
                <button
                  className="btn-internal-4 mb-8"
                  data-dismiss="modal"
                  onClick={(e: any) => {
                    e.preventDefault();
                    setAcceptedSellerCustomSelected(false);
                    SetacceptedSellerFilter({
                      sort: 'NEW_TO_OLD',
                      status: 'Accepted',
                      createdFor:
                        TabType === 'Seller'
                          ? 'Seller'
                          : TabType === 'PPD'
                          ? 'PPD'
                          : TabType === 'TransX'
                          ? 'Transx'
                          : '',
                      type:
                        TabType === 'Seller'
                          ? undefined
                          : TabType === 'PPD'
                          ? 'Open'
                          : undefined,
                    });
                    setSelectacceptedsellerfilter({
                      sort: 'NEW_TO_OLD',
                      status: 'Accepted',
                      createdFor:
                        TabType === 'Seller'
                          ? 'Seller'
                          : TabType === 'PPD'
                          ? 'PPD'
                          : TabType === 'TransX'
                          ? 'Transx'
                          : '',
                      type:
                        TabType === 'Seller'
                          ? undefined
                          : TabType === 'PPD'
                          ? 'Open'
                          : undefined,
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
                      SelectacceptedSellerFilter?.postedOn?.startDate
                    );
                    const endDate = moment(
                      SelectacceptedSellerFilter?.postedOn?.endDate
                    );

                    if (startDate.isAfter(endDate)) {
                      toast.error('Start date is greater than End date');
                      return;
                    }
                    SetacceptedSellerFilter(SelectacceptedSellerFilter);
                    setSelectacceptedsellerfilter(SelectacceptedSellerFilter);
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
