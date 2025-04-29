'use client';
import { DATEPICKER_ICON } from 'apps/buyer/assets';
import moment from 'moment';
import { useState } from 'react';
import DatePicker from 'react-datepicker';

import 'react-datepicker/dist/react-datepicker.css';

import Select from 'react-select';

type OptionType = {
  value: string;
  label: string;
};

const options: OptionType[] = [
  { value: 'OLD_TO_NEW', label: 'Oldest To Latest' },
  { value: 'NEW_TO_OLD', label: 'Latest To Oldest' },
];

const typeOptions: OptionType[] = [
  { value: 'Open', label: 'Open RFQ' },
  { value: 'Invited', label: 'Invited RFQ' },
];

interface RFQFilterComponentProps {
  showSortBy?: boolean;
  showDateFilter?: boolean;
  showType?: boolean;
}

const RFQFilterComponent: React.FC<RFQFilterComponentProps> = ({
  showSortBy = true,
  showDateFilter = true,
  showType = false,
}) => {
  const defaultValue = options[0]; // Recommended
  const handleChange = (selectedOption: OptionType | null) => {
    console.log('Selected:', selectedOption);
    // Handle selected option (you can set it in your state if needed)
  };

  const postedOnOptions = [
    { value: 'today', label: 'Today' },
    { value: 'this_week', label: 'This Week' },
    { value: 'this_month', label: 'This Month' },
    { value: 'custom', label: 'Custom' },
  ];

  const [selectedOption, setSelectedOption] = useState<string>('today');
  const [fromDate, setFromDate] = useState<Date | null>(null);
  const [toDate, setToDate] = useState<Date | null>(null);

  const handleOptionChange = (value: string) => {
    setSelectedOption(value);
    if (value !== 'custom') {
      setFromDate(null);
      setToDate(null);
    }
  };

  const [selectedType, setSelectedType] = useState<string>('open_rfq');

  return (
    <div>
      {/* Sort by */}
      <div>
        <label className="fw-bold text-black mb-2">Sort by</label>
        <Select
          options={options}
          defaultValue={defaultValue}
          onChange={handleChange}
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
              checked={selectedOption === option.value}
              onChange={() => handleOptionChange(option.value)}
            />
            <label htmlFor={option.value} style={{ cursor: 'pointer' }}>
              {option.label}
            </label>
          </div>
        ))}
        {/* Custom Date Range */}
        {selectedOption === 'custom' && (
          <div className="d-flex gap-2 flex-column">
            <DatePicker
              selected={fromDate}
              onChange={(date: Date) => setFromDate(date)}
              placeholderText="From"
              className="form-control"
              dateFormat="yyyy-MM-dd"
              maxDate={toDate || undefined}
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
              selected={toDate}
              onChange={(date: Date) => setToDate(date)}
              placeholderText="To"
              className="form-control"
              dateFormat="yyyy-MM-dd"
              minDate={fromDate || undefined}
              icon={
                <img
                  src={DATEPICKER_ICON.src}
                  alt="datePciker"
                  className="cursor-pointer"
                />
              }
              showIcon
            />
          </div>
        )}
      </div>

      {/* type */}
      <div className="mt-3">
        <label className="fw-bold text-black mb-2">Type</label>
        {typeOptions.map((option) => (
          <div key={option.value}>
            <input
              className="form-check-input me-2"
              type="radio"
              name="type"
              id={option.value}
              value={option.value}
              checked={selectedType === option.value}
              onChange={() => setSelectedType(option.value)}
            />
            <label htmlFor={option.value} style={{ cursor: 'pointer' }}>
              {option.label}
            </label>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RFQFilterComponent;
