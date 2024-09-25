'use client';
import React, { useEffect, useState } from 'react';
import CloseIcon from '../../assets/Close.png'
import { Spinner } from '@wtx/shared/ui';
// css
import './index.css'

const SelectBankModal = (props: any) => {
  const {
    banks,
    loading,
    onClose,
    setSelectedBank,
    selectedBank,
    addBank,
    successHandler,
    handlePlaidPayment,
  } = props;

  // list to store bank list 
  const [tempList, setTempList] = useState([]);

  // set bank list
  useEffect(() => {
    setTempList(banks);
  }, [banks]);

  // useEffect(()=>{
  //   if(selectedBank){
  //     console.log("🎈 selectedBank ",selectedBank)
  //   }
  // },[selectedBank])
  return (
    <Spinner show={loading}>
      <div
        className="modal show d-block"
        style={{ background: '#00000080' }}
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
                onClick={onClose}
              />
            </div>
            <div className="modal-header pb-0">
              <h4 className="modal-title" id="exampleModalLongTitle">
                Select Bank
              </h4>
            </div>

            {tempList?.length > 0 ? (
              <div className="modal-body modal-fixed-container p-5 py-0 mt-5">
                <div className="flex-column d-flex fixed-bank-height">
                  {tempList?.map((item: any, index: number) => (
                    <div
                      key={index}
                      onClick={() => setSelectedBank(item)}
                      className="d-flex align-items-center mb-2 bank-card justify-content-between p-3"
                    >
                      <div className="d-flex flex-column prod-detail1 position-relative h-100">
                        <p className="tit-3 mb-0">
                          {item.name
                            ? `${item.name} - ${item.mask ? item.mask : '1111'}`
                            : 'N/A'}
                        </p>
                        <p className="rfq-title-4 mb-1">
                          {item.subtitle2
                            ? item.subtitle2
                            : 'Available Balance: '}
                          {item.balances?.available
                            ? item.balances?.available
                            : '0'}
                        </p>
                      </div>
                      <div className="justify-content-end align-items-center">
                        <input
                          className="form-check-input"
                          type="radio"
                          name="select_bank"
                          id={`bank${item?.account_id}`}
                          value="Yes"
                          checked={
                            item?.account_id === selectedBank?.account_id
                          }
                          onChange={() => {
                            setSelectedBank(item);
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                {/* no data */}
                <div className="h-50-custom d-flex justify-content-center align-items-center p-16">
                  <p>No Data to display</p>
                </div>
              </div>
            )}
                {/* add bank account */}
                <span
                  onClick={() => addBank()}
                  className="text-info p-0 m-0 cursor-pointer"
                >
                  <img
                    className="add-icon border-0"
                    src="https://cdn4.iconfinder.com/data/icons/social-messaging-ui-color-and-shapes-3/177800/142-512.png"
                    alt="add"
                  />
                  Add Bank Account
                </span>
                {/* continue button */}
                <div className="w-100 d-flex justify-content-center mb-3 px-4">
                  <button
                    onClick={() => {
                      // successHandler();
                      handlePlaidPayment();
                      onClose();
                    }}
                    disabled={!selectedBank}
                    className="btn-internal-submit-button mb-4 mt-4"
                    data-dismiss="modal"
                  >
                    Continue
                  </button>
                </div>
          </div>
        </div>
      </div>
    </Spinner>
  );
};

export default SelectBankModal;
