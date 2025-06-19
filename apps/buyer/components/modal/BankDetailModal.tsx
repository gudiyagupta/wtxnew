'use client';

import { useEffect, useState } from 'react';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import CloseIcon from '../../assets/Close.png';
import ButtonSpinner from '../loader/ButtonSpinner';
import dynamic from 'next/dynamic';
import Loader from '../Loader';
import { useMutation } from '@apollo/client';
import {
  ADD_MANUAL_BANK,
  UPDATE_MANUAL_BANK,
} from 'apps/buyer/graphql/mutation/payx';
import toast from 'react-hot-toast';

interface BankDetailsModalProps {
  modalLoading: boolean;
  onClose: () => void;
  countriesList: any;
  notes: any;
  setnotes: any;
  AccounData: any;
  BuyerData:any
}

const DynamicBundledEditor = dynamic(
  () => import('../../components/text-editor/variant'),
  { ssr: false }
);

const validationSchema = Yup.object().shape({
  country: Yup.string().required('Country is required'),
  details: Yup.string().required('Account Detail is required'),
});

const BankDetailsModal: React.FC<BankDetailsModalProps> = ({
  modalLoading,
  onClose,
  countriesList,
  notes,
  setnotes,
  AccounData,
  BuyerData
}) => {
  const [addBankAccount] = useMutation(ADD_MANUAL_BANK);
  const [updateBankAccount] = useMutation(UPDATE_MANUAL_BANK);
  const [initialValues, setInitialValues] = useState({
    country: '',
    details: '',
  });
  const [loading, setLoading] = useState<boolean>(false);
  console.log('country', countriesList);
  useEffect(() => {
    if (AccounData?.country) {
      setInitialValues({
        country: AccounData.country || '',
        details: AccounData.paymentDetails || '', // or another fallback if details exist
      });
      setnotes(AccounData.paymentDetails || '')
    }
  }, [AccounData]); 
  const handleAddBank = async (values: any) => {
    try {
      setLoading(true);
      const { data } = await addBankAccount({
        variables: {
          input: {
            country: values?.country,
            paymentDetails: values?.details,
          },
        },
      });

      if (!data?.addBankAccount?.success)
        toast.error(data?.addBankAccount?.message);
      else {
        toast.success(data?.addBankAccount?.message);
        onClose();
        setTimeout(() => {
          window.location.reload()
        }, 1000);
      }

      setLoading(false);
    } catch (err: any) {
      toast.error(err.message);
      setLoading(false);
    }
  };
  const handleEditBank = async (values: any) => {
    try {
      setLoading(true);
      const { data } = await updateBankAccount({
        variables: {
          input: {
            id: AccounData?.id,
            country: values?.country,
            paymentDetails: values?.details,
          },
        },
      });

      if (!data?.updateBankAccount?.success)
        toast.error(data?.updateBankAccount?.message);
      else {
        toast.success(data?.updateBankAccount?.message);
        onClose();
        setTimeout(() => {
          window.location.reload()
        }, 1000);
      }

      setLoading(false);
    } catch (err: any) {
      toast.error(err.message);
      setLoading(false);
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
                src={CloseIcon.src}
                alt="close"
                className="cursor-pointer"
                onClick={onClose}
              />
            </div>

            <div className="modal-header border-0 justify-content-center">
              <h5 className="modal-title">
                {BuyerData?.isAccountAdded ? 'Edit Bank Details' : 'Add Bank Details'}
              </h5>
            </div>
            {modalLoading ? (
              <>
                <div
                  className="d-flex justify-content-center align-items-center h-100"
                  style={{ minHeight: '300px' }}
                >
                  <div className="spinner-border primary" role="status"></div>
                </div>
              </>
            ) : (
              <>
                <div className="modal-body px-4">
                  <Formik
                    initialValues={initialValues}
                    validationSchema={validationSchema}
                    enableReinitialize
                    onSubmit={(values) => {
                      console.log('Form Values:', values);
                      AccounData?.country
                        ? handleEditBank(values)
                        : handleAddBank(values);
                      // Call your add/update API here
                    }}
                  >
                    {({ setFieldValue, values, errors, touched }) => (
                      <Form>
                        {/* Country Dropdown */}
                        <div className="mb-3 custom-select-dropdown">
                          <label className="form-label-custom" htmlFor="email">
                            <span className="form-label-custom">Country</span>
                            <span className="form-label-required">*</span>
                          </label>
                          <select
                            className="form-control "
                            name="country"
                            value={values?.country}
                            onChange={(e) =>
                              setFieldValue('country', e.target.value)
                            }
                          >
                            <option value="">Select Country</option>
                            {countriesList?.map((state: any, idx: any) => (
                              <option key={idx} value={state?.name}>
                                {state?.label}
                              </option>
                            ))}
                          </select>
                          {errors.country && touched.country && (
                            <div className="text-danger">{errors.country}</div>
                          )}
                        </div>

                        {/* Text Editor */}
                        <div className="mt-3">
                          <label className="form-label-custom" htmlFor="email">
                            <span className="form-label-custom">
                              Account Details
                            </span>
                            <span className="form-label-required">*</span>
                          </label>
                          <DynamicBundledEditor
                            defaultContent={values?.details}
                            setFieldValue={(field: string, value: any) =>
                              setFieldValue(field, value)
                            }
                            setNotes={(value: string) => {
                              setFieldValue('details', value);
                              setnotes(value);
                            }}
                            placeholder={`Account Holder Name:-\nAccount Number:-\nAccount Type:-\nBank Name:-\nRouting Number:-`}                          />
                          {errors.details && touched.details && (
                            <div className="text-danger">{errors.details}</div>
                          )}
                        </div>

                        {/* Submit Button */}
                        <div className="w-100 mt-4">
                          <button
                            type="submit"
                            className="btn-custom w-100"
                            disabled={loading}
                          >
                            {!loading ? (
                              BuyerData?.isAccountAdded ? (
                                'Update Bank Account'
                              ) : (
                                'Add Bank Account'
                              )
                            ) : (
                              <ButtonSpinner />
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
