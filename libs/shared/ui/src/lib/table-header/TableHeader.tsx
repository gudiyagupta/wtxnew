/* eslint-disable-next-line */
'use client';
import DatePicker from 'react-datepicker';
import Plus from './plus.png';
import Filter from './filter.png';
import SEARCHBAR_ICON from './Search.png';
import { useState } from 'react';
import Filters from '../../../../../../apps/ppd/components/modal/assign-driver';
import Image from 'next/image';

import 'react-datepicker/dist/react-datepicker.css';

export interface TableHeaderProps {
  searchPlaceholder?: string;
  statusOptions: string[];
  handleChange?: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  isCalendar: boolean;
  selctedTabIndex: number | string;
  setOpenSearch: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  setOnDiscussSearch: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  setAcceptedSearch: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  setRejectedSearch?: (event: React.ChangeEvent<HTMLSelectElement>) => void;
}

export function TableHeader(props: any) {
  const [startDate, setStartDate] = useState(new Date());
  const [open1, setOpen1] = useState(false);
  const { driverData } = props;

  const handleOnChange0 = (event: React.ChangeEvent<HTMLInputElement>) => {
    props.setOpenSearch(event.target.value);
    if (props.onChange) {
      props.onChange(event);
    }
    props?.openTrack();
  };

  const handleOnChange1 = (event: React.ChangeEvent<HTMLInputElement>) => {
    props.setOnDiscussSearch(event.target.value);
    if (props.onChange) {
      props.onChange(event);
    }
    props?.ongoingTrack();
  };

  const handleOnChange2 = (event: React.ChangeEvent<HTMLInputElement>) => {
    props.setAcceptedSearch(event.target.value);
    if (props.onChange) {
      props.onChange(event);
    }
    props?.acceptedTrack();
  };
  const handleOnChange3 = (event: React.ChangeEvent<HTMLInputElement>) => {
    props.setRejectedSearch(event.target.value);
    if (props.onChange) {
      props.onChange(event);
    }
  };
  const handleFormSubmit0 = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
  };

  const handleFormSubmit1 = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
  };

  const handleFormSubmit2 = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
  };
  const handleFormSubmit3 = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
  };
  const handleOnChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    props?.setSearch(event.target.value);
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
      <div className="px-6 py-3 pe-sm-0">
        <div className="d-flex justify-content-end mobile-filters">
          {/* form */}
          {props?.searchPlaceholder && (
            <div className=" mb-2 mb-lg-0 col-xs-12">
              {/* <div className="col-lg-3 col-md-4  mb-2 mb-lg-0 col-xs-12"> */}
              {props.selctedTabIndex === '0' && (
                <form
                  className="d-md-flex"
                  role="search"
                  onSubmit={handleFormSubmit0}
                >
                  <div className="position-relative">
                    <input
                      className="form-control cursor-pointer ps-7"
                      type="search"
                      placeholder={props.searchPlaceholder}
                      aria-label="Search"
                      onChange={handleOnChange0}
                    />
                    <Image
                      src={SEARCHBAR_ICON}
                      className="searchbar_icon"
                      alt="search"
                      width={16}
                      height={16}
                    />
                  </div>
                </form>
              )}

              {props.selctedTabIndex === '1' && (
                <form
                    className="d-md-flex"
                  role="search"
                  onSubmit={handleFormSubmit1}
                >
                  <div className="position-relative">
                    <input
                      className="form-control cursor-pointer ps-7"
                      type="search"
                      placeholder={props.searchPlaceholder}
                      aria-label="Search"
                      onChange={handleOnChange1}
                    />
                    <Image
                      src={SEARCHBAR_ICON}
                      className="searchbar_icon"
                      alt="search"
                      width={16}
                      height={16}
                    />
                  </div>
                </form>
              )}

              {props.selctedTabIndex === '2' && (
                <form
                   className="d-md-flex"
                  role="search"
                  onSubmit={handleFormSubmit2}
                >
                  <div className="position-relative">
                    <input
                      className="form-control cursor-pointer ps-7"
                      type="search"
                      placeholder={props.searchPlaceholder}
                      aria-label="Search"
                      onChange={handleOnChange2}
                    />
                    <Image
                      src={SEARCHBAR_ICON}
                      className="searchbar_icon"
                      alt="search"
                      width={16}
                      height={16}
                    />
                  </div>
                </form>
              )}
              {props.selctedTabIndex === '3' && (
                <form
           className="d-md-flex"
                  role="search"
                  onSubmit={handleFormSubmit3}
                >
                  <div className="position-relative">
                    <input
                      className="form-control cursor-pointer ps-7"
                      type="search"
                      placeholder={props.searchPlaceholder}
                      aria-label="Search"
                      onChange={handleOnChange3}
                    />
                    <Image
                      src={SEARCHBAR_ICON}
                      className="searchbar_icon"
                      alt="search"
                      width={16}
                      height={16}
                    />
                  </div>
                </form>
              )}
              {props?.selctedTabIndex === undefined && (
                <form
                   className="d-md-flex"
                  role="search"
                  onSubmit={handleFormSubmit}
                >
                  <div className="position-relative">
                    <input
                      className="form-control cursor-pointer ps-7"
                      type="search"
                      placeholder={props.searchPlaceholder}
                      aria-label="Search"
                      onChange={handleOnChange}
                    />
                    <Image
                      src={SEARCHBAR_ICON}
                      className="searchbar_icon"
                      alt="search"
                      width={16}
                      height={16}
                    />
                  </div>
                </form>
              )}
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

          {props.assign && (
            <button
              className="btn-assign"
              style={{ marginLeft: '24px' }}
              onClick={() => setOpen1(true)}
            >
              {props.assign}
            </button>
          )}
          {props.add && (
            <button
              className="btn-add"
              // style={{ marginRight: 'px' }}
              onClick={props?.onAdd}
            >
              <span>
                <img src={Plus?.src} alt="add" />
              </span>{' '}
              {props.add}
            </button>
          )}

          {props.customFilter && (
            <button
              className="btn-filter"
              style={{ marginRight: '10px' }}
              onClick={props.onFilter}
            >
              <span style={{ marginRight: '5px' }}>
                {' '}
                <img src={Filter?.src} alt="add" />
              </span>
              Filters
            </button>
          )}

          {open1 && (
            <Filters onClose={() => setOpen1(false)} driverData={driverData} />
          )}
        </div>
      </div>
    </div>
  );
}

export default TableHeader;
