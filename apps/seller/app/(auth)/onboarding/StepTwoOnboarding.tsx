'use client';
// third party
import toast from 'react-hot-toast';
import { Field, Formik } from 'formik';
import PhoneInputWithCountrySelect from 'react-phone-number-input';
import { PiBuildingsBold, PiHashBold } from "react-icons/pi";
import { MdEmail } from "react-icons/md";
import { IoGlobeSharp } from "react-icons/io5";
import { FaPhone } from "react-icons/fa6";
import { FaFileAlt } from "react-icons/fa";
// custom
import useOnboarding from './useOnboarding';
import {
  ButtonSpinner,
  CustomDropdown,
  CustomInput,
} from 'apps/seller/components';
import stepTwoValidationSchema from 'apps/seller/validations/onboarding/stepTwoValidation';
import { StepOnboardingProps } from './interface';
import { BACK_ARROW_ICON } from 'apps/seller/assets';
import { businessTypeDropdown, industryTypeDropdown } from './constant';
import Tooltip from 'apps/seller/components/tooltip/DynamicTooltip';

const StepTwoOnboarding: React.FC<StepOnboardingProps> = ({
  currentStep,
  handleStepChange,
  isStepCompleted,
  stepData,
  refetchUserDetail,
}) => {
  const {
    stepWiseOnboardingAction,
    stepWiseOnboardingLoading,
    skipStep,
    setSkipStep,
  } = useOnboarding();

  // form values - step 2
  const stepTwoInitialValues = {
    businessRegistrationNumber: stepData?.businessRegistrationNumber || '',
    typeOfBusiness: stepData?.typeOfBusiness || '',
    typeOfIndustry: stepData?.typeOfIndustry || '',
    businessEmailId: stepData?.businessEmailId || '',
    businessPhoneNumber: stepData?.businessPhoneNumber || '',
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
      <h4 className="fw-bold info-title text-center">
        Additional Business Information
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
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              {/* Business Registration Number - Required */}
              <Field
                component={CustomInput}
                label={
                  <span className="d-flex align-items-center gap-1">
                    <PiHashBold size={16}/>
                    Business Registration Number
                    <span className="text-danger">*</span>
                    <Tooltip>Enter the number shown on your official business registration certificate. If your country does not issue a registration number, provide your equivalent identifier.</Tooltip>
                    </span>
                }
                name="businessRegistrationNumber"
                placeHolder="Business Registration Number"
                className="form-control"
                type="string"
                showLabel
                isRequired={false}
                showInputBelow
              />

              {/* Type of Business (Input field) - Required */}
              <Field
                component={CustomDropdown}
                label="Type of Business"
                name="typeOfBusiness"
                placeHolder="Type of Business"
                className="form-control"
                type="string"
                icon={<PiBuildingsBold size={16} />}
                showLabel
                showInputBelow
                options={businessTypeDropdown}
                handleChange={handleChange}
              />

              {/* Type of Industry - Required */}
              <Field
                component={CustomDropdown}
                label="Type of Industry"
                name="typeOfIndustry"
                placeHolder="Type of Industry"
                className="form-control"
                type="string"
                showLabel
                showInputBelow
                options={industryTypeDropdown}
                handleChange={handleChange}
              />

              {/* Business Email ID - Not Required */}
              <Field
                component={CustomInput}
                label="Business Email ID"
                name="businessEmailId"
                placeHolder="Business Email ID"
                className="form-control"
                type="string"
                icon={<MdEmail size={16} />}
                showLabel
                showInputBelow
                isRequired={false}
              />

              {/* Business Phone Number - Not Required */}
              <div className="my-3">
                <label className="form-label-custom" htmlFor="name">
                  <FaPhone className='me-1' />
                  <span className="form-label-custom fw-semibold">
                    Business Phone
                  </span>
                </label>
                <PhoneInputWithCountrySelect
                  name="businessPhoneNumber"
                  defaultCountry="US"
                  placeholder="Eg. 9999065439"
                  value={values?.businessPhoneNumber}
                  onChange={(e) => {
                    setFieldValue('businessPhoneNumber', e);
                  }}
                />
                {errors.businessPhoneNumber && touched.businessPhoneNumber && errors.businessPhoneNumber && (
                    <p className='text-danger ms-8'>
                      {errors?.businessPhoneNumber as string}
                    </p>
                  )}
              </div>

              {/* Company Website (Input field) - Not Required */}
              <Field
                component={CustomInput}
                label="Company Website"
                name="companyWebsite"
                placeHolder="Company Website"
                className="form-control"
                type="string"
                icon={<IoGlobeSharp size={16} />}
                showLabel
                showInputBelow
                isRequired={false}
              />

              {/* About Company  (Input field) - Not Required */}
              <Field
                component={CustomInput}
                label={
                  <span className="d-flex align-items-center gap-1">
                    <FaFileAlt size={16}/>
                    About your business
                    <Tooltip>Briefly describe what your business does, the products you sell, and your main market focus (e.g., farmer growing organic vegetables, dairy producer supplying local markets, or exporter of grains).</Tooltip>
                    </span>
                }
                name="aboutCompany"
                placeHolder="About Company"
                className="form-control"
                type="string"
                showLabel
                showInputBelow
                isRequired={false}
              />
            </div>

            {/* skip & next button */}
            <div className="mt-5 d-flex flex-column flex-sm-row justify-content-between gap-3">
              <button
                className="btn_light_blue d-flex align-items-center justify-content-center"
                onClick={() => handleStepChange(currentStep - 1)}
                disabled={stepWiseOnboardingLoading}
              >
                <img
                  src={BACK_ARROW_ICON?.src}
                  alt="Back"
                  className="me-2 h25px"
                />
                Back
              </button>
              {/* skip & next button */}
              <div className="d-flex flex-column flex-sm-row gap-3 w-100">
                <button
                  className="btn_dark_blue flex-fill text-nowrap"
                  type="submit"
                  disabled={stepWiseOnboardingLoading}
                >
                  {!skipStep && stepWiseOnboardingLoading ? (
                    <ButtonSpinner />
                  ) : (
                    'Next'
                  )}
                </button>
                <button
                  className="btn_light_blue flex-fill text-nowrap"
                  type="button"
                  onClick={handleSkipStep}
                  disabled={stepWiseOnboardingLoading}
                >
                  {skipStep && stepWiseOnboardingLoading ? (
                    <ButtonSpinner />
                  ) : (
                    'Skip & Go Next'
                  )}
                </button>
              </div>
            </div>
          </form>
        )}
      </Formik>
    </>
  );
};

export default StepTwoOnboarding;
