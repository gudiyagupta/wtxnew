'use client';
import React, { useState, useEffect } from 'react';
import CloseIcon from '../../assets/Close.png';
import { Spinner } from '@wtx/shared/ui';

const OrderMessageModal = (props: any) => {
  const [tempList, setTempList] = useState(props?.mentionedPoList);
  const [poList, setPoList] = useState([]);
  const [searchList, setSearchList] = useState([]);
  const [search, setSearch] = useState('');

  const finalList = search.length > 0 ? searchList : poList;

  useEffect(() => {
    if (props?.data?.mentionPO?.items?.length > 0) {
      setPoList(props?.data?.mentionPO?.items);
    }
  }, [props?.data]);

  const searchRfq = () => {
    const updatedList = poList?.filter((item: any) =>
      item?.productName?.toLowerCase().includes(search.toLowerCase())
    );
    setSearchList(updatedList);
  };

  useEffect(() => {
    if (search?.length > 0) {
      setTimeout(() => {
        searchRfq();
      }, 300);
    }
  }, [search]);

  return (
    <div
      className="modal show d-block"
      style={{ background: '#00000080', zIndex: 99999 }}
      id="exampleModalCenter"
      role="dialog"
      aria-labelledby="exampleModalCenterTitle"
      aria-hidden="true"
    >
      <div className="modal-dialog modal-dialog-centered" role="document">
        <div className="modal-content position-relative">
          <div
            className="position-absolute"
            style={{ right: '8px', top: '10px' }}
          >
            <img
              src={CloseIcon.src}
              alt="close"
              className="cursor-pointer"
              onClick={props.onClose}
            />
          </div>
          <div className="modal-header pb-0">
            <h4 className="modal-title" id="exampleModalLongTitle">
              Orders
            </h4>
          </div>

          <Spinner show={props?.poLoader}>
            {poList?.length > 0 && (
              <form className="p-5" role="search">
                <input
                  className="form-control pe-5 ps-5 rfd_message_input"
                  placeholder="Search"
                  aria-label="Search"
                  type="search"
                  value={search}
                  onChange={(e: any) => {
                    setSearch(e.target.value);
                  }}
                />
              </form>
            )}

            {finalList?.length > 0 ? (
              <div className="modal-body modal-fixed-container p-5 py-0">
                <div className="flex-column d-flex overflow-y-auto mh400px">
                  {finalList?.map((item: any, index: number) => (
                    <div
                      key={index}
                      className="d-flex align-items-center mb-3 "
                    >
                      {/* product image */}
                      <div>
                        <img
                          className="product-img object-fit-cover me-2"
                          src={
                            item.productImage ||
                            'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg'
                          }
                          alt="product"
                        />
                      </div>

                      <div className="d-flex justify-content-between align-items-center w-100 me-2">
                        {/* product details */}
                        <div className="d-flex flex-column prod-detail1 position-relative h-100">
                          <p className="mb-2">
                            <span className="visible">
                              {item.title ? item.title : 'PO ID: '}
                            </span>
                            <span
                              className={`tit-2 ${
                                item.id ? 'visible' : 'invisible'
                              }`}
                            >
                              {' '}
                              {item.id ? item.id : '#xxxxxx'}
                            </span>
                          </p>
                          <p className="tit-3 mb-0">
                            {item.productName ? item.productName : 'N/A'}
                          </p>
                          <p className="rfq-title-4 mb-1">
                            {item.subtitle2
                              ? item.subtitle2
                              : 'Quantity Ordered:'}
                            {item.quantity
                              ? item.quantity + ' ' + item?.unit
                              : 'N/A'}
                          </p>
                        </div>

                        {/* checkobox */}
                        <div className="justify-content-end align-items-center">
                          <input
                            className="form-check-input custom-check rounded-1"
                            type="checkbox"
                            value=""
                            checked={
                              tempList.filter(
                                (item1: any) => item1.id === item.id
                              )?.length > 0
                            }
                            onChange={() => {
                              if (
                                tempList.filter(
                                  (item1: any) => item1.id === item.id
                                ).length > 0
                              )
                                setTempList(
                                  tempList.filter(
                                    (item1: any) => item1.id !== item.id
                                  )
                                );
                              else
                                setTempList([
                                  ...tempList,
                                  {
                                    id: item.id,
                                    type: item?.poType,
                                    rfqId:item?.rfqId
                                  },
                                ]);
                            }}
                            id={`flexCheckChecked-${index}`}
                            // checked={true}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="w-100 d-flex justify-content-center">
                  <button
                    onClick={() => {
                      props?.setMentionedPoList(tempList);
                      props.onClose();
                    }}
                    className="btn-internal-submit-button mb-4 mt-4"
                    data-dismiss="modal"
                  >
                    Select
                  </button>
                </div>
              </div>
            ) : (
              <div className="h-50-custom d-flex justify-content-center align-items-center">
                <p>No Data to display</p>
              </div>
            )}
          </Spinner>
        </div>
      </div>
    </div>
  );
};

export default OrderMessageModal;
