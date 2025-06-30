'use client';
// third party
import { useMutation } from '@apollo/client';
import { Field, Formik } from 'formik';
import toast from 'react-hot-toast';
// custom
import {
  ButtonSpinner,
  CustomDropdown,
  CustomInput,
} from 'apps/seller/components';
import stepOneValidationSchema from 'apps/seller/validations/onboarding/stepOneValidation';
import { EditProfileProps } from '../interface';
// api
import { STEP_WISE_ONBOARDING_ACTION } from 'apps/seller/graphql/mutation/auth';

const EditBusinessInfo: React.FC<EditProfileProps> = ({ details }) => {
  // form values
  const stepOneInitialValues = {
    usdaNumber: details?.usdaNumber || '',
    registeredBusinessName: details?.registeredBusinessName || '',
    addressLine: details?.addressLine || '',
    country: details?.country || '',
    provinceState: details?.provinceState || '',
    city: details?.city || '',
    zipPostalCode: details?.zipPostalCode || '',
  };

  // api - step vise onboarding
  const [stepWiseOnboardingAction, { loading: stepWiseOnboardingLoading }] =
    useMutation(STEP_WISE_ONBOARDING_ACTION);

  // handle redirection
  const redirectToProfile = () => {
    window.location.href = '/app/profile';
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
        // redirect to profile
        redirectToProfile();
      } else {
        toast.error(data?.stepWiseOnboarding?.message);
      }
    } catch (err: any) {
      console.log(err);
      toast.error(err?.message);
    }
  };
  return (
    <div>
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
                {/* Submit */}
                <button
                  className="btn_dark_blue flex-grow-1"
                  type="submit"
                  disabled={stepWiseOnboardingLoading}
                >
                  {stepWiseOnboardingLoading ? <ButtonSpinner /> : 'Submit'}
                </button>
                {/* Cancel */}
                <button
                  className="btn_light_blue flex-grow-1"
                  type="button"
                  onClick={redirectToProfile}
                  disabled={stepWiseOnboardingLoading}
                >
                  Cancel
                </button>
              </div>
            </form>
          </>
        )}
      </Formik>
    </div>
  );
};

export default EditBusinessInfo;
