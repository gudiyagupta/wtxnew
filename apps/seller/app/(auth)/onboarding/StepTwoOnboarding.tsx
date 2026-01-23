'use client';
// third party
import toast from 'react-hot-toast';
import { Field, Formik } from 'formik';
import PhoneInputWithCountrySelect from 'react-phone-number-input';
// custom
import useOnboarding from './useOnboarding';
import {
  ButtonSpinner,
  CustomDropdown,
  CustomInput,
  CustomTextArea,
} from 'apps/seller/components';
import stepTwoValidationSchema from 'apps/seller/validations/onboarding/stepTwoValidation';
import { StepOnboardingProps } from './interface';
import { businessTypeDropdown, industryTypeDropdown } from './constant';
import layoutStyles from './OnboardingLayout.module.css';
import stepTwoStyles from './StepTwoOnboarding.module.css';

const StepTwoOnboarding: React.FC<StepOnboardingProps> = ({
  currentStep,
  handleStepChange,
  onStepComplete,
  isStepCompleted,
  stepData,
  refetchUserDetail,
  userDetails,
}) => {
  const {
    stepWiseOnboardingAction,
    stepWiseOnboardingLoading,
    skipStep,
    setSkipStep,
  } = useOnboarding();
  const aboutCompanyLimit = 800;

  // form values - step 2
  const stepTwoInitialValues = {
    businessRegistrationNumber: stepData?.businessRegistrationNumber || '',
    typeOfBusiness: stepData?.typeOfBusiness || '',
    typeOfIndustry: stepData?.typeOfIndustry || '',
    businessEmailId: stepData?.businessEmailId || userDetails?.email || '',
    businessPhoneNumber: stepData?.businessPhoneNumber || userDetails?.phoneNo || '',
    companyWebsite: stepData?.companyWebsite || '',
    aboutCompany: stepData?.aboutCompany || '',
  };

  // handle submit step 2
  const handleSubmitStepTwo = async (values: any) => {
    // call onboarding api to submit step 2
    try {
      const { data } = await stepWiseOnboardingAction({
        variables: {
          input: {
            step: 'STEP_2',
            skipStep: false,
            step2Data: {
              businessRegistrationNumber: values?.businessRegistrationNumber,
              typeOfBusiness: values?.typeOfBusiness,
              businessEmailId: values?.businessEmailId,
              typeOfIndustry: values?.typeOfIndustry,
              businessPhoneNumber: values?.businessPhoneNumber,
              companyWebsite: values?.companyWebsite,
              aboutCompany: values?.aboutCompany,
            },
          },
        },
      });

      // handle response
      if (data?.stepWiseOnboarding?.success) {
        toast.success(data?.stepWiseOnboarding?.message);
        refetchUserDetail();
        onStepComplete(currentStep);
        // go to next step
        setTimeout(() => {
          handleStepChange(currentStep + 1);
        }, 2000); // 2s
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
    if (isStepCompleted) {
      // go to next step
      handleStepChange(currentStep + 1);
      return;
    }

    // call onboarding api to skip step 2
    try {
      setSkipStep(true);
      const { data } = await stepWiseOnboardingAction({
        variables: {
          input: {
            step: 'STEP_2',
            skipStep: true,
          },
        },
      });

      // handle response
      if (data?.stepWiseOnboarding?.success) {
        // toast.success(data?.stepWiseOnboarding?.message);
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
      <h4 className="fw-bold mb-0">
        Additional Business Identification 
      </h4>

      <Formik
        initialValues={stepTwoInitialValues}
        validationSchema={stepTwoValidationSchema}
        enableReinitialize
        onSubmit={(values, { resetForm }) => {
          handleSubmitStepTwo(values);
        }}
      // onKeyDown={(e: any) => {
      //   if (e?.key === 'Enter') {
      //     e?.preventDefault();
      //   }
      // }}
      >
        {({
          values,
          errors,
          touched,
          setFieldValue,
          handleChange,
          handleSubmit,
        }) => (
          <form onSubmit={handleSubmit} className={layoutStyles.form}>
            <div className={`modal-body ${layoutStyles.scrollArea}`}>
              {/* Business Registration Number - Required */}
              <div className={stepTwoStyles.fieldWithTooltip}>
                <Field
                  component={CustomInput}
                  name="businessRegistrationNumber"
                  placeHolder="Registered Business Number"
                  className="form-control"
                  type="string"
                />
                <div className={stepTwoStyles.tooltipWrapper}>
                  <button
                    type="button"
                    aria-label="Business registration number guidance"
                    aria-describedby="brn-tooltip"
                    className={stepTwoStyles.tooltipIcon}
                  >
                    ?
                  </button>
                  <div className={stepTwoStyles.tooltipTip} role="tooltip" id="brn-tooltip">
                    <p className="mb-2">
                      Your Business Registration Number is issued by the government when your business is registered.
                    </p>
                    <p className="mb-2">
                      You can usually find it on:
                      <br />
                      • Your Business Registration Certificate
                      <br />
                      • Official company incorporation documents
                      <br />
                      • Government business portals or emails
                    </p>
                    <p className="mb-0">
                      It is often called BRN, Company Registration Number, or Incorporation Number.
                    </p>
                  </div>
                </div>
              </div>

              {/* Type of Business (Input field) - Required */}
              <Field
                component={CustomDropdown}
                name="typeOfBusiness"
                placeHolder="Type of Business"
                className="form-control"
                type="string"
                options={businessTypeDropdown}
                handleChange={handleChange}
              />

              {/* Type of Industry - Required */}
              <Field
                component={CustomDropdown}
                name="typeOfIndustry"
                placeHolder="Select Industry"
                className="form-control"
                type="string"
                options={industryTypeDropdown}
                handleChange={handleChange}
              />

              {/* Business Email ID - Not Required */}
              <Field
                component={CustomInput}
                name="businessEmailId"
                placeHolder="Business Email"
                className="form-control"
                type="string"
                isRequired={false}
              />

              {/* Business Phone Number - Not Required */}
              <div className="mt-3">
                <PhoneInputWithCountrySelect
                  className="w-100"
                  name="businessPhoneNumber"            
                  defaultCountry="US"
                  placeholder="Business Phone number"
                  internationalIcon={() => null}
                  value={values?.businessPhoneNumber}
                  onChange={(e) => {
                    setFieldValue('businessPhoneNumber', e);
                  }}
                />
                {errors.businessPhoneNumber &&
                  touched.businessPhoneNumber &&
                  errors.businessPhoneNumber && (
                    <p className="text-danger mt-2">
                      {errors?.businessPhoneNumber as string}
                    </p>
                  )}
              </div>

              {/* Company Website (Input field) - Not Required */}
              <Field
                component={CustomInput}
                name="companyWebsite"
                placeHolder="Website"
                className="form-control"
                type="string"
                isRequired={false}
              />

              {/* About Company  (Input field) - Not Required */}
              <div className={stepTwoStyles.aboutCompanyWrapper}>
                <Field
                  component={CustomTextArea}
                  name="aboutCompany"
                  placeHolder="Provide a short overview of your company and its services?"
                  className="form-control onboarding-long-input"
                  type="string"
                  isRequired={false}
                  maxLength={aboutCompanyLimit}
                />
                <div className={stepTwoStyles.characterCount}>
                  {(values?.aboutCompany?.length || 0)}/{aboutCompanyLimit}
                </div>
                <div className={stepTwoStyles.tooltipWrapper}>
                  <button
                    type="button"
                    aria-label="About company description guidance"
                    aria-describedby="about-company-tooltip"
                    className={stepTwoStyles.tooltipIcon}
                  >
                    ?
                  </button>
                  <div
                    className={stepTwoStyles.tooltipTip}
                    role="tooltip"
                    id="about-company-tooltip"
                  >
                    <p className="mb-0 ">
                      Briefly describe what your business does, the products you
                      sell, and your main market focus (e.g., farmer growing
                      organic vegetables, dairy producer supplying local
                      markets, or exporter of grains).
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* skip & next button */}
            <div className={`${layoutStyles.actions} d-flex flex-column flex-sm-row w-100`}>
              <button
                className={`${layoutStyles.actionButton} btn_light_blue text-nowrap`}
                type="button"
                onClick={handleSkipStep}
                disabled={stepWiseOnboardingLoading}
              >
                {skipStep && stepWiseOnboardingLoading ? (
                  <ButtonSpinner />
                ) : (
                  'Skip & Go next'
                )}
              </button>
              <button
                className={`${layoutStyles.actionButton} btn_dark_blue text-nowrap`}
                type="submit"
                disabled={stepWiseOnboardingLoading}
              >
                {!skipStep && stepWiseOnboardingLoading ? (
                  <ButtonSpinner />
                ) : (
                  'Next'
                )}
              </button>
            </div>
          </form>
        )}
      </Formik>
    </>
  );
};

export default StepTwoOnboarding;
