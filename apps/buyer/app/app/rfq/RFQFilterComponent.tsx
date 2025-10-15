'use client';
// third party
import Select from 'react-select';
import { useEffect, useState } from 'react';
import DatePicker from 'react-datepicker';
import moment from 'moment';
import Slider from 'rc-slider';
// custom
import useRfq from './useRfq';
import { DATEPICKER_ICON } from 'apps/buyer/assets';
import {
  isoDateToday,
  ThisMonthDate,
  ThisWeekDate,
} from 'apps/buyer/components/number-converter/utils';
import Star from 'apps/buyer/components/star/star';
import { RFQFilterProps } from './interface';import {
  Button,
  Card,
  Col,
  Container,
  Form,
  Modal,
  Row,
  Spinner,
} from 'react-bootstrap';

// css
import 'react-datepicker/dist/react-datepicker.css';
import 'rc-slider/assets/index.css';
import './rfq.css';

type PostedOnKey = 'today' | 'this_week' | 'this_month';

interface RFQFilterComponentProps {
  showType?: boolean;
  showRating?: boolean;
  showPriceRange?: boolean;
  showStatus?: boolean;
  showUpdateType?: boolean;
  showrankType?:boolean;
  isQuoteList?: boolean;
  dateLabel?: string;
  status?: string;
  TabType?: string;
  filterProps: RFQFilterProps;
  setFilterProps: React.Dispatch<React.SetStateAction<RFQFilterProps>>;
  setCurrentPage?: React.Dispatch<React.SetStateAction<number>>;
  type?: string;
}

