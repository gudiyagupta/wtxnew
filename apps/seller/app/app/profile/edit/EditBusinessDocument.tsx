'use client';
// third party
import toast from 'react-hot-toast';
import { Field, Formik } from 'formik';
// custom
import { EditProfileProps } from '../interface';
import useProfile from '../useProfile';
import stepThreeValidationSchema from 'apps/seller/validations/onboarding/stepThreeValidation';
import CustomFileUploader, {
  CustomDropdown,
} from 'apps/seller/components/customFields/customComponents';
import { certificatesDropdown } from 'apps/seller/app/(auth)/onboarding/constant';
import { ButtonSpinner } from 'apps/seller/components';

const EditBusinessDocument: React.FC<EditProfileProps> = ({ details }) => {
  const { stepWiseOnboardingAction, stepWiseOnboardingLoading } = useProfile();

  // form values - step 3
  const stepThreeInitialValues = {
    businessRegistrationCertificate:
      details?.businessRegistrationCertificate || [],
    additionalCertificateName: details?.additionalCertificateName || '',
    additionalCertifications: details?.additionalCertifications || null,
    companyLogo: details?.companyLogo || null,
    companyImagesVideos: details?.companyImagesVideos || [],
    awardsRecognition: details?.awardsRecognition || [],
  };

  // handle redirection
  const redirectToProfile = () => {
    window.location.href = '/app/profile';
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
        // redirect to profile
        setTimeout(() => {
          redirectToProfile();
        }, 2000); // 2s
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
              </div>
            </form>
          </>
        )}
      </Formik>
    </div>
  );
};

export default EditBusinessDocument;
