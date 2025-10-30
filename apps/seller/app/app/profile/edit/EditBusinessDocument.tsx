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
import stepThreeValidationSchema from 'apps/seller/validations/onboarding/stepThreeValidation';
import CustomFileUploader, {
  CustomDropdown,
} from 'apps/seller/components/customFields/customComponents';
import { certificatesDropdown } from 'apps/seller/app/(auth)/onboarding/constant';
import { ButtonSpinner } from 'apps/seller/components';
import Tooltip from 'apps/seller/components/tooltip/DynamicTooltip';

const EditBusinessDocument: React.FC<EditProfileProps> = ({ details }) => {
  const { stepWiseOnboardingAction, stepWiseOnboardingLoading } = useProfile();

  // normalize incoming data into grouped structure
  const normalizeCertificates = (details: any) => {
    if (Array.isArray(details?.additionalCertificates)) {
      // already in grouped format; ensure at least one empty group
      return details.additionalCertificates.length > 0
        ? details.additionalCertificates
        : [{ additionalCertificateName: '', additionalCertifications: [] }];
    }

    if (Array.isArray(details?.additionalCertifications)) {
      // flat format: group by desc
      const map = new Map();
      details.additionalCertifications.forEach((cert: any) => {
        const desc = cert?.desc || "Other";
        if (!map.has(desc)) map.set(desc, []);
        map.get(desc).push(cert);
      });
      const grouped = Array.from(map.entries()).map(([desc, files]) => ({
        additionalCertificateName: desc,
        additionalCertifications: files,
      }));
      return grouped.length > 0
        ? grouped
        : [{ additionalCertificateName: '', additionalCertifications: [] }];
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

  // initial values (supports multiple groups now)
  const stepThreeInitialValues = {
    businessRegistrationCertificate: details?.businessRegistrationCertificate || [],
    additionalCertificates: normalizeCertificates(details),
    companyLogo: details?.companyLogo || null,
    companyImagesVideos: details?.companyImagesVideos || [],
    awardsRecognition: details?.awardsRecognition || [],
  };

  const redirectToProfile = () => {
    window.location.href = '/app/profile';
  };

  const handleSubmitStepThree = async (values: any) => {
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

      if (data?.stepWiseOnboarding?.success) {
        toast.success(data?.stepWiseOnboarding?.message);
        setTimeout(() => {
          redirectToProfile();
        }, 2000);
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
        onSubmit={(values) => handleSubmitStepThree(values)}
      >
        {({ values, setFieldValue, handleChange, handleSubmit }) => (
          <form onSubmit={handleSubmit}>
            <div className="modal-body">

              {/* Business Registration Certificate */}
              <Field
                label={
                  <span className="d-flex align-items-center gap-1">
                    <FaFileAlt size={16} />
                    Business Registration Certificate
                    <span className="text-danger">*</span>
                    <Tooltip>Upload your official business registration document. For international logistics provider, provide the equivalent certificate used in your country.</Tooltip>
                  </span>
                }
                name="businessRegistrationCertificate"
                component={CustomFileUploader}
                text="Please upload up to three scanned documents or high resolution as .png, .jpeg or .pdf smaller than 5MB"
                placeholder="Drop your files here or click to browse"
                btnName="Upload File"
                maxFiles="3"
                multiple
                isRequired={false}
                customLogoClass="bi-images"
              />

              {/* Additional Certifications (multiple groups) */}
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
                        className="btn btn-dark btn-sm px-2 py-1 text-decoration-none"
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

              {/* Company Logo */}
              <Field
                label="Company Logo"
                name="companyLogo"
                component={CustomFileUploader}
                icon={<GrGallery size={16} />}
                placeholder="Upload your company logo"
                btnName="Choose Logo"
                customLogoClass="bi-image"
              />

              {/* Company Images/Videos */}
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

              {/* Awards & Recognition */}
              <Field
                label="Awards & Recognition"
                name="awardsRecognition"
                component={CustomFileUploader}
                icon={<BiAward size={16} />}
                placeholder="Upload certificates of awards & recognition"
                btnName="Upload Awards"
                multiple
                isRequired={false}
                customLogoClass="bi-award"
              />

              {/* Buttons */}
              <div className="mt-5 d-flex gap-3 w-100">
                <button
                  className="btn_dark_blue flex-grow-1"
                  type="submit"
                  disabled={stepWiseOnboardingLoading}
                >
                  {stepWiseOnboardingLoading ? <ButtonSpinner /> : 'Submit'}
                </button>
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
        )}
      </Formik>
    </div>
  );
};

export default EditBusinessDocument;

