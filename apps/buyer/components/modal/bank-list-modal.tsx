'use client';
import React, { useEffect, useState } from 'react';
import { Spinner } from '@wtx/shared/ui';
import { toast } from 'react-hot-toast';

import { useMutation } from '@apollo/client';
import { DELETE_BANK } from '../../graphql/mutation';
import ConfirmationModal from '../../components/modal/confirmation-modal';
import RightSidebarModal from './RightSidebarModal';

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
      <RightSidebarModal
        open
        onClose={props.onClose}
        title="Bank Accounts"
        description="Select an account to manage or add a new payout method."
      >
        {tempList?.length === 0 ? (
          <div className="d-flex justify-content-center align-items-center py-5 text-muted">
            <p className="mb-0">No bank accounts found.</p>
          </div>
        ) : (
          <div className="d-flex flex-column gap-2">
            {tempList?.map((item: any, index: number) => (
              <button
                key={index}
                type="button"
                onClick={() => {
                  props?.setSelectedBank(item);
                  setAcceptOpen(true);
                }}
                className="d-flex align-items-center justify-content-between bank-card border-0 text-start w-100 bg-transparent px-3 py-3"
                style={{ borderRadius: '12px' }}
              >
                <div className="d-flex flex-column prod-detail1">
                  <p className="tit-3 mb-0">
                    {item.name
                      ? `${item.name} - ${item.mask ? item.mask : '1111'}`
                      : 'N/A'}
                  </p>
                  <p className="rfq-title-4 mb-0">
                    {item.subtitle2 ? item.subtitle2 : 'Available Balance: '}
                    {item.balances?.available ? item.balances?.available : '0'}
                  </p>
                </div>
                <img
                  src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQDgCtB72sd2csn3h4Xoktuuub7vFQQ-dGBOw&s"
                  alt="delete"
                  className="del-icon"
                />
              </button>
            ))}
          </div>
        )}

        <div className="pt-4">
          <button
            type="button"
            onClick={() => {
              props?.addBank && props?.addBank();
              props?.handleLinkAccount && props?.handleLinkAccount();
            }}
            className="btn-internal-submit-button w-100"
          >
            {props?.btnText ? props?.btnText : 'Add New Bank Account'}
          </button>
        </div>
      </RightSidebarModal>
      {acceptOpen && (
        <ConfirmationModal
          title="Delete Confirmation"
          subtitle="Are you sure you want to delete this account?"
          btnName1="Yes"
          btnName2="No"
          onClose={() => setAcceptOpen(false)}
          loading={loading}
          successHandler={() => {
            deleteBankAccountHandler();
          }}
        />
      )}
    </Spinner>
  );
};

export default SelectBankAccounts;
