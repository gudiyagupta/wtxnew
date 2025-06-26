'use client';
// third party
import { Field, Formik } from 'formik';
import toast from 'react-hot-toast';
// custom
import useOnboarding from './useOnboarding';
import {
  ButtonSpinner,
  CustomDropdown,
  CustomInput,
} from 'apps/seller/components';
import stepOneValidationSchema from 'apps/seller/validations/onboarding/stepOneValidation';
import { StepOnboardingProps } from './interface';

const StepOneOnboarding: React.FC<StepOnboardingProps> = ({
  currentStep,
  handleStepChange,
}) => {
  const {
    stepWiseOnboardingAction,
    stepWiseOnboardingLoading,
    skipStep,
    setSkipStep,
  } = useOnboarding();

  // form values - step 1
  const stepOneInitialValues = {
    usdaNumber: '',
    registeredBusinessName: '',
    addressLine: '',
    country: '',
    provinceState: '',
    city: '',
    zipPostalCode: '',
  };

  // handle submit step 1
  const handleSubmitStepOne = async (values: any) => {
    // return
    console.log('step 1 values', values);
    // call onboarding api to submit step 1
    try {
      const { data } = await stepWiseOnboardingAction({
        variables: {
          input: {
            step: 'STEP_1',
            skipStep: false,
            step1Data: {
              usdaNumber: values?.usdaNumber,
              registeredBusinessName: values?.registeredBusinessName,
              addressLine: values?.addressLine,
              country: values?.country,
              provinceState: values?.provinceState,
              city: values?.city,
              zipPostalCode: values?.zipPostalCode,
            },
          },
        },
      });
      // track login event
      // trackMixpanelEvent(TRACK_STEP_WISE_ONBOARDING, {
      //   step: 'STEP_1',
      //   skip: false,
      //   success: data.stepWiseOnboarding.success,
      // });
      
      // handle response
      if (data?.stepWiseOnboarding?.success) {
        toast.success(data?.stepWiseOnboarding?.message);
        // go to next step
        handleStepChange(currentStep + 1);
      } else {
        toast.error(data?.stepWiseOnboarding?.message);
      }
    } catch (err: any) {
      console.log(err);
      toast.error(err?.message);
    }
  };

  // function to handle skip
  const handleSkipStep = async () => {
    // go to next step
    // handleStepChange(currentStep + 1);
    // return;
    // call onboarding api to skip step 1
    try {
      setSkipStep(true);
      const { data } = await stepWiseOnboardingAction({
        variables: {
          input: {
            step: 'STEP_1',
            skipStep: true,
          },
        },
      });
      // track login event
      // trackMixpanelEvent(TRACK_STEP_WISE_ONBOARDING, {
      //   step: 'STEP_1',
      //   skip: true,
      //   success: data?.stepWiseOnboarding?.success,
      // });
      // handle response
      if (data?.stepWiseOnboarding?.success) {
        toast.success(data?.stepWiseOnboarding?.message);
        // go to next step
        handleStepChange(currentStep + 1);
      } else {
        toast.error(data?.stepWiseOnboarding?.message);
      }
    } catch (err: any) {
      console.log(err);
      toast.error(err?.message);
    } finally {
      setSkipStep(false);
    }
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
          <>
            {/* {console.log('🎈 errors', errors)} */}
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

                  {/* d-flex gap-2 justify-content-between */}
                  <div className="">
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
                  </div>
                </>
              </div>

              {/* skip & next button */}
              <div className={`mt-5 d-flex gap-3 w-100`}>
                {/* Next */}
                <button
                  className="bg-dark flex-grow-1 p-2 rounded-2 text-white"
                  type="submit"
                  disabled={skipStep && stepWiseOnboardingLoading}
                >
                  {!skipStep && stepWiseOnboardingLoading ? (
                    <ButtonSpinner />
                  ) : (
                    'Next'
                  )}
                </button>
                {/* Skip & Go Next */}
                <button
                  className="border-0 btn-light rounded-2 p-2 flex-grow-1"
                  type="button"
                  onClick={handleSkipStep}
                  disabled={!skipStep && stepWiseOnboardingLoading}
                >
                  {skipStep && stepWiseOnboardingLoading ? (
                    <ButtonSpinner />
                  ) : (
                    'Skip & Go Next'
                  )}
                </button>
              </div>
            </form>
          </>
        )}
      </Formik>
    </>
  );
};

export default StepOneOnboarding;
