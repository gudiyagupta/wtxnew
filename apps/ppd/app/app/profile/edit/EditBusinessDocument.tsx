'use client';
// third party
import toast from 'react-hot-toast';
import { Field, Formik, FieldArray } from 'formik';
import { GrGallery } from "react-icons/gr";
import { FaFileAlt } from "react-icons/fa";
import { BiAward } from "react-icons/bi";
import { FaTrashAlt } from 'react-icons/fa';
// custom
import { EditProfileProps } from '../interface';
import useProfile from '../useProfile';
import stepThreeValidationSchema from 'apps/ppd/validations/onboarding/stepThreeValidation';
import {
  ButtonSpinner,
  CustomDropdown,
  CustomFileUploader,
} from 'apps/ppd/components';
import { certificatesDropdown } from '../../../(auth)/onboarding/constant';


const EditBusinessDocument: React.FC<EditProfileProps> = ({ details }) => {
  const { stepWiseOnboardingAction, stepWiseOnboardingLoading } = useProfile();

  // normalize incoming data into grouped structure
  const normalizeCertificates = (details: any) => {
    if (Array.isArray(details?.additionalCertificates)) {
      // already in grouped format
      return details.additionalCertificates;
    }

    if (Array.isArray(details?.additionalCertifications)) {
      // flat format: group by desc
      const map = new Map();
      details.additionalCertifications.forEach((cert: any) => {
        const desc = cert?.desc || "Other";
        if (!map.has(desc)) map.set(desc, []);
        map.get(desc).push(cert);
      });
      return Array.from(map.entries()).map(([desc, files]) => ({
        additionalCertificateName: desc,
        additionalCertifications: files,
      }));
    }

    if (details?.additionalCertificateName) {
      // legacy single field
      return [
        {
          additionalCertificateName: details.additionalCertificateName,
          additionalCertifications: details.additionalCertifications || [],
        },
      ];
    }

    // default empty one
    return [{ additionalCertificateName: '', additionalCertifications: [] }];
  };

  // form values - step 3
  const stepThreeInitialValues = {
    businessRegistrationCertificate: details?.businessRegistrationCertificate || [],
    additionalCertificates: normalizeCertificates(details),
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
    // call onboarding api to submit step 3
    try {
      const flattenedAdditionalCertifications = values.additionalCertificates.flatMap(
        (group: any) => {
          const certName = group.additionalCertificateName;
          const certs = Array.isArray(group.additionalCertifications)
            ? group.additionalCertifications
            : (group.additionalCertifications ? [group.additionalCertifications] : []);
          return certs.map((file: any) => ({
            ...file,
            desc: certName || file?.desc || null,
          }));
        }
      );
      const { data } = await stepWiseOnboardingAction({
        variables: {
          input: {
            step: 'STEP_3',
            skipStep: false,
            step3Data: {
              businessRegistrationCertificate: values?.businessRegistrationCertificate,
              additionalCertifications: flattenedAdditionalCertifications,
              companyLogo: values?.companyLogo,
              companyImagesVideos: values?.companyImagesVideos,
              awardsRecognition: values?.awardsRecognition,
            },
          },
        },
      });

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
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {/* Business Registration Certificate (Upload) - Required */}
                <Field
                  label="Business Registration Certificate"
                  name="businessRegistrationCertificate"
                  component={CustomFileUploader}
                  icon={<FaFileAlt size={16} />}
                  text="Please upload up to three scanned documents or high resolution as .png, .jpeg or .pdf smaller than 5MB"
                  placeholder="Drop your files here or click to browse"
                  btnName="Upload File"
                  maxFiles="3"
                  multiple
                  customLogoClass="bi-images"
                />

                {/* Additional Certifications (dropdown) + Upload - Not Required */}
                <FieldArray name="additionalCertificates">
                  {({ push, remove }) => (
                    <>
                      {values?.additionalCertificates?.map((cert: any, index: number) => (
                        <div key={index} className="mb-3 p-3 position-relative">
                          {/* Dropdown */}
                          <Field
                            component={CustomDropdown}
                            label="Additional Certifications"
                            name={`additionalCertificates[${index}].additionalCertificateName`}
                            placeHolder="Select Certification Type"
                            className="form-control"
                            type="string"
                            showLabel
                            showInputBelow
                            options={certificatesDropdown}
                            handleChange={handleChange}
                            isRequired={false}
                          />

                          {/* File Upload - enable multiple files per group */}
                          <Field
                            name={`additionalCertificates[${index}].additionalCertifications`}
                            component={CustomFileUploader}
                            btnName="Upload Certificate"
                            placeholder="Upload your certificate"
                            isRequired={false}
                            customLogoClass="bi-image"
                            multiple
                          />

                          {/* Remove button (not for first group) */}
                          {index !== 0 && (
                            <div className="mt-2">
                              <button
                                type="button"
                                className="btn btn-sm"
                                onClick={() => remove(index)}
                                aria-label={`Remove certificate group ${index + 1}`}
                              >
                                <FaTrashAlt size={16} />
                              </button>
                            </div>
                          )}
                        </div>
                      ))}

                      {/* Add another group (link-like) */}
                      <div className="mb-3">
                        <button
                          type="button"
                          className="btn btn-dark btn-sm px-2 py-1  text-decoration-none"
                          onClick={() =>
                            push({ additionalCertificateName: '', additionalCertifications: [] })
                          }
                        >
                          + Add another certificate
                        </button>
                      </div>
                    </>
                  )}
                </FieldArray>

                {/* Company Logo Upload - Required */}
                <Field
                  label="Company Logo"
                  name="companyLogo"
                  component={CustomFileUploader}
                  icon={<GrGallery size={16} />}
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
                  icon={<BiAward size={16} />}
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
