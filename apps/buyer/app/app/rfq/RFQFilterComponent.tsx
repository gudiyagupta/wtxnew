'use client';
// third party
import Select from 'react-select';
import { useEffect, useState } from 'react';
import DatePicker from 'react-datepicker';
import moment from 'moment';
// custom
import { DATEPICKER_ICON } from 'apps/buyer/assets';
import {
  isoDateToday,
  ThisMonthDate,
  ThisWeekDate,
} from 'apps/buyer/components/number-converter/utils';
// css
import 'react-datepicker/dist/react-datepicker.css';

const postedOnOptions = [
  { value: 'today', label: 'Today' },
  { value: 'this_week', label: 'This Week' },
  { value: 'this_month', label: 'This Month' },
  { value: 'custom', label: 'Custom' },
];

interface OptionType {
  value: string;
  label: string;
}

const options: OptionType[] = [
  { value: 'NEW_TO_OLD', label: 'Latest To Oldest' },
  { value: 'OLD_TO_NEW', label: 'Oldest To Latest' },
];

const typeOptions: OptionType[] = [
  { value: 'Open', label: 'Open RFQ' },
  { value: 'Invited', label: 'Invited RFQ' },
];

type PostedOnKey = 'today' | 'this_week' | 'this_month';

interface RFQFilterComponentProps {
  showSortBy?: boolean;
  showDateFilter?: boolean;
  showType?: boolean;
  filterProps?: any;
  setFilterProps?: any;
}

const RFQFilterComponent: React.FC<RFQFilterComponentProps> = ({
  showSortBy = true,
  showDateFilter = true,
  showType = false,
  filterProps,
  setFilterProps,
}) => {
  const [selectedOption, setSelectedOption] = useState<string>('');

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
  

  return (
    <div>
      {/* Sort by */}
      <div>
        <label className="fw-bold text-black mb-2">Sort by</label>
        <Select
          isSearchable={false}
          options={options}
          defaultValue={
            options.find((option) => option?.value === filterProps?.sort) || options[0]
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

      {/* Posted On */}
      <div className="mt-3">
        <label className="fw-bold text-black mb-2">Posted On</label>
        {postedOnOptions.map((option) => (
          <div key={option.value}>
            <input
              className="form-check-input me-2"
              type="radio"
              name="postedOn"
              id={option.value}
              value={option.value}
              checked={selectedOption === option?.value}
              onChange={() => handleDateChange(option.value)}
            />
            <label htmlFor={option.value} className="cursor-pointer">
              {option.label}
            </label>
          </div>
        ))}
        {/* Custom Date Range */}
        {selectedOption === 'custom' && (
          <div className="d-flex gap-2 flex-column">
            <DatePicker
              selected={dateRange?.fromDate}
              onChange={(date: Date) => {
                // console.log('🎈 fromDate', date);
                const formattedFromDate = moment(date)
                  .startOf('day')
                  .toISOString();
                // console.log('🎈 formatted fromDate', formattedFromDate);
                setDateRange({ fromDate: date, toDate: null });
                setFormattedDateRange({
                  fromDate: formattedFromDate,
                  toDate: null,
                });
              }}
              placeholderText="From"
              className="form-control"
              dateFormat="yyyy-MM-dd"
              // maxDate={dateRange?.toDate || undefined}
              maxDate={moment()?.toDate()}
              icon={
                <img
                  src={DATEPICKER_ICON.src}
                  alt="datePciker"
                  className="cursor-pointer"
                />
              }
              showIcon
            />
            <DatePicker
              selected={dateRange?.toDate}
              onChange={(date: Date) => {
                // console.log('🎈 toDate', date);

                const formattedToDate = moment(date).endOf('day').toISOString();
                // console.log('🎈 formatted toDate', formattedToDate);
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
              icon={
                <img
                  src={DATEPICKER_ICON.src}
                  alt="datePicker"
                  className="cursor-pointer"
                />
              }
              showIcon
            />
          </div>
        )}
      </div>

      {/* type */}
      {showType && (
        <div className="mt-3">
          <label className="fw-bold text-black mb-2">Type</label>
          {typeOptions.map((option, index) => (
            <div key={option.value}>
              <input
                className="form-check-input me-2"
                type="radio"
                name="type"
                id={option.value}
                value={option.value}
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
    </div>
  );
};

export default RFQFilterComponent;
