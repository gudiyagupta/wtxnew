'use client';

import { Formik, Form, Field } from 'formik';
import * as Yup from 'yup';
import CloseIcon from '../../assets/Close.png';
import { CustomDropdown, CustomInput } from '../customFields/customComponents';
import ButtonSpinner from '../spinner/ButtonSpinner';
// import ButtonSpinner from '../loader/ButtonSpinner';
// import { CustomDropdown, CustomInput } from '../customFields/customComponents';

interface BankDetailsModalProps {
  isLoading: boolean;
  onClose: () => void;
  onSubmit: (values: BankDetailsFormValues) => void;
  initialData?: BankDetailsFormValues; // for edit
}

export interface BankDetailsFormValues {
  country: string[];
  bankName: string;
  accountNumber: string;
  ifscCode: string;
}

const countryOptions = [
  { name: 'India', label: 'India' },
  { name: 'United States', label: 'United States' },
  { name: 'Germany', label: 'Germany' },
  { name: 'Australia', label: 'Australia' },
];

const validationSchema = Yup.object().shape({
  country: Yup.string().min(1, 'Please select at least one country'),
  bankName: Yup.string().required('Bank name is required'),
  accountNumber: Yup.string().required('Account number is required'),
  ifscCode: Yup.string().required('IFSC code is required'),
});

const BankDetailsModal: React.FC<BankDetailsModalProps> = ({
  isLoading,
  onClose,
  onSubmit,
  initialData,
}) => {
  const initialValues: BankDetailsFormValues = initialData || {
    country: [],
    bankName: '',
    accountNumber: '',
    ifscCode: '',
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
                {initialData ? 'Edit Bank Details' : 'Bank Details'}
              </h5>
            </div>
            <div className="modal-body px-4">
              <Formik
                initialValues={initialValues}
                validationSchema={validationSchema}
                enableReinitialize
                onSubmit={onSubmit}
              >
                {({ handleChange }) => (
                  <Form>
                    <Field
                      component={CustomDropdown}
                      label="Country"
                      name="country"
                      className="form-control"
                      showLabel
                      options={countryOptions}
                      handleChange={handleChange}
                    />
                    {/* Other Fields */}
                    <Field
                      name="bankName"
                      label="Bank Name"
                      showLabel
                      component={CustomInput}
                      className="form-control"
                      placeHolder="Enter bank name"
                    />

                    <Field
                      name="accountNumber"
                      label="Account Number"
                      showLabel
                      component={CustomInput}
                      className="form-control"
                      placeHolder="Enter account number"
                    />

                    <Field
                      name="ifscCode"
                      label="IFSC Code"
                      showLabel
                      component={CustomInput}
                      className="form-control"
                      placeHolder="Enter IFSC code"
                    />

                    <div className="w-100 mt-4">
                      <button
                        type="submit"
                        className="btn-custom w-100"
                        disabled={isLoading}
                      >
                        {!isLoading ? (
                          initialData ? (
                            'Update'
                          ) : (
                            'Submit'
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
          </div>
        </div>
      </div>
    </>
  );
};

export default BankDetailsModal;
