'use client';
// third party
import { Field, Formik } from 'formik';
import toast from 'react-hot-toast';
// custom
import useOnboarding from './useOnboarding';
import CustomFileUploader, {
  CustomDropdown,
} from 'apps/seller/components/customFields/customComponents';
import stepThreeValidationSchema from 'apps/seller/validations/onboarding/stepThreeValidation';
import { StepOnboardingProps } from './interface';
import { BACK_ARROW_ICON } from 'apps/seller/assets';
import { ButtonSpinner } from 'apps/seller/components';

const StepThreeOnboarding: React.FC<StepOnboardingProps> = ({
  currentStep,
  handleStepChange,
}) => {
  const {
    stepWiseOnboardingAction,
    stepWiseOnboardingLoading,
    skipStep,
    setSkipStep,
  } = useOnboarding();

  const values: any = [];

  // form values - step 3
  const stepThreeInitialValues = {
    businessRegistrationCertificate: '',
    additionalCertifications: '',
    companyLogo: '',
    companyImagesVideos: '',
    awardsRecognition: '',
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
              businessRegistrationCertificate: {
                url: null,
                desc: null,
                name: null,
                type: null,
                id: null,
              },
              additionalCertifications: [
                {
                  url: null,
                  desc: null,
                  name: null,
                  type: null,
                  id: null,
                },
              ],
              companyLogo: {
                url: null,
                desc: null,
                name: null,
                type: null,
                id: null,
              },
              companyImagesVideos: [
                {
                  url: null,
                  desc: null,
                  name: null,
                  type: null,
                  id: null,
                },
              ],
              awardsRecognition: [
                {
                  url: null,
                  desc: null,
                  name: null,
                  type: null,
                  id: null,
                },
              ],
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
        // redirect to dashboard
        // window.location.href = '/app/dashboard'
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
    console.log('handleSkipStep');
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
        // redirect to dashboard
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
        Upload Business Documents
      </h4>
      <Formik
        initialValues={stepThreeInitialValues}
        validationSchema={stepThreeValidationSchema}
        enableReinitialize
        onSubmit={(values) => {
          handleSubmitStepThree(values);
        }}
      >
        {({ values, errors, touched, handleChange, handleSubmit }) => (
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
                multiple
                customLogoClass="bi-images"
              />

              {/* Additional Certifications (dropdown) + Upload - Not Required */}
              <>
                {/* select certificate type dropdown */}
                <Field
                  component={CustomDropdown}
                  label="Additional Certifications"
                  name="additionalCertifications"
                  placeHolder="Select Certification Type"
                  className="form-control"
                  type="string"
                  showLabel
                  showInputBelow
                  options={[]}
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

              <div className="mt-5 d-flex justify-content-between">
                <button
                  className="border-0 btn-light rounded-2 px-5 p-2 d-flex"
                  onClick={() => handleStepChange(currentStep - 1)}
                >
                  <img
                    src={BACK_ARROW_ICON?.src}
                    alt="Back"
                    className="me-2 h25px"
                  />
                  Back
                </button>

                {/* skip & next button */}
                <div className={`ms-3 d-flex gap-3 w-100`}>
                  {/* complete */}
                  <button
                    className="bg-dark flex-grow-1 p-2 rounded-2 text-white"
                    type="submit"
                    disabled={skipStep && stepWiseOnboardingLoading}
                  >
                    {!skipStep && stepWiseOnboardingLoading ? (
                      <ButtonSpinner />
                    ) : (
                      'Complete'
                    )}
                  </button>
                  {/* Skip & Complete Later */}
                  <button
                    className="border-0 btn-light rounded-2 p-2 flex-grow-1"
                    type="button"
                    onClick={handleSkipStep}
                    disabled={!skipStep && stepWiseOnboardingLoading}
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
        )}
      </Formik>
    </>
  );
};

export default StepThreeOnboarding;
