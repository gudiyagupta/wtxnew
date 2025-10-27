/* eslint-disable @nx/enforce-module-boundaries */
'use client';
import React, { useEffect, useState } from 'react';
import { useQuery } from '@apollo/client';
import { Spinner } from '@wtx/shared/ui';
import { toast } from 'react-hot-toast';
import { usePlaidLink } from 'react-plaid-link';
import { GET_LINK_TOKEN, FETCH_BANK_LIST } from '../../../graphql/queries';
import { useMutation } from '@apollo/client';
import {
  DELETE_BANK,
  STORE_PLAID_CREDENTIALS,
} from '../../../graphql/mutation/query/index';
import ConfirmationModal from '../../../components/modal/confirmation-modal';

const BankDetails = ({onClose}:any) => {
  const [acceptOpen, setAcceptOpen] = useState(false);
  const [deleteBank] = useMutation(DELETE_BANK);
  const [loading, setLoading] = useState(false);
  const [fetchToken, setFetchToken] = useState('');
  const [addBankLoader, setAddBankLoader] = useState(false);
  const [selectedBank, setSelectedBank] = useState<any>(null);
  const [bankList, setBankList] = useState([]);

  const [storePlaidCreds] = useMutation(STORE_PLAID_CREDENTIALS, {
    context: { clientName: 'plaid' }, // Set the endpoint context
  });

  const {
    loading: bankLoader,
    data: bankListData,
    refetch: refetchBankList,
  } = useQuery(FETCH_BANK_LIST, {
    variables: {
      userType: 'PPD',
    },
    context: { clientName: 'plaid' }, // Set the endpoint context
  });

  const {
    loading: linkTokenLoader,
    data: linkTokenData,
    refetch,
  } = useQuery(GET_LINK_TOKEN, {
    variables: {
      userType: 'PPD',
    },
    context: { clientName: 'plaid' }, // Set the endpoint context
  });

  useEffect(() => {
    if (linkTokenData?.getLinkToken?.token)
      setFetchToken(linkTokenData?.getLinkToken?.token);
  }, [linkTokenData]);

  useEffect(() => {
    if (bankListData?.fetchPlaidDetail?.accounts)
      setBankList(bankListData?.fetchPlaidDetail?.accounts);
  }, [bankListData]);

  // Plaid logic starts here

  const config = {
    token: fetchToken,
    onSuccess: async (public_token: any, metadata: any) => {
      setFetchToken('');
      refetch();
      try {
        setAddBankLoader(true);
        const { data } = await storePlaidCreds({
          variables: {
            publicToken: metadata?.public_token,
            userType: 'PPD',
          },
        });
        if (data?.storePlaidCredentials?.success) {
          toast.success('Bank account added successfully!');
          refetchBankList();
        } else {
          toast.error(data?.storePlaidCredentials?.message);
        }
        setAddBankLoader(false);
      } catch (err: any) {
        console.log(err.message);
        setAddBankLoader(false);
      }
    },
    onExit: (error: any, metadata: any) => {
      //
    },
  };

  const { open: openPlaid, ready } = usePlaidLink(config);

  const deleteBankAccountHandler = async () => {
    try {
      setLoading(true);
      const { data } = await deleteBank({
        variables: {
          accountId: selectedBank?.account_id,
          userType: 'PPD',
        },
        context: { clientName: 'plaid' }, // Set the endpoint context
      });
      if (data?.deleteBankAccount?.success) {
        toast.success('Bank account deleted successfully!');
        refetchBankList();
        setAcceptOpen(false);
      } else {
        toast.error(data?.deleteBankAccount?.message);
      }
    } catch (err: any) {
      console.log(err.message);
    }
    setLoading(false);
  };

  return (
      <div
      className="modal show d-block"
      style={{
        backgroundColor: 'rgba(0,0,0,0.5)',
        fontFamily: 'Inter, sans-serif',
      }}
    >
      <div className="modal-dialog modal-dialog-centered p-4" role="document">
        <div
          className="modal-content p-4 border-0 shadow-sm"
          style={{
            borderRadius: '12px',
            width: '420px',
            margin: 'auto',
          }}
        >
          {/* Close Icon */}
          <div
            className="position-absolute"
            style={{
              right: '16px',
              top: '12px',
              cursor: 'pointer',
              fontSize: '18px',
              color: '#555',
            }}
            onClick={onClose}
          >
            ✕
          </div>
           <Spinner show={bankLoader || addBankLoader}>
      
          <div className="modal-header pb-0">
              <h4 className="modal-title" id="exampleModalLongTitle">
                Bank Accounts
              </h4>
            </div>

            <div className="modal-body modal-fixed-container p-5 py-0 mt-5">
              {bankList?.length === 0 ? (
                <div className="d-flex justify-content-center align-items-center h-25-custom">
                  <p>No Result Found</p>
                </div>
              ) : (
                <div className="flex-column d-flex fixed-bank-height">
                  {/* Todo: Remove slice later */}
                  {bankList?.map((item: any, index: number) => (
                    <div
                      key={index}
                      // onClick={() => {
                      //   props?.setSelectedBank(item);
                      //   props?.setSelectedBank(item);
                      //   setAcceptOpen(true);
                      // }}
                        onClick={() => {
                    setSelectedBank(item);
                    setSelectedBank(item);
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
                ready && fetchToken.length && openPlaid();
              }}
                 
                  className="btn-internal-submit-button mb-4 mt-4"
                  data-dismiss="modal"
                >
                  Add New Bank Account
                </button>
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
</div>
</div>
</div>

   
  );
};

export default BankDetails;
