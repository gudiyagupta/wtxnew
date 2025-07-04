import React, { useEffect, useState } from 'react';
import moment from 'moment';
import toast from 'react-hot-toast';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import datePickerImage from '../../assets/datepicker.png';
import CloseIcon from '../../assets/Close.png';
import {
  isCurrentday,
  ThisWeekDate,
  ThisMonthDate,
} from '../number-converter/utils';
const postedOnOptions = [
  { value: 'today', label: 'Today' },
  { value: 'this_week', label: 'This Week' },
  { value: 'this_month', label: 'This Month' },
  { value: 'custom', label: 'Custom' },
];
const Filters = (props: any) => {
  const [dateRange, setDateRange] = useState<{
    fromDate: Date | null;
    toDate: Date | null;
  }>({
    fromDate: null,
    toDate: null,
  });
  const [formattedDateRange, setFormattedDateRange] = useState<{
    fromDate: string | null;
    toDate: string | null;
  }>({
    fromDate: null,
    toDate: null,
  });
  const {
    openfilter,
    selectedOption,
    setSelectedOption,
    setOpenFIlter,
    selctedTabIndex,
    selectOpenFIlter,
    setSelectOpenFIlter,
  } = props;

  console.log('seelctedtabindex', selctedTabIndex);
  type PostedOnKey = 'today' | 'this_week' | 'this_month';
  const handleDateChange = (value: string) => {
    setSelectedOption(value);

    const postedOnMap: Record<
      PostedOnKey,
      { startDate: string; endDate: string }
    > = {
      today: isCurrentday,
      this_week: ThisWeekDate,
      this_month: ThisMonthDate,
    };

    if (
      value !== 'custom' &&
      (['today', 'this_week', 'this_month'] as string[])?.includes(value)
    ) {
      // reset date range
      setDateRange({ fromDate: null, toDate: null });
      setFormattedDateRange({ fromDate: null, toDate: null });
      // update filter (!custom)
      setSelectOpenFIlter((prev: any) => ({
        ...prev,
        postedOn: postedOnMap[value as PostedOnKey], // map the value to the corresponding date
      }));
    }
  };
  useEffect(() => {
    if (formattedDateRange?.fromDate && formattedDateRange?.toDate) {
      setSelectOpenFIlter((prev: any) => ({
        ...prev,
        postedOn: {
          startDate: formattedDateRange?.fromDate,
          endDate: formattedDateRange?.toDate,
        },
      }));
    }
  }, [formattedDateRange]);
  console.log('seelctedopt', selectedOption);
  const dateLabel = 'Posted On';
  // runs only when selected tab index changes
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
              style={{ left: '93%', top: '3%' }}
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
                            checked={selectOpenFIlter?.sortBy === 'asc'}
                            onChange={() => {
                              setSelectOpenFIlter({
                                ...selectOpenFIlter,
                                sortBy: 'asc',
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
                            checked={selectOpenFIlter?.sortBy === 'desc'}
                            onChange={() => {
                              setSelectOpenFIlter({
                                ...selectOpenFIlter,
                                sortBy: 'desc',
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
                      <h6 className="sort-title">
                        {selctedTabIndex === '0'
                          ? 'Open RFQ'
                          : selctedTabIndex === '1'
                          ? 'Invited RFQ'
                          : selctedTabIndex === '2'
                          ? 'Ongoing RFQ'
                          : selctedTabIndex === '3'
                          ? 'Accepted RFQ'
                          : selctedTabIndex === '4'
                          ? 'Rejected RFQ'
                          : ''}
                      </h6>

                      <div className="mt-3">
                        <label className="fw-bold text-black mb-2">
                          {dateLabel}
                        </label>
                        {postedOnOptions.map((option) => (
                          <div key={option?.value}>
                            <input
                              className="form-check-input me-2"
                              type="radio"
                              name="postedOn"
                              id={option?.value}
                              value={option?.value}
                              checked={selectedOption === option?.value}
                              onChange={() => handleDateChange(option?.value)}
                            />
                            <label
                              htmlFor={option.value}
                              className="cursor-pointer"
                            >
                              {option?.label}
                            </label>
                          </div>
                        ))}
                        {/* Custom Date Range */}
                        {selectedOption === 'custom' && (
                          <div className="d-flex gap-2 flex-row data-picker">
                            {/* From */}
                            <DatePicker
                              selected={dateRange?.fromDate}
                              onChange={(date: Date) => {
                                const formattedFromDate = moment(date)
                                  .startOf('day')
                                  .toISOString();
                                setDateRange({ fromDate: date, toDate: null });
                                setFormattedDateRange({
                                  fromDate: formattedFromDate,
                                  toDate: null,
                                });
                              }}
                              placeholderText="From"
                              className="form-control"
                              dateFormat="yyyy-MM-dd"
                              maxDate={moment()?.toDate()}
                              icon={
                                <img
                                  src={datePickerImage.src}
                                  alt="datePicker"
                                  className="cursor-pointer mt-2"
                                />
                              }
                              toggleCalendarOnIconClick
                              showIcon
                            />
                            {/* To */}
                            <DatePicker
                              selected={dateRange?.toDate}
                              onChange={(date: Date) => {
                                const formattedToDate = moment(date)
                                  .endOf('day')
                                  .toISOString();
                                setDateRange({ ...dateRange, toDate: date });
                                setFormattedDateRange({
                                  ...formattedDateRange,
                                  toDate: formattedToDate,
                                });
                              }}
                              placeholderText="To"
                              className="form-control"
                              dateFormat="yyyy-MM-dd"
                              minDate={dateRange?.fromDate || undefined}
                              maxDate={moment()?.toDate()}
                              icon={
                                <img
                                  src={datePickerImage.src}
                                  alt="datePicker"
                                  className="cursor-pointer mt-2"
                                />
                              }
                              toggleCalendarOnIconClick
                              showIcon
                            />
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

                    setOpenFIlter({
                      sortBy: 'desc',
                    });
                    setSelectOpenFIlter({
                      sortBy: 'desc',
                    });
                    setSelectedOption("")
                    props?.onClose();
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
                      selectOpenFIlter?.postedOn?.startDate
                    );
                    const endDate = moment(selectOpenFIlter?.postedOn?.endDate);

                    if (startDate.isAfter(endDate)) {
                      toast.error('Start date is greater than End date');
                      return;
                    }
                    setOpenFIlter(selectOpenFIlter);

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
