/* eslint-disable-next-line */
'use client';
import DatePicker from 'react-datepicker';
import Plus from './plus.png';
import Filter from './filter.png';
import { useState } from 'react';

import 'react-datepicker/dist/react-datepicker.css';
import Image from 'next/image';

export interface TableHeaderProps {
  searchPlaceholder?: string;
  statusOptions: string[];
  handleChange?: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  isCalendar: boolean;
  selctedTabIndex: number | string;
  SearchValue: string;
}

export function TableHeader(props: any) {
  const [startDate, setStartDate] = useState(new Date());

  const handleOnChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (props.onChange) {
      props.onChange(event);
    }
  };
  const handleFilterChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    if (props.handleChange) {
      props.handleChange(event);
    }
  };

  const handleFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
  };

  return (
    <div className="w-100">
      <div className="px-0 px-sm-6 py-6 pe-sm-0">
        <div className="d-flex justify-content-end mobile-filters">
          {/* form */}
          {props?.searchPlaceholder && (
            <div className="col-lg-3 col-md-4 mb-2 mb-lg-0 col-xs-12">
              <form
                className="d-flex"
                role="search"
                onSubmit={handleFormSubmit}
              >
                <div className="position-relative">
                  <input
                    className="form-control search-input"
                    type="search"
                    placeholder={props.searchPlaceholder}
                    aria-label="Search"
                    onChange={handleOnChange}
                    value={props?.SearchValue}
                  />
                  <Image
                    src="/data/Search.png"
                    className="search-icon"
                    alt="search"
                    width={16}
                    height={16}
                  />
                </div>
              </form>
            </div>
          )}
          {/* select option */}
          {props?.dropdown && (
            <div className="col-lg-2 col-md-4 mar10 col-xs-12">
              <select
                className="form-select mx-2"
                onChange={(e: any) => handleFilterChange(e)}
              >
                {props.statusOptions.map((option: any) => (
                  <option key={option} value={option.toLowerCase()}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          )}
          {props?.isCalendar && (
            <div className="col-lg-3 col-md-4 col-sm-12 mt-2 mt-sm-0 col-xs-12">
              <DatePicker
                showIcon
                icon={
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="1em"
                    height="1em"
                    viewBox="0 0 48 48"
                  >
                    <mask id="ipSApplication0">
                      <g
                        fill="none"
                        stroke="#fff"
                        strokeLinejoin="round"
                        strokeWidth="4"
                      >
                        <path
                          strokeLinecap="round"
                          d="M40.04 22v20h-32V22"
                        ></path>
                        <path
                          fill="#fff"
                          d="M5.842 13.777C4.312 17.737 7.263 22 11.51 22c3.314 0 6.019-2.686 6.019-6a6 6 0 0 0 6 6h1.018a6 6 0 0 0 6-6c0 3.314 2.706 6 6.02 6c4.248 0 7.201-4.265 5.67-8.228L39.234 6H8.845l-3.003 7.777Z"
                        ></path>
                      </g>
                    </mask>
                    <path
                      fill="currentColor"
                      d="M0 0h48v48H0z"
                      mask="url(#ipSApplication0)"
                    ></path>
                  </svg>
                }
                selected={startDate}
                onChange={(date: any) => setStartDate(date)}
              />
            </div>
          )}
          {props.customFilter && (
            <button
              className="btn-filter"
              style={{ marginRight: '10px' }}
              onClick={
                props?.selctedTabIndex == 1 || props?.selctedTabIndex == 2
                  ? props?.onFilter2
                  : props?.onFilter
              }
            >
              <span style={{ marginRight: '5px' }}>
                {' '}
                <img src={Filter?.src} alt="add" />
              </span>
              Filters
            </button>
          )}
          {props.add && (
            <button
              className="btn-add"
              style={{ marginRight: '10px' }}
              onClick={props?.onAdd}
            >
              <span>
                <img src={Plus?.src} alt="add" />
              </span>{' '}
              {props.add}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default TableHeader;
