'use client';
// third party
import toast from 'react-hot-toast';
import { Field, Formik } from 'formik';
import PhoneInputWithCountrySelect from 'react-phone-number-input';
import { PiBuildingsBold, PiHashBold } from "react-icons/pi";
import { MdEmail } from "react-icons/md";
import { IoGlobeSharp } from "react-icons/io5";
// custom
import useOnboarding from './useOnboarding';
import { StepOnboardingProps } from './interface';
import {
  ButtonSpinner,
  CustomDropdown,
  CustomInput,
} from 'apps/ppd/components';
import { businessTypeDropdown, industryTypeDropdown } from './constant';
import stepTwoValidationSchema from 'apps/ppd/validations/onboarding/stepTwoValidation';
import layoutStyles from './OnboardingLayout.module.css';
import { CustomTextArea } from 'apps/ppd/components/customFields/customComponents';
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
    businessPhoneNumber: stepData?.businessPhoneNumber || userDetails?.phone || '',
    companyWebsite: stepData?.companyWebsite || '',
    aboutCompany: stepData?.aboutCompany || '',
  };

  // handle submit step 2
  const handleSubmitStepTwo = async (values: any) => {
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
      <div className="d-flex align-items-center gap-2 mb-2">
        <h4 className="fw-bold mb-0">Additional Business Identification</h4>
      </div>

      <Formik
        initialValues={stepTwoInitialValues}
        validationSchema={stepTwoValidationSchema}
        enableReinitialize
        onSubmit={(values, { resetForm }) => {
          handleSubmitStepTwo(values);
        }}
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
                  label="Registered Business Number"
                  name="businessRegistrationNumber"
                  placeHolder="Registered Business Number"
                  className="form-control"
                  type="string"
                  icon={<PiHashBold size={16} />}
                  showInputBelow
                  showLabel={false}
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
                label="Type of Business"
                name="typeOfBusiness"
                placeHolder="Type of Business"
                className="form-control"
                type="string"
                icon={<PiBuildingsBold size={16} />}
                showInputBelow
                showLabel={false}
                options={businessTypeDropdown}
                handleChange={handleChange}
              />

              {/* Type of Industry - Required */}
              <Field
                component={CustomDropdown}
                label="Type of Industry"
                name="typeOfIndustry"
                placeHolder="Select Industry"
                className="form-control"
                type="string"
                showLabel={false}
                showInputBelow
                options={industryTypeDropdown}
                handleChange={handleChange}
              />

              {/* Business Email ID - Not Required */}
              <Field
                component={CustomInput}
                label="Business Email"
                name="businessEmailId"
                placeHolder="Business Email"
                className="form-control"
                type="string"
                icon={<MdEmail size={16} />}
                showLabel={false}
                showInputBelow
                isRequired={false}
              />

              {/* Business Phone Number - Not Required */}
              <div className="mt-3">
                <PhoneInputWithCountrySelect
                  name="businessPhoneNumber"
                  defaultCountry="US"
                  placeholder="Business Phone number"
                  value={values?.businessPhoneNumber}
                  className="w-100"
                  onChange={(e) => {
                    setFieldValue('businessPhoneNumber', e);
                  }}
                />
                {errors.businessPhoneNumber && touched.businessPhoneNumber && errors.businessPhoneNumber && (
                  <p className="text-danger mt-1">
                    {errors?.businessPhoneNumber as string}
                  </p>
                )}
              </div>

              {/* Company Website (Input field) - Not Required */}
              <Field
                component={CustomInput}
                label="Website"
                name="companyWebsite"
                placeHolder="Website"
                className="form-control"
                type="string"
                icon={<IoGlobeSharp size={16} />}
                showLabel={false}
                showInputBelow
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
                  showLabel={false}
                  showInputBelow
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
                       Describe your core business activities, products/services, and target customers.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* navigation buttons */}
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
