'use client';
// third party
import { Field, Formik } from 'formik';
// custom
import { CustomDropdown, CustomInput } from 'apps/seller/components';
import stepOneValidationSchema from 'apps/seller/validations/onboarding/stepOneValidation';
import { StepOnboardingProps } from './interface';

const StepOneOnboarding: React.FC<StepOnboardingProps> = ({
  handleStepChange,
}) => {
  // form values - step 1
  const stepOneInitialValues = {};

  // handle submit step 1
  const handleSubmitStepOne = (values: any) => {
    console.log('step 1 values', values);
    // go to next step
    handleStepChange(2)
  };

  // function to handle skip
  const handleSkipStep = () => {
    console.log('handleSkipStep');
    // go to next step
    handleStepChange(2)
  };

  return (
    <>
      {/* title */}
      <h4 className="fw-bold info-title text-center">Business Information</h4>

      <Formik
        initialValues={stepOneInitialValues}
        validationSchema={stepOneValidationSchema}
        enableReinitialize
        onSubmit={(values, { resetForm }) => {
          handleSubmitStepOne(values);
        }}
      >
        {({ values, errors, touched, handleChange, handleSubmit }) => (
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              {/* USDA (FSA) Farm Number - Required */}
              <Field
                component={CustomInput}
                label="USDA Farm Number"
                name="usdaNumber"
                placeHolder="Enter USDA farm number"
                className="form-control"
                type="number"
                showLabel
                showInputBelow
                onKeyDown={(e: any) => {
                  if (e?.key == '.' || e?.key === '-') {
                    e?.preventDefault();
                  }
                }}
                onWheel={(e: any) => e.currentTarget.blur()}
              />

              {/* Registered Business Name - Required */}
              <Field
                component={CustomInput}
                label="Registered Business Name"
                name="registeredBusinessName"
                placeHolder="Enter your registered business name"
                className="form-control"
                type="string"
                showLabel
                showInputBelow
              />

              {/* Registered Business Address - Required */}
              {/* title */}
              <h5 className="fw-bold my-6">
                Registered Business Address{' '}
                <span className="form-label-required">*</span>
              </h5>
              <>
                {/* Address Line */}
                <Field
                  component={CustomInput}
                  label="Address Line"
                  name="addressLine"
                  placeHolder="123 business street"
                  className="form-control"
                  type="string"
                  showLabel
                  showInputBelow
                />

                <div className="">
                  {/* Country */}
                  <Field
                    component={CustomDropdown}
                    label="Country"
                    name="country"
                    placeHolder="Country"
                    className="form-control"
                    type="string"
                    showLabel
                    showInputBelow
                    options={[]}
                    handleChange={handleChange}
                  />

                  {/* Province/State */}
                  <Field
                    component={CustomDropdown}
                    label="Province/State"
                    name="provinceState"
                    placeHolder="Province/State"
                    className="form-control"
                    type="string"
                    showLabel
                    showInputBelow
                    options={[]}
                    handleChange={handleChange}
                  />
                </div>

                {/* City */}
                <Field
                  component={CustomDropdown}
                  label="City"
                  name="city"
                  placeHolder="City"
                  className="form-control"
                  type="string"
                  showLabel
                  showInputBelow
                  options={[]}
                  handleChange={handleChange}
                />

                {/* Zip/Postal Code */}
                <Field
                  component={CustomInput}
                  label="Zip/Postal Code"
                  name="zipPostalCode"
                  placeHolder="Zip/Postal Code"
                  className="form-control"
                  type="string"
                  showLabel
                  showInputBelow
                />
              </>
            </div>

            {/* skip & next button */}
            <div className={`mt-5 d-flex gap-3 w-100`}>
              <button
                className="bg-dark flex-grow-1 p-2 rounded-2 text-white"
                type="submit"
                // onClick={onNext}
              >
                Next
              </button>
              <button
                className="border-0 btn-light rounded-2 p-2 flex-grow-1"
                type="button"
                onClick={handleSkipStep}
              >
                Skip & Go Next
              </button>
            </div>
          </form>
        )}
      </Formik>
    </>
  );
};

export default StepOneOnboarding;
