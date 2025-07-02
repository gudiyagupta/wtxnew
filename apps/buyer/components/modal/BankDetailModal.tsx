'use client';
// third party
import { useMemo } from 'react';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { useMutation, useQuery } from '@apollo/client';
import toast from 'react-hot-toast';
// custom
import CloseIcon from '../../assets/Close.png';
import ButtonSpinner from '../loader/ButtonSpinner';
import TextEditor from '../text-editor/TextEditor';
// api
import {
  ADD_MANUAL_BANK,
  GET_BANK_ACCOUNT_DETAIL,
  UPDATE_MANUAL_BANK,
} from 'apps/buyer/graphql/mutation/payx';

interface BankDetailsModalProps {
  onClose: () => void;
  countriesList: any;
  isAccountAdded: boolean;
  refetchUserDetails: () => void;
}

const validationSchema = Yup.object().shape({
  country: Yup.string().required('Country is required'),
  details: Yup.string().required('Account details is required'),
});

const BankDetailsModal: React.FC<BankDetailsModalProps> = ({
  onClose,
  countriesList,
  isAccountAdded,
  refetchUserDetails,
}) => {
  // api - get bank details
  const { loading: BankDetailDataLoading, data: BankDetailData } = useQuery(
    GET_BANK_ACCOUNT_DETAIL,
    {
      fetchPolicy: 'network-only',
    }
  );

  // bank account data
  const AccountData = BankDetailData?.getBankAccount?.data;

  // form values
  const initialValues = useMemo(
    () => ({
      country: AccountData?.country || '',
      details: AccountData?.paymentDetails || '',
    }),
    [AccountData]
  );

  // mutations
  const [addBankAccount, { loading: addBankLoading }] =
    useMutation(ADD_MANUAL_BANK);
  const [updateBankAccount, { loading: updateBankLoading }] =
    useMutation(UPDATE_MANUAL_BANK);

  // function to handle add bank
  const handleAddBank = async (values: any) => {
    try {
      const { data } = await addBankAccount({
        variables: {
          input: {
            country: values?.country,
            paymentDetails: values?.details,
          },
        },
      });
      // handle response
      if (!data?.addBankAccount?.success)
        toast.error(data?.addBankAccount?.message);
      else {
        toast.success(data?.addBankAccount?.message);
        const stored = sessionStorage.getItem('pendingBankQuote');
        const BuyerId = localStorage.getItem('userId');
        if (stored) {
          const { path, userId } = JSON.parse(stored);
          console.log(BuyerId, path, userId);

          if (path && userId === BuyerId) {
            sessionStorage.removeItem('pendingBankQuote');
            window.location.href = path;
          }
        }

        refetchUserDetails?.();
        onClose();
      }
    } catch (err: any) {
      toast.error(err?.message);
    }
  };

  // function to handle update bank
  const handleEditBank = async (values: any) => {
    try {
      if (!AccountData?.id) {
        toast.error('Bank account ID not available');
        return;
      }
      const { data } = await updateBankAccount({
        variables: {
          input: {
            id: AccountData?.id,
            country: values?.country,
            paymentDetails: values?.details,
          },
        },
      });
      // handle response
      if (!data?.updateBankAccount?.success)
        toast.error(data?.updateBankAccount?.message);
      else {
        toast.success(data?.updateBankAccount?.message);
        refetchUserDetails?.();
        onClose();
      }
    } catch (err: any) {
      toast.error(err?.message);
    }
  };

  return (
    <>
      <div
        className="modal show d-block"
        id="exampleModalCenter"
        role="dialog"
        aria-labelledby="exampleModalCenterTitle"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content position-relative">
            <div className="position-absolute top-0 end-0 p-2">
              <img
                src={CloseIcon?.src}
                alt="close"
                className="cursor-pointer"
                onClick={onClose}
              />
            </div>

            <div className="modal-header border-0 justify-content-center">
              <h5 className="modal-title">
                {isAccountAdded ? 'Edit Bank Details' : 'Add Bank Details'}
              </h5>
            </div>
            {BankDetailDataLoading ? (
              <>
                <div className="d-flex justify-content-center align-items-center h-100 minH300">
                  <div className="spinner-border primary" role="status"></div>
                </div>
              </>
            ) : (
              <>
                <div className=" px-4 pb-4">
                  <Formik
                    initialValues={initialValues}
                    validationSchema={validationSchema}
                    enableReinitialize
                    onSubmit={(values) => {
                      AccountData?.id
                        ? handleEditBank(values)
                        : handleAddBank(values);
                    }}
                  >
                    {({ setFieldValue, values, errors, touched }) => (
                      <Form>
                        <div className="modal-body">
                          {/* Country Dropdown */}
                          <div className="mb-3 custom-select-dropdown">
                            <label
                              className="form-label-custom"
                              htmlFor="country"
                            >
                              <span className="form-label-custom">Country</span>
                              <span className="form-label-required">*</span>
                            </label>
                            <select
                              className="form-control "
                              name="country"
                              value={values?.country}
                              onChange={(e) =>
                                setFieldValue('country', e?.target?.value)
                              }
                            >
                              <option value="">Select Country</option>
                              {countriesList?.map((state: any, idx: number) => (
                                <option key={idx} value={state?.name}>
                                  {state?.label}
                                </option>
                              ))}
                            </select>
                            {errors?.country && touched?.country && (
                              <div className="text-danger">
                                {errors?.country as string}
                              </div>
                            )}
                          </div>

                          {/* Text Editor */}
                          <div className="mt-3">
                            <label
                              className="form-label-custom"
                              htmlFor="details"
                            >
                              <span className="form-label-custom">
                                Account Details
                              </span>
                              <span className="form-label-required">*</span>
                            </label>

                            <TextEditor
                              defaultContent={values?.details}
                              onChange={(val: string) => {
                                setFieldValue('details', val);
                              }}
                              placeholder={`Account Holder Name:-<br/>
                                Account Number:-<br/>
                                Account Type:-<br/>
                                Bank Name:-<br/>
                                Routing Number:-`}
                            />

                            {errors?.details && touched?.details && (
                              <div className="text-danger">
                                {errors?.details as string}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Submit Button */}
                        <div className="w-100 mt-4">
                          <button
                            type="submit"
                            className="btn-custom w-100"
                            disabled={addBankLoading || updateBankLoading}
                          >
                            {addBankLoading || updateBankLoading ? (
                              <ButtonSpinner />
                            ) : isAccountAdded ? (
                              'Update Bank Account'
                            ) : (
                              'Add Bank Account'
                            )}
                          </button>
                        </div>
                      </Form>
                    )}
                  </Formik>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default BankDetailsModal;
