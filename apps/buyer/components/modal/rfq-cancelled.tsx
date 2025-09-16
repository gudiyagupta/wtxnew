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
  const [showCancelFilter, SetShowCancelFIlter] = useState(false);
  const {
    CancelleldcustomSelected,
    setCancelledCustomSelected,
    SetCancelledFilter,
    SelectCancelledFilter,
    setSelectCancelledFilter,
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
                              SelectCancelledFilter?.sort === 'OLD_TO_NEW'
                            }
                            onChange={() => {
                              setSelectCancelledFilter({
                                ...SelectCancelledFilter,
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
                              SelectCancelledFilter?.sort === 'NEW_TO_OLD'
                            }
                            onChange={() => {
                              setSelectCancelledFilter({
                                ...SelectCancelledFilter,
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
                              SelectCancelledFilter?.postedOn?.startDate ===
                                isoDateToday?.startDate &&
                              SelectCancelledFilter?.postedOn?.endDate ===
                                isoDateToday?.endDate
                            }
                            onChange={() => {
                              setSelectCancelledFilter({
                                ...SelectCancelledFilter,
                                postedOn: isoDateToday,
                              });

                              setCancelledCustomSelected(false);
                              SetShowCancelFIlter(false);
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
                              SelectCancelledFilter?.postedOn?.startDate ===
                                ThisWeekDate?.startDate &&
                              SelectCancelledFilter?.postedOn?.endDate ===
                                ThisWeekDate?.endDate
                            }
                            onChange={() => {
                              setSelectCancelledFilter({
                                ...SelectCancelledFilter,
                                postedOn: ThisWeekDate,
                              });
                              setCancelledCustomSelected(false);
                              SetShowCancelFIlter(false);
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
                              SelectCancelledFilter?.postedOn?.startDate ===
                                ThisMonthDate?.startDate &&
                              SelectCancelledFilter?.postedOn?.endDate ===
                                ThisMonthDate?.endDate
                            }
                            onChange={() => {
                              setSelectCancelledFilter({
                                ...SelectCancelledFilter,
                                postedOn: ThisMonthDate,
                              });
                              setCancelledCustomSelected(false);
                              SetShowCancelFIlter(false);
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
                            checked={CancelleldcustomSelected}
                            onChange={() => {
                              setSelectCancelledFilter({
                                ...SelectCancelledFilter,
                                postedOn: {
                                  startDate: startDate,
                                  endDate: endDate,
                                },
                              });
                              setCancelledCustomSelected(true);
                              SetShowCancelFIlter(true);
                            }}
                          />
                          <label
                            className="form-check-label-1"
                            htmlFor="inlineRadio1"
                          >
                            Custom
                          </label>
                        </div>
                        {CancelleldcustomSelected && (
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
                                      CancelleldcustomSelected &&
                                      SelectCancelledFilter?.postedOn?.startDate
                                        ? moment(
                                            SelectCancelledFilter?.postedOn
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
                                      const formattedDate = moment(e)
                                        .startOf('day')
                                        .toISOString();
                                      setSelectCancelledFilter({
                                        ...SelectCancelledFilter,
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
                                      CancelleldcustomSelected &&
                                      SelectCancelledFilter?.postedOn?.endDate
                                        ? moment(
                                            SelectCancelledFilter?.postedOn
                                              ?.endDate
                                          )?.format('l')
                                        : ''
                                    }
                                    autoComplete="off"
                                    placeholderText="To"
                                    maxDate={moment().toDate()}
                                    minDate={
                                      SelectCancelledFilter?.postedOn?.startDate
                                        ? SelectCancelledFilter?.postedOn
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
                                      const formattedDate = moment(e)
                                        .endOf('day')
                                        .toISOString();
                                      setSelectCancelledFilter({
                                        ...SelectCancelledFilter,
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
              <div
                className="w-100 d-flex"
                style={{ justifyContent: 'space-between' }}
              >
                <button
                  className="btn-internal-4 mb-8"
                  data-dismiss="modal"
                  onClick={(e: any) => {
                    e.preventDefault();
                    setCancelledCustomSelected(false);
                    SetCancelledFilter({
                      sort: 'NEW_TO_OLD',
                      status: 'Cancelled',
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
                    setSelectCancelledFilter({
                      sort: 'NEW_TO_OLD',
                      status: 'Cancelled',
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
                      SelectCancelledFilter?.postedOn?.startDate
                    );
                    const endDate = moment(
                      SelectCancelledFilter?.postedOn?.endDate
                    );

                    if (startDate.isAfter(endDate)) {
                      toast.error('Start date is greater than End date');
                      return;
                    }
                    SetCancelledFilter(SelectCancelledFilter);
                    setSelectCancelledFilter(SelectCancelledFilter);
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