const RFQFilterComponent: React.FC<RFQFilterComponentProps> = ({
  showType = false,
  showRating = false,
  showPriceRange = false,
  showStatus = false,
  showUpdateType = false,
  isQuoteList = false,
  showrankType,
  dateLabel = 'Posted On',
  status = '',
  TabType = '',
  type,
  filterProps,
  setFilterProps,
  setCurrentPage,
}) => {
  const {
    options,
    postedOnOptions,
    typeOptions,
    statusOptions,
    updateTypeOptions,
    getCreatedFor,
  } = useRfq();
  // postedOn
  const [selectedOption, setSelectedOption] = useState<string>('');

  // date range to show in input
  const [dateRange, setDateRange] = useState<{
    fromDate: Date | null;
    toDate: Date | null;
  }>({
    fromDate: null,
    toDate: null,
  });

  // formatted date range for payload
  const [formattedDateRange, setFormattedDateRange] = useState<{
    fromDate: string | null;
    toDate: string | null;
  }>({
    fromDate: null,
    toDate: null,
  });

  // rating
  const [selectedRating, setSelectedRating] = useState<string>('all');

  // price range
  const [priceRangeValue, setPriceRangeValue] = useState<[number, number]>([
    0, 100000,
  ]);
  const [debouncedPriceRange, setDebouncedPriceRange] =
    useState<[number, number]>(priceRangeValue);

  // update 'postedOn' filter (!custom)
  const handleDateChange = (value: string) => {
    setSelectedOption(value);

    const postedOnMap: Record<
      PostedOnKey,
      { startDate: string; endDate: string }
    > = {
      today: isoDateToday,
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
      setFilterProps({
        ...filterProps,
        postedOn: postedOnMap[value as PostedOnKey],
      });
    }
  };

  // if 'custom' formattedDateRange -> update filterProps
  useEffect(() => {
    if (formattedDateRange?.fromDate && formattedDateRange?.toDate) {
      setFilterProps({
        ...filterProps,
        postedOn: {
          startDate: formattedDateRange?.fromDate,
          endDate: formattedDateRange?.toDate,
        },
      });
    }
  }, [formattedDateRange]);

  // update debouncedPriceRange after 2 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedPriceRange(priceRangeValue);
    }, 2000);

    return () => clearTimeout(timer); // clears timeout on new input
  }, [priceRangeValue]);

  // apply filterProps when debounced range changes
  useEffect(() => {
    if (showPriceRange) {
      setFilterProps({
        ...filterProps,
        price: {
          min: debouncedPriceRange[0],
          max: debouncedPriceRange[1],
        },
      });
    }
  }, [showPriceRange, debouncedPriceRange]);

  return (
    <div className='d-flex flex-row flex-wrap flex-md-column justify-content-between'>
      {/* Sort by */}
      <div>
        <label className="fw-bold text-black mb-2">Sort by</label>
        <Select
          isSearchable={false}
          options={options}
          value={
            options?.find((option) => option?.value === filterProps?.sort) ||
            options?.[0]
          }
          onChange={(e) => {
            setFilterProps({
              ...filterProps,
              sort: e?.value,
            });
          }}
          styles={{
            control: (provided) => ({
              ...provided,
              borderRadius: '8px',
              padding: '2px',
            }),
            menu: (provided) => ({
              ...provided,
              borderRadius: '8px',
            }),
          }}
        />
      </div>
    
    
      {
              showrankType &&
      <div
  className="d-flex flex-wrap align-items-center justify-content-between mb-2 mt-3"
  style={{ gap: "8px" }}
>
  <h6 className="sort-title mb-0">AI Recommendation</h6>

  <Form.Check
    type="switch"
    id="ai-recommendation-switch"
    checked={filterProps?.rankSort || false}
    onChange={(e) =>
      setFilterProps({
        ...filterProps,
        rankSort: e.target.checked,
      })
    }
  />
</div>
      }



      {/* Posted On */}
      <div className="mt-3">
        <label className="fw-bold text-black mb-2">{dateLabel}</label>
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
            <label htmlFor={option.value} className="cursor-pointer">
              {option?.label}
            </label>
          </div>
        ))}
        {/* Custom Date Range */}
        {selectedOption === 'custom' && (
          <div className="d-flex gap-2 flex-column">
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
                  src={DATEPICKER_ICON?.src}
                  alt="datePicker"
                  className="cursor-pointer"
                />
              }
              toggleCalendarOnIconClick
              showIcon
            />
            {/* To */}
            <DatePicker
              selected={dateRange?.toDate}
              onChange={(date: Date) => {
                const formattedToDate = moment(date).endOf('day').toISOString();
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
                  src={DATEPICKER_ICON.src}
                  alt="datePicker"
                  className="cursor-pointer"
                />
              }
              toggleCalendarOnIconClick
              showIcon
            />
          </div>
        )}
      </div>

      {/* type */}
      {showType && (
        <div className="mt-3">
          <label className="fw-bold text-black mb-2">Type</label>
          {typeOptions?.map((option, index) => (
            <div key={index}>
              <input
                className="form-check-input me-2"
                type="radio"
                name="type"
                id={option?.value}
                value={option?.value}
                checked={
                  filterProps?.type
                    ? filterProps?.type === option?.value
                    : false
                }
                onChange={() => {
                  setFilterProps({
                    ...filterProps,
                    type: option?.value,
                  });
                }}
              />
              <label htmlFor={option?.value} className="cursor-pointer">
                {option?.label}
              </label>
            </div>
          ))}
        </div>
      )}

      {/* status */}
      {showStatus && (
        <div className="mt-3">
          <label className="fw-bold text-black mb-2">Status</label>
          {statusOptions?.map((option, index) => (
            <div key={index}>
              <input
                className="form-check-input me-2"
                type="radio"
                name="active"
                id={option?.label}
                value={option?.label}
                checked={filterProps?.active === option?.value}
                onChange={() => {
                  setFilterProps({
                    ...filterProps,
                    active: option?.value,
                  });
                }}
              />
              <label htmlFor={option?.label} className="cursor-pointer">
                {option?.label}
              </label>
            </div>
          ))}
        </div>
      )}

      {/* update type */}
      {showUpdateType && (
        <div className="mt-3">
          <label className="fw-bold text-black mb-2">Update Type</label>
          {updateTypeOptions?.map((option, index) => (
            <div key={index} className="d-flex">
              <input
                className="form-check-input me-2"
                type="radio"
                name="updateType"
                id={option?.value}
                value={option?.value}
                checked={
                  filterProps?.updateType
                    ? filterProps?.updateType === option?.value
                    : false
                }
                onChange={() => {
                  setFilterProps({
                    ...filterProps,
                    updateType: option?.value,
                  });
                }}
              />
              <label htmlFor={option?.value} className="cursor-pointer">
                {option?.label}
              </label>
            </div>
          ))}
        </div>
      )}

      {/* price range */}
      {showPriceRange && (
        <div className="mt-3">
          <h2 className="sort-title">Overall Estimated Amount</h2>
          <div className="mb-2">
            ${priceRangeValue[0]} to ${priceRangeValue[1]}
          </div>
          <div className="mx-1">
            <Slider
              range
              className="gray-slider"
              min={0}
              max={100000}
              value={priceRangeValue}
              onChange={(value) => {
                const [minValue, maxValue] = value as [number, number];
                setPriceRangeValue([minValue, maxValue]);
              }}
            />
          </div>
          {/* manual price input */}
          <div className="d-flex flex-wrap gap-2 mb-2 mt-2">
            <input
              type="number"
              placeholder="min"
              className="form-control"
              style={{ width: '100px', minWidth: '100px', flex: '1 1 auto' }}
              value={priceRangeValue[0]}
              min={0}
              max={priceRangeValue[1]}
              onChange={(e) => {
                const minValue = Number(e.target.value);
                setPriceRangeValue([minValue, priceRangeValue[1]]);
              }}
            />
            <input
              type="number"
              placeholder="max"
              className="form-control"
              style={{ width: '100px', minWidth: '100px', flex: '1 1 auto' }}
              value={priceRangeValue[1]}
              min={priceRangeValue[0]}
              max={100000}
              onChange={(e) => {
                const maxValue = Number(e?.target?.value);
                setPriceRangeValue([priceRangeValue[0], maxValue]);
              }}
            />
          </div>
        </div>
      )}

      {/* rating */}
      {showRating && (
        <div className="mt-3">
          <h2 className="sort-title">
            {type === 'Transx'
              ? 'Delivery Rating'
              : type === 'Ppd'
              ? 'Order Rating'
              : 'Product Rating'}
          </h2>
          <div className="d-flex flex-column">
            {/* All Ratings option */}
            <div className="d-flex">
              <input
                className="form-check-input"
                type="radio"
                name="starRating"
                id="rating-all"
                value="all"
                checked={selectedRating === 'all'}
                onChange={() => {
                  setSelectedRating('all');
                  // remove 'minRating' from the filter state
                  const { minRating, ...rest } = filterProps;
                  setFilterProps(rest);
                }}
              />
              <label htmlFor="rating-all" className="ms-1">
                All Ratings
              </label>
            </div>
            {/* mapping of rating stars */}
            {[1, 2, 3, 4, 5].reverse().map((star, index) => (
              <div key={index} className="d-flex">
                <input
                  className="form-check-input"
                  type="radio"
                  name="starRating"
                  id={`rating-${star}`}
                  value={filterProps?.minRating}
                  checked={
                    filterProps?.minRating?.toString() === star?.toString()
                  }
                  onChange={() => {
                    setSelectedRating(star?.toString());
                    setFilterProps({
                      ...filterProps,
                      minRating: star,
                    });
                  }}
                />

                {/* rating star */}
                <div className="d-flex w-100">
                  <Star key={index} rating={star} maxRating={5} />
                  {/* label with the rating number */}
                  <label htmlFor={`rating-${star}`} className="me-1 ms-1">
                    {star === 5 ? '(5.0)' : `(${star}.0 & up)`}
                  </label>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reset Button */}
      <div className="mt-4">
        <button
          type="button"
          className="p-1 rounded-2 text-bg-white text-black-50 w-100 border custom-hover"
          onClick={() => {
            if (setCurrentPage) setCurrentPage(0);
            setSelectedOption('');
            setDateRange({ fromDate: null, toDate: null });
            setFormattedDateRange({ fromDate: null, toDate: null });
            setSelectedRating('all');
            setPriceRangeValue([0, 100000]);
            setFilterProps({
              sort: options[0]?.value,
              ...(!isQuoteList && {
                status: status,
                createdFor: getCreatedFor(TabType),
              }),
            });
          }}
        >
          Reset
        </button>
      </div>
    </div>
  );
};

export default RFQFilterComponent;
