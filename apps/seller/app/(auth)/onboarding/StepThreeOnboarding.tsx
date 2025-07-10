'use client';
// third party
import { useState } from 'react';
import { Field, Formik } from 'formik';
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';
import { useMutation } from '@apollo/client';
// custom
import useOnboarding from './useOnboarding';
import CustomFileUploader, {
  CustomDropdown,
} from 'apps/seller/components/customFields/customComponents';
import stepThreeValidationSchema from 'apps/seller/validations/onboarding/stepThreeValidation';
import { StepOnboardingProps } from './interface';
import { BACK_ARROW_ICON } from 'apps/seller/assets';
import { ButtonSpinner } from 'apps/seller/components';
import { certificatesDropdown } from './constant';
import { handleRequestKyc } from 'apps/seller/utils';
import FcmTokenComp from 'apps/seller/components/firebaseForeground/firebaseForeground';
// api
import { REQUEST_KYC } from 'apps/seller/graphql/mutation/shufti-pro';

const StepThreeOnboarding: React.FC<StepOnboardingProps> = ({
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

  const [fcmCalled, setFCMCalled] = useState(false);
  const [RequestKYC] = useMutation(REQUEST_KYC);

  // form values - step 3
  const stepThreeInitialValues = {
    businessRegistrationCertificate: stepData?.businessRegistrationCertificate || [],
    additionalCertificateName: stepData?.additionalCertificateName || '',
    additionalCertifications: stepData?.additionalCertifications || null,
    companyLogo: stepData?.companyLogo || null,
    companyImagesVideos: stepData?.companyImagesVideos || [],
    awardsRecognition: stepData?.awardsRecognition || [],
  };

  // handle submit step 3
  const handleSubmitStepThree = async (values: any) => {
    console.log('step 3 values', values);
    // return;
    // call onboarding api to submit step 3
    try {
      const { data } = await stepWiseOnboardingAction({
        variables: {
          input: {
            step: 'STEP_3',
            skipStep: false,
            step3Data: {
              businessRegistrationCertificate:
                values?.businessRegistrationCertificate,
              additionalCertificateName: values?.additionalCertificateName,
              additionalCertifications: values?.additionalCertifications,
              companyLogo: values?.companyLogo,
              companyImagesVideos: values?.companyImagesVideos,
              awardsRecognition: values?.awardsRecognition,
            },
          },
        },
      });
      // track login event
      // trackMixpanelEvent(TRACK_STEP_WISE_ONBOARDING, {
      //   step: 'STEP_3',
      //   skip: false,
      //   success: data?.stepWiseOnboarding?.success,
      // });

      // handle response
      if (data?.stepWiseOnboarding?.success) {
        toast.success(data?.stepWiseOnboarding?.message);
        setFCMCalled(true);
        Cookies.set('onboardedStatus', data?.stepWiseOnboarding?.isCompleted);
        window.localStorage.setItem('onboardedStatus',  data?.stepWiseOnboarding?.isCompleted);
        toast.success(data?.sellerOnboarding?.message);
        handleRequestKyc(RequestKYC);
        // redirect to dashboard
        window.location.href = '/app/dashboard';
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
      window.location.href = '/app/dashboard';
      return;
      // // go to next step
      // handleStepChange(currentStep + 1);
    }
    // return;
    // call onboarding api to skip step 3
    try {
      setSkipStep(true);
      const { data } = await stepWiseOnboardingAction({
        variables: {
          input: {
            step: 'STEP_3',
            skipStep: true,
          },
        },
      });
      // track login event
      // trackMixpanelEvent(TRACK_STEP_WISE_ONBOARDING, {
      //   step: 'STEP_3',
      //   skip: true,
      //   success: data?.stepWiseOnboarding?.success,
      // });
      // handle response
      if (data?.stepWiseOnboarding?.success) {
        toast.success(data?.stepWiseOnboarding?.message);
        setFCMCalled(true);
        Cookies.set('onboardedStatus', data?.stepWiseOnboarding?.isCompleted);
        window.localStorage.setItem('onboardedStatus',  data?.stepWiseOnboarding?.isCompleted);
        toast.success(data?.sellerOnboarding?.message);
        handleRequestKyc(RequestKYC);
        // redirect to dashboard
        window.location.href = '/app/dashboard';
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
      {fcmCalled && <FcmTokenComp />}
      {/* title */}
      <h4 className="fw-bold info-title text-center">
        Upload Business Documents
      </h4>
      <Formik
        initialValues={stepThreeInitialValues}
        validationSchema={stepThreeValidationSchema}
        enableReinitialize
        onSubmit={(values) => {
          handleSubmitStepThree(values);
        }}
        onKeyDown={(e: any) => {
          if (e?.key === 'Enter') {
            e?.preventDefault()
          }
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
          <>
            {/* {console.log("errors ", errors)}
          {console.log("values ", values)} */}
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {/* Business Registration Certificate (Upload) - Required */}
                <Field
                  label="Business Registration Certificate"
                  name="businessRegistrationCertificate"
                  component={CustomFileUploader}
                  text="Please upload up to three scanned documents or high resolution as .png, .jpeg or .pdf smaller than 5MB"
                  placeholder="Drop your files here or click to browse"
                  btnName="Upload File"
                  maxFiles="3"
                  multiple
                  customLogoClass="bi-images"
                />

                {/* Additional Certifications (dropdown) + Upload - Not Required */}
                <>
                  {/* select certificate type dropdown */}
                  <Field
                    component={CustomDropdown}
                    label="Additional Certifications"
                    name="additionalCertificateName"
                    placeHolder="Select Certification Type"
                    className="form-control"
                    type="string"
                    showLabel
                    showInputBelow
                    options={certificatesDropdown}
                    handleChange={handleChange}
                    isRequired={false}
                  />
                  {/* input */}
                  <Field
                    // label="Additional Certifications"
                    name="additionalCertifications"
                    component={CustomFileUploader}
                    btnName="Upload Certificate"
                    placeholder="Upload your certificate"
                    isRequired={false}
                    customLogoClass="bi-image"
                  />
                </>

                {/* Company Logo Upload - Required */}
                <Field
                  label="Company Logo"
                  name="companyLogo"
                  component={CustomFileUploader}
                  placeholder="Upload your company logo"
                  btnName="Choose Logo"
                  customLogoClass="bi-image"
                />

                {/* Company Images/Videos Upload - Not Required */}
                <Field
                  label="Company Images/Videos"
                  name="companyImagesVideos"
                  component={CustomFileUploader}
                  placeholder="Upload company photos & videos"
                  btnName="Upload Media"
                  multiple
                  isRequired={false}
                  customLogoClass="bi-images"
                />

                {/* Awards & Recognition Upload - Not Required */}
                <Field
                  label="Awards & Recognition"
                  name="awardsRecognition"
                  component={CustomFileUploader}
                  placeholder="Upload certificates of awards & recognition"
                  btnName="Upload Awards"
                  multiple
                  isRequired={false}
                  customLogoClass="bi-award"
                />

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
                  <div className='d-flex flex-column flex-sm-row gap-3 w-100'>
                    {/* complete */}
                    <button
                      className="btn_dark_blue flex-fill text-nowrap"
                      type="submit"
                      disabled={stepWiseOnboardingLoading}
                    >
                      {!skipStep && stepWiseOnboardingLoading ? (
                        <ButtonSpinner />
                      ) : (
                        'Complete'
                      )}
                    </button>
                    {/* Skip & Complete Later */}
                    <button
                      className="btn_light_blue flex-fill text-nowrap"
                      type="button"
                      onClick={handleSkipStep}
                      disabled={stepWiseOnboardingLoading}
                    >
                      {skipStep && stepWiseOnboardingLoading ? (
                        <ButtonSpinner />
                      ) : (
                        'Skip & Complete Later'
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </>
        )}
      </Formik>
    </>
  );
};

export default StepThreeOnboarding;
