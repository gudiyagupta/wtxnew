import React, { useState } from 'react';
import moment from 'moment';
import DatePicker from 'react-datepicker';
import { toast } from 'react-hot-toast';

// Static imports
import datePickerImage from '../../assets/datepicker.png';
import CloseIcon from '../../assets/Close.png';
import {
  ThisMonthDate,
  ThisWeekDate,
  isoDateToday,
} from '../number-converter/utils';
import 'react-datepicker/dist/react-datepicker.css';

const Filters = (props: any) => {
  const [startDate, SetStartDate] = useState('');
  const [endDate, SetSEndDate] = useState('');
  const [customOrderShow, SetCUstomOrderShow] = useState(false);
  const {
    userId,
    OrderCustomSelected,
    selectorderCustomSelected,
    SetOrderFilter,
    SelectOrderFilter,
    setSelectOrderFilter,
    type,
  } = props;

  const statusOptions = [
    { label: 'Payment Initialed', value: 'PAYMENT_INITIALED' },
    { label: 'Payment Initiated', value: 'PAYMENT_INITIATED' },
    { label: 'On Hold', value: 'ON_HOLD' },
    { label: 'Payment Failed', value: 'PAYMENT_FAILED' },
    { label: 'Open', value: 'OPEN' },
    { label: 'Ready for Pickup (Seller)', value: 'READY_FOR_PICKUP_SELLER' },
    { label: 'Ready for Pickup (Buyer)', value: 'READY_FOR_PICKUP_BUYER' },
    { label: 'In Transit (PPD)', value: 'IN_TRANSIT_PPD' },
    { label: 'In Transit', value: 'IN_TRANSIT' },
    { label: 'Process', value: 'PROCESS' },
    { label: 'Processing', value: 'PROCESSING' },
    { label: 'Ready for Pickup (PPD)', value: 'READY_FOR_PICKUP_PPD' },
    { label: 'Delivered', value: 'DELIVERED' },
    { label: 'Returned', value: 'RETURNED' },
    { label: 'Cancelled', value: 'CANCELLED' },
  ];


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
          <div className="modal-content position-relative modal-scroll">
            <div
              className="position-absolute"
              style={{ right: '10px', top: '10px' }}
            >
              <img
                src={CloseIcon.src}
                alt="close"
                className="cursor-pointer"
                onClick={props.onClose}
              />
            </div>
            <div className="modal-header">
              <h5 className="modal-header" id="exampleModalLongTitle">
                Filters
              </h5>
            </div>
            <div
              className="modal-body "
              style={{ marginTop: '-20px', padding: '0px 30px' }}
            >
              <div className="container mb-5">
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
                            name="asc"
                            id="inlineRadio1"
                            checked={SelectOrderFilter?.asc === true}
                            onChange={() => {
                              setSelectOrderFilter({
                                ...SelectOrderFilter,
                                asc: true,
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
                            name="asc"
                            id="inlineRadio2"
                            checked={SelectOrderFilter?.asc === false}
                            onChange={() => {
                              setSelectOrderFilter({
                                ...SelectOrderFilter,
                                asc: false,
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
                  {type !== 'Secondary' && (
                    <div className="col-md-6 col-lg-6">
                      <div className="mb-2">
                        <h2 className="sort-title">Posted On</h2>
                        <div className="d-flex flex-column">
                          <div className="form-check form-check-inline mt-2">
                            <input
                              className="form-check-input"
                              type="radio"
                              name="dateFilter"
                              id="inlineRadio3"
                              checked={
                                SelectOrderFilter?.dateFilter?.startDate ===
                                isoDateToday?.startDate &&
                                SelectOrderFilter?.dateFilter?.endDate ===
                                isoDateToday?.endDate
                              }
                              onChange={() => {
                                setSelectOrderFilter({
                                  ...SelectOrderFilter,
                                  dateFilter: isoDateToday,
                                });
                                selectorderCustomSelected(false);
                                SetCUstomOrderShow(false);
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
                              name="dateFilter"
                              id="inlineRadio4"
                              value="Yes"
                              checked={
                                SelectOrderFilter?.dateFilter?.startDate ===
                                ThisWeekDate?.startDate &&
                                SelectOrderFilter?.dateFilter?.endDate ===
                                ThisWeekDate?.endDate
                              }
                              onChange={() => {
                                setSelectOrderFilter({
                                  ...SelectOrderFilter,
                                  dateFilter: ThisWeekDate,
                                });
                                selectorderCustomSelected(false);
                                SetCUstomOrderShow(false);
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
                              name="dateFilter"
                              id="inlineRadio5"
                              value="Yes"
                              checked={
                                SelectOrderFilter?.dateFilter?.startDate ===
                                ThisMonthDate?.startDate &&
                                SelectOrderFilter?.dateFilter?.endDate ===
                                ThisMonthDate?.endDate
                              }
                              onChange={() => {
                                setSelectOrderFilter({
                                  ...SelectOrderFilter,
                                  dateFilter: ThisMonthDate,
                                });
                                selectorderCustomSelected(false);
                                SetCUstomOrderShow(false);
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
                              name="dateFilter"
                              id="inlineRadio6"
                              checked={OrderCustomSelected}
                              onChange={() => {
                                setSelectOrderFilter({
                                  ...SelectOrderFilter,
                                  dateFilter: {
                                    startDate: startDate,
                                    endDate: endDate,
                                  },
                                });
                                selectorderCustomSelected(true);
                                SetCUstomOrderShow(true);
                              }}
                            />
                            <label
                              className="form-check-label-1"
                              htmlFor="inlineRadio6"
                            >
                              Custom
                            </label>
                          </div>

                          {OrderCustomSelected && (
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
                                        selectorderCustomSelected &&
                                          SelectOrderFilter?.dateFilter?.startDate
                                          ? moment(
                                            SelectOrderFilter?.dateFilter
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
                                        setSelectOrderFilter({
                                          ...SelectOrderFilter,
                                          dateFilter: {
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
                                        OrderCustomSelected &&
                                          SelectOrderFilter?.dateFilter?.endDate
                                          ? moment(
                                            SelectOrderFilter?.dateFilter
                                              ?.endDate
                                          )?.format('l')
                                          : ''
                                      }
                                      autoComplete="off"
                                      placeholderText="To"
                                      maxDate={moment().toDate()}
                                      minDate={
                                        SelectOrderFilter?.dateFilter?.startDate
                                          ? SelectOrderFilter?.dateFilter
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
                                        setSelectOrderFilter({
                                          ...SelectOrderFilter,
                                          dateFilter: {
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
                  )}
                  {type === 'Secondary' && (
                    <div className="col-md-6 col-lg-6">
                      <div className="mb-2">
                        <h2 className="sort-title">Listing Method</h2>
                        <div className="d-flex flex-column">
                          <div className="form-check form-check-inline mt-2">
                            <input
                              className="form-check-input"
                              type="radio"
                              name="orderStatus"
                              id="inlineRadio7"
                              checked={
                                SelectOrderFilter?.listingType === 'FIXED_PRICE'
                              }
                              onChange={() => {
                                setSelectOrderFilter({
                                  ...SelectOrderFilter,
                                  listingType: 'FIXED_PRICE',
                                });
                              }}
                            />
                            <label
                              className="form-check-label-1"
                              htmlFor="inlineRadio7"
                            >
                              Fixed Price
                            </label>
                          </div>
                          <div className="form-check form-check-inline mt-2">
                            <input
                              className="form-check-input"
                              type="radio"
                              name="orderStatus"
                              id="inlineRadio8"
                              checked={
                                SelectOrderFilter?.listingType === 'AUCTION'
                              }
                              onChange={() => {
                                setSelectOrderFilter({
                                  ...SelectOrderFilter,
                                  listingType: 'AUCTION',
                                });
                              }}
                            />
                            <label
                              className="form-check-label-1"
                              htmlFor="inlineRadio8"
                            >
                              Auction
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div className="container mb-5">
                <div
                  className="row"
                  style={{
                    paddingBottom: '20px',
                  }}
                >
                  <>
                    {/* <div className="col-md-6 col-lg-6">
                      <div className="mb-2">
                        <h2 className="sort-title">Transported By</h2>
                        <div className="d-flex flex-column">
                          <div className="form-check form-check-inline mt-2">
                            <input
                              className="form-check-input"
                              type="radio"
                              name="transportedBy"
                              id="inlineRadio1"
                              checked={
                                SelectOrderFilter?.transportedBy === 'PPD'
                              }
                              onChange={() => {
                                setSelectOrderFilter({
                                  ...SelectOrderFilter,
                                  transportedBy: 'PPD',
                                });
                              }}
                            />
                            <label
                              className="form-check-label-1"
                              htmlFor="inlineRadio1"
                            >
                              PPD
                            </label>
                          </div>
                          <div className="form-check form-check-inline mt-2">
                            <input
                              className="form-check-input"
                              type="radio"
                              name="transportedBy"
                              id="inlineRadio1"
                              checked={
                                SelectOrderFilter?.transportedBy === 'Logistics'
                              }
                              onChange={() => {
                                setSelectOrderFilter({
                                  ...SelectOrderFilter,
                                  transportedBy: 'Logistics',
                                });
                              }}
                            />
                            <label
                              className="form-check-label-1"
                              htmlFor="inlineRadio1"
                            >
                              Logistics
                            </label>
                          </div>
                        </div>
                      </div>
                    </div> */}
                    {type !== 'Secondary' && (
                      // <div className="col-md-6 col-lg-6">
                      //   <div className="mb-2">
                      //     <h2 className="sort-title">Status</h2>
                      //     <div className="d-flex flex-column">
                      //       <div className="form-check form-check-inline mt-2">
                      //         <input
                      //           className="form-check-input"
                      //           type="radio"
                      //           name="orderStatus"
                      //           id="inlineRadio9"
                      //           checked={
                      //             SelectOrderFilter?.orderStatus ===
                      //             'PAYMENT_INITIATED'
                      //           }
                      //           onChange={() => {
                      //             setSelectOrderFilter({
                      //               ...SelectOrderFilter,
                      //               orderStatus: 'PAYMENT_INITIATED',
                      //             });
                      //           }}
                      //         />
                      //         <label
                      //           className="form-check-label-1"
                      //           htmlFor="inlineRadio9"
                      //         >
                      //           Payment Initiated
                      //         </label>
                      //       </div>
                      //       <div className="form-check form-check-inline mt-2">
                      //         <input
                      //           className="form-check-input"
                      //           type="radio"
                      //           name="orderStatus"
                      //           id="inlineRadio10"
                      //           checked={
                      //             SelectOrderFilter?.orderStatus ===
                      //             'PAYMENT_FAILED'
                      //           }
                      //           onChange={() => {
                      //             setSelectOrderFilter({
                      //               ...SelectOrderFilter,
                      //               orderStatus: 'PAYMENT_FAILED',
                      //             });
                      //           }}
                      //         />
                      //         <label
                      //           className="form-check-label-1"
                      //           htmlFor="inlineRadio10"
                      //         >
                      //           Payment Failed
                      //         </label>
                      //       </div>
                      //       <div className="form-check form-check-inline mt-2">
                      //         <input
                      //           className="form-check-input"
                      //           type="radio"
                      //           name="orderStatus"
                      //           id="inlineRadio11"
                      //           checked={
                      //             SelectOrderFilter?.orderStatus === 'OPEN'
                      //           }
                      //           onChange={() => {
                      //             setSelectOrderFilter({
                      //               ...SelectOrderFilter,
                      //               orderStatus: 'OPEN',
                      //             });
                      //           }}
                      //         />
                      //         <label
                      //           className="form-check-label-1"
                      //           htmlFor="inlineRadio11"
                      //         >
                      //           Open
                      //         </label>
                      //       </div>
                      //       <div className="form-check form-check-inline mt-2">
                      //         <input
                      //           className="form-check-input"
                      //           type="radio"
                      //           name="orderStatus"
                      //           id="inlineRadio111"
                      //           checked={
                      //             SelectOrderFilter?.orderStatus === 'ON_HOLD'
                      //           }
                      //           onChange={() => {
                      //             setSelectOrderFilter({
                      //               ...SelectOrderFilter,
                      //               orderStatus: 'ON_HOLD',
                      //             });
                      //           }}
                      //         />
                      //         <label
                      //           className="form-check-label-1"
                      //           htmlFor="inlineRadio11"
                      //         >
                      //           On hold
                      //         </label>
                      //       </div>
                      //       <div className="form-check form-check-inline mt-2">
                      //         <input
                      //           className="form-check-input"
                      //           type="radio"
                      //           name="orderStatus"
                      //           id="inlineRadio12"
                      //           checked={
                      //             SelectOrderFilter?.orderStatus ===
                      //             'READY_FOR_PICKUP_SELLER'
                      //           }
                      //           onChange={() => {
                      //             setSelectOrderFilter({
                      //               ...SelectOrderFilter,
                      //               orderStatus: 'READY_FOR_PICKUP_SELLER',
                      //             });
                      //           }}
                      //         />
                      //         <label
                      //           className="form-check-label-1"
                      //           htmlFor="inlineRadio12"
                      //         >
                      //           Ready for Pickup (seller)
                      //         </label>
                      //       </div>
                      //       <div className="form-check form-check-inline mt-2">
                      //         <input
                      //           className="form-check-input"
                      //           type="radio"
                      //           name="orderStatus"
                      //           id="inlineRadio12"
                      //           checked={
                      //             SelectOrderFilter?.orderStatus ===
                      //             'READY_FOR_PICKUP_BUYER'
                      //           }
                      //           onChange={() => {
                      //             setSelectOrderFilter({
                      //               ...SelectOrderFilter,
                      //               orderStatus: 'READY_FOR_PICKUP_BUYER',
                      //             });
                      //           }}
                      //         />
                      //         <label
                      //           className="form-check-label-1"
                      //           htmlFor="inlineRadio12"
                      //         >
                      //           Ready for Pickup (Buyer)
                      //         </label>
                      //       </div>
                      //       <div className="form-check form-check-inline mt-2">
                      //         <input
                      //           className="form-check-input"
                      //           type="radio"
                      //           name="orderStatus"
                      //           id="inlineRadio13"
                      //           checked={
                      //             SelectOrderFilter?.orderStatus ===
                      //             'IN_TRANSIT'
                      //           }
                      //           onChange={() => {
                      //             setSelectOrderFilter({
                      //               ...SelectOrderFilter,
                      //               orderStatus: 'IN_TRANSIT',
                      //             });
                      //           }}
                      //         />
                      //         <label
                      //           className="form-check-label-1"
                      //           htmlFor="inlineRadio13"
                      //         >
                      //           In Transit
                      //         </label>
                      //       </div>
                      //       <div className="form-check form-check-inline mt-2">
                      //         <input
                      //           className="form-check-input"
                      //           type="radio"
                      //           name="orderStatus"
                      //           id="inlineRadio14"
                      //           checked={
                      //             SelectOrderFilter?.orderStatus ===
                      //             'PROCESSING'
                      //           }
                      //           onChange={() => {
                      //             setSelectOrderFilter({
                      //               ...SelectOrderFilter,
                      //               orderStatus: 'PROCESSING',
                      //             });
                      //           }}
                      //         />
                      //         <label
                      //           className="form-check-label-1"
                      //           htmlFor="inlineRadio14"
                      //         >
                      //           Processing
                      //         </label>
                      //       </div>
                      //       <div className="form-check form-check-inline mt-2">
                      //         <input
                      //           className="form-check-input"
                      //           type="radio"
                      //           name="orderStatus"
                      //           id="inlineRadio15"
                      //           checked={
                      //             SelectOrderFilter?.orderStatus === 'PROCESS'
                      //           }
                      //           onChange={() => {
                      //             setSelectOrderFilter({
                      //               ...SelectOrderFilter,
                      //               orderStatus: 'PROCESS',
                      //             });
                      //           }}
                      //         />
                      //         <label
                      //           className="form-check-label-1"
                      //           htmlFor="inlineRadio15"
                      //         >
                      //           Process
                      //         </label>
                      //       </div>
                      //       <div className="form-check form-check-inline mt-2">
                      //         <input
                      //           className="form-check-input"
                      //           type="radio"
                      //           name="orderStatus"
                      //           id="inlineRadio16"
                      //           checked={
                      //             SelectOrderFilter?.orderStatus ===
                      //             'READY_FOR_PICKUP_PPD'
                      //           }
                      //           onChange={() => {
                      //             setSelectOrderFilter({
                      //               ...SelectOrderFilter,
                      //               orderStatus: 'READY_FOR_PICKUP_PPD',
                      //             });
                      //           }}
                      //         />
                      //         <label
                      //           className="form-check-label-1"
                      //           htmlFor="inlineRadio16"
                      //         >
                      //           Ready for Pickup (PPD)
                      //         </label>
                      //       </div>
                      //       <div className="form-check form-check-inline mt-2">
                      //         <input
                      //           className="form-check-input"
                      //           type="radio"
                      //           name="orderStatus"
                      //           id="inlineRadio17"
                      //           checked={
                      //             SelectOrderFilter?.orderStatus === 'DELIVERED'
                      //           }
                      //           onChange={() => {
                      //             setSelectOrderFilter({
                      //               ...SelectOrderFilter,
                      //               orderStatus: 'DELIVERED',
                      //             });
                      //           }}
                      //         />
                      //         <label
                      //           className="form-check-label-1"
                      //           htmlFor="inlineRadio17"
                      //         >
                      //           Delivered
                      //         </label>
                      //       </div>
                      //       <div className="form-check form-check-inline mt-2">
                      //         <input
                      //           className="form-check-input"
                      //           type="radio"
                      //           name="orderStatus"
                      //           id="inlineRadio18"
                      //           checked={
                      //             SelectOrderFilter?.orderStatus === 'RETURNED'
                      //           }
                      //           onChange={() => {
                      //             setSelectOrderFilter({
                      //               ...SelectOrderFilter,
                      //               orderStatus: 'RETURNED',
                      //             });
                      //           }}
                      //         />
                      //         <label
                      //           className="form-check-label-1"
                      //           htmlFor="inlineRadio18"
                      //         >
                      //           Returned
                      //         </label>
                      //       </div>
                      //       <div className="form-check form-check-inline mt-2">
                      //         <input
                      //           className="form-check-input"
                      //           type="radio"
                      //           name="orderStatus"
                      //           id="inlineRadio19"
                      //           checked={
                      //             SelectOrderFilter?.orderStatus === 'CANCELLED'
                      //           }
                      //           onChange={() => {
                      //             setSelectOrderFilter({
                      //               ...SelectOrderFilter,
                      //               orderStatus: 'CANCELLED',
                      //             });
                      //           }}
                      //         />
                      //         <label
                      //           className="form-check-label-1"
                      //           htmlFor="inlineRadio19"
                      //         >
                      //           Cancelled
                      //         </label>
                      //       </div>
                      //     </div>
                      //   </div>
                      // </div>
                      <div className="d-flex flex-column">
                        {statusOptions.map((status, idx) => (
                          <div className="form-check form-check-inline mt-2" key={status.value}>
                            <input
                              className="form-check-input"
                              type="checkbox"
                              id={`statusCheckbox${idx}`}
                              checked={SelectOrderFilter?.orderStatus?.includes(status?.value)}
                              onChange={() => {
                                const current = SelectOrderFilter?.orderStatus;
                                const updated = current?.includes(status?.value)
                                  ? current?.filter((s: string) => s !== status?.value)
                                  : [...current, status?.value];

                                setSelectOrderFilter({
                                  ...SelectOrderFilter,
                                  orderStatus: updated,
                                });
                              }}
                            />
                            <label
                              className="form-check-label-1"
                              htmlFor={`statusCheckbox${idx}`}
                            >
                              {status.label}
                            </label>
                          </div>
                        ))}
                      </div>

                    )}
                  </>
                </div>
              </div>
              <div
                className="w-100 d-flex"
                style={{ justifyContent: 'space-between' }}
              >
                {/* <button
                  className="btn-internal-4 mb-8"
                  data-dismiss="modal"
                  onClick={(e: any) => {
                    e.preventDefault();
                    selectorderCustomSelected(false);
                    type === 'Secondary'
                      ? SetOrderFilter({
                        asc: false,
                      })
                      : SetOrderFilter({
                        asc: false,
                        buyerId: userId,
                      });
                    type === 'Secondary'
                      ? setSelectOrderFilter({
                        asc: false,
                      })
                      : setSelectOrderFilter({
                        asc: false,
                        buyerId: userId,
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
                      SelectOrderFilter?.dateFilter?.startDate
                    );
                    const endDate = moment(
                      SelectOrderFilter?.dateFilter?.endDate
                    );

                    if (startDate.isAfter(endDate)) {
                      toast.error('Start date is greater than End date');
                      return;
                    }
                    type === 'Secondary'
                      ? SetOrderFilter({
                        ...SelectOrderFilter,
                      })
                      : SetOrderFilter({
                        ...SelectOrderFilter,
                        buyerId: userId,
                      });
                    type === 'Secondary'
                      ? setSelectOrderFilter({
                        ...SelectOrderFilter,
                      })
                      : setSelectOrderFilter({
                        ...SelectOrderFilter,
                        buyerId: userId,
                      });

                    props?.onClose();
                  }}
                >
                  Apply
                </button> */}
                <button
                  className="btn-internal-4 mb-8"
                  data-dismiss="modal"
                  onClick={(e: any) => {
                    e.preventDefault();
                    selectorderCustomSelected(false);

                    const defaultFilter = {
                      asc: false,
                      orderStatus: [],
                      ...(type !== 'Secondary' && { buyerId: userId }),
                    };

                    SetOrderFilter(defaultFilter);
                    setSelectOrderFilter(defaultFilter);
                  }}
                >
                  Reset
                </button>

                {/* Apply Button */}
                <button
                  className="btn-internal-5 mb-8"
                  data-dismiss="modal"
                  onClick={(e: any) => {
                    e.preventDefault();

                    const startDate = moment(SelectOrderFilter?.dateFilter?.startDate);
                    const endDate = moment(SelectOrderFilter?.dateFilter?.endDate);

                    if (startDate.isValid() && endDate.isValid() && startDate.isAfter(endDate)) {
                      toast.error('Start date is greater than End date');
                      return;
                    }

                    const appliedFilter = {
                      ...SelectOrderFilter,
                      ...(type !== 'Secondary' && { buyerId: userId }),
                    };

                    SetOrderFilter(appliedFilter);
                    setSelectOrderFilter(appliedFilter);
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
