'use client';
import React, { useEffect, useState } from 'react';
import CloseIcon from '../../assets/Close.png';
import { Spinner } from '@wtx/shared/ui';
import { toast } from 'react-hot-toast';

import { useMutation } from '@apollo/client';
import { DELETE_BANK } from '../../graphql/mutation';
import ConfirmationModal from '../../components/modal/confirmation-modal';

const SelectBankAccounts = (props: any) => {
  const [tempList, setTempList] = useState([]);
  const [acceptOpen, setAcceptOpen] = useState(false);
  const [deleteBank] = useMutation(DELETE_BANK);
  const [loading, setLoading] = useState(false);

  const deleteBankAccountHandler = async () => {
    try {
      setLoading(true);
      const { data } = await deleteBank({
        variables: {
          accountId: props?.selectedBank?.account_id,
          userType: 'BUYER',
        },
        context: { clientName: 'plaid' }, // Set the endpoint context
      });
      if (data?.deleteBankAccount?.success) {
        toast.success('Bank account deleted successfully!');
        setAcceptOpen(false);
        props?.successHandler();
      } else {
        toast.error(data?.deleteBankAccount?.message);
      }
    } catch (err: any) {
      console.log(err.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    setTempList(props?.banks);
  }, [props?.banks]);

  // const finalList = tempList;

  return (
    <Spinner show={props?.loading}>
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
                onClick={props.onClose}
              />
            </div>
            <div className="modal-header pb-0">
              <h4 className="modal-title" id="exampleModalLongTitle">
                Bank Accounts
              </h4>
            </div>

            <div className="modal-body modal-fixed-container p-5 py-0 mt-5">
              {tempList?.length === 0 ? (
                <div className="d-flex justify-content-center align-items-center h-25-custom">
                  <p>No Data to display</p>
                </div>
              ) : (
                <div className="flex-column d-flex fixed-bank-height">
                  {/* Todo: Remove slice later */}
                  {tempList?.map((item: any, index: number) => (
                    <div
                      key={index}
                      onClick={() => {
                        props?.setSelectedBank(item);
                        props?.setSelectedBank(item);
                        setAcceptOpen(true);
                      }}
                      className="d-flex align-items-center mb-2 bank-card"
                    >
                      <div></div>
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
                      <div className="justify-content-end align-items-center pe-3">
                        <img
                          src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQDgCtB72sd2csn3h4Xoktuuub7vFQQ-dGBOw&s"
                          alt="delete"
                          className="del-icon"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {/* <span
                  onClick={() => props?.addBank()}
                  className="text-info p-0 m-0 cursor-pointer"
                >
                  <img
                    className="add-icon"
                    src="https://cdn4.iconfinder.com/data/icons/social-messaging-ui-color-and-shapes-3/177800/142-512.png"
                    alt="add"
                  />
                  Add Bank Account
                </span> */}
              <div className="w-100 d-flex justify-content-center mb-3">
                <button
                  onClick={() => {
                    //   props?.successHandler();
                    //   props.onClose();
                    props?.addBank && props?.addBank();
                    props?.handleLinkAccount && props?.handleLinkAccount()
                  }}
                  className="btn-internal-submit-button mb-4 mt-4"
                  data-dismiss="modal"
                >
                  {props?.btnText ? props?.btnText : 'Add New Bank Account'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      {acceptOpen && (
        <ConfirmationModal
          title="Delete Confirmation"
          subtitle="Are you sure you want to delete this account?"
          btnName1="Yes"
          btnName2="No"
          onClose={() => setAcceptOpen(false)}
          loading={loading}
          successHandler={() => {
            // addBankHandler();
            deleteBankAccountHandler();
          }}
        />
      )}
    </Spinner>
  );
};

export default SelectBankAccounts;
