/* eslint-disable-next-line */
'use client';
import DatePicker from 'react-datepicker';
import { useState } from 'react';
import Image from 'next/image';
// img
import Plus from './plus.png';
import Filter from './filter.png';
import SEARCHBAR_ICON from './Search.png';
// css
import 'react-datepicker/dist/react-datepicker.css';
import './table-header.css';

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
  const [open1, setOpen1] = useState(false);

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
    <div className="seller-table-header w-100 ">
      <div className="seller-table-header__row">
        {props?.searchPlaceholder && (
          <div className="seller-table-header__search">
            <form role="search" onSubmit={handleFormSubmit}>
              <div className="position-relative">
                <input
                  className="seller-table-header__input"
                  type="search"
                  placeholder={props.searchPlaceholder}
                  aria-label="Search"
                  onChange={handleOnChange}
                  value={props?.SearchValue ?? ''}
                />
                <Image
                  src={SEARCHBAR_ICON}
                  className="seller-table-header__search-icon"
                  alt="search"
                  width={16}
                  height={16}
                />
              </div>
            </form>
          </div>
        )}

        {props?.dropdown && (
          <div className="seller-table-header__select-wrapper">
            <select
              className="seller-table-header__select"
              onChange={(e: any) => handleFilterChange(e)}
              defaultValue={props?.statusOptions?.[0]?.toLowerCase()}
            >
              {props?.statusOptions?.map((option: any) => (
                <option key={option} value={option.toLowerCase()}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        )}

        {props?.isCalendar && (
          <div className="seller-table-header__calendar">
            <DatePicker
              className="seller-table-header__datepicker"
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
                      <path strokeLinecap="round" d="M40.04 22v20h-32V22"></path>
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

        {props?.assign && (
          <button
            className="seller-table-header__control"
            onClick={() => setOpen1(true)}
          >
            {props.assign}
          </button>
        )}

        {props?.add && (
          <button
            className="seller-table-header__control seller-table-header__control--primary"
            onClick={props?.onAdd}
          >
            <span className="me-2 d-inline-flex align-items-center">
              <img src={Plus?.src} alt="add" />
            </span>
            {props.add}
          </button>
        )}

        {props?.customFilter && (
          <button
            className="seller-table-header__control"
            onClick={
              props?.selctedTabIndex == 1 || props?.selctedTabIndex == 2
                ? props?.onFilter2
                : props?.onFilter
            }
          >
            <span className="me-2 d-inline-flex align-items-center">
              <img src={Filter?.src} alt="add" />
            </span>
            Filters
          </button>
        )}
      </div>
    </div>
  );
}

export default TableHeader;
