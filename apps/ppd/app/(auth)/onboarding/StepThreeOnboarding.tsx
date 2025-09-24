'use client';
// third party
import { useState } from 'react';
import { Field, FieldArray, Formik, getIn } from 'formik';
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';
import { useMutation } from '@apollo/client';
import { GrGallery } from "react-icons/gr";
import { FaFileAlt } from "react-icons/fa";
import { BiAward } from "react-icons/bi";
import { FaTrashAlt } from 'react-icons/fa';
// custom
import useOnboarding from './useOnboarding';
import { StepOnboardingProps } from './interface';
import { certificatesDropdown } from './constant';
import FcmTokenComp from 'apps/ppd/components/firebaseForeground/firebaseForeground';
import stepThreeValidationSchema from 'apps/ppd/validations/onboarding/stepThreeValidation';
import {
  ButtonSpinner,
  CustomDropdown,
  CustomFileUploader,
} from 'apps/ppd/components';
import { BACK_ARROW_ICON } from 'apps/ppd/assets';
import { handleRequestKyc } from 'apps/ppd/utils';
// api
import { REQUEST_KYC } from 'apps/ppd/graphql/mutation/shufti-pro';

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

  const initialAdditionalCertificates = (() => {
    if (Array.isArray(stepData?.additionalCertificates) && stepData.additionalCertificates.length) {
      return stepData.additionalCertificates.map((g: any) => ({
        additionalCertificateName: g?.additionalCertificateName ?? '',
        additionalCertifications: g?.additionalCertifications ?? [],
      }));
    }

    if (Array.isArray(stepData?.additionalCertifications) && stepData.additionalCertifications.length) {
      const grouped: Record<string, any[]> = {};
      stepData.additionalCertifications.forEach((file: any) => {
        const key = file?.desc || 'Other';
        if (!grouped[key]) grouped[key] = [];
        grouped[key].push(file);
      });
      return Object.entries(grouped).map(([desc, files]) => ({
        additionalCertificateName: desc,
        additionalCertifications: files,
      }));
    }

    if (stepData?.additionalCertificateName || stepData?.additionalCertifications) {
      return [
        {
          additionalCertificateName: stepData?.additionalCertificateName || '',
          additionalCertifications: stepData?.additionalCertifications || [],
        },
      ];
    }

    // default: one empty group
    return [
      {
        additionalCertificateName: '',
        additionalCertifications: [],
      },
    ];
  })();


  const isFieldPathDesc = (desc: any) => {
    if (!desc || typeof desc !== 'string') return false;
    return /^additionalCertificates\[\d+\]\./.test(desc);
  };

  // form values - step 3
  const stepThreeInitialValues = {
    businessRegistrationCertificate: stepData?.businessRegistrationCertificate || [],
    additionalCertificateName: stepData?.additionalCertificateName || '',
    additionalCertifications: stepData?.additionalCertifications || null,
    additionalCertificates: initialAdditionalCertificates,
    companyLogo: stepData?.companyLogo || null,
    companyImagesVideos: stepData?.companyImagesVideos || [],
    awardsRecognition: stepData?.awardsRecognition || [],
  };

  // handle submit step 3
  const handleSubmitStepThree = async (values: any) => {
    const grouped = values?.additionalCertificates;
    const flattenedAdditionalCertifications = Array.isArray(grouped)
      ? grouped.flatMap((g: any) => {
        const arr = g?.additionalCertifications || [];
        return arr.map((f: any) => {
          const descFromFile = f?.desc;
          const finalDesc =
            isFieldPathDesc(descFromFile) || !descFromFile
              ? (g?.additionalCertificateName ?? '')
              : descFromFile;
          return { ...f, desc: finalDesc };
        });
      })
      : values?.additionalCertifications || [];
    // call onboarding api to submit step 3
    try {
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
        setFCMCalled(true);
        Cookies.set('onboardedStatus', data?.stepWiseOnboarding?.isCompleted);
        window.localStorage.setItem(
          'onboardedStatus',
          data?.stepWiseOnboarding?.isCompleted
        );
        // toast.success(data?.sellerOnboarding?.message);
        // handleRequestKyc(RequestKYC);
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
    }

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

      // handle response
      if (data?.stepWiseOnboarding?.success) {
        // toast.success(data?.stepWiseOnboarding?.message);
        setFCMCalled(true);
        Cookies.set('onboardedStatus', data?.stepWiseOnboarding?.isCompleted);
        window.localStorage.setItem(
          'onboardedStatus',
          data?.stepWiseOnboarding?.isCompleted
        );
        // handleRequestKyc(RequestKYC);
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

                <div className="mt-3">
                  <FieldArray name="additionalCertificates">
                    {({ push, remove }) => (
                      <>
                        {values?.additionalCertificates?.map((group: any, index: number) => {
                          const namePath = `additionalCertificates[${index}].additionalCertificateName`;
                          const filesPath = `additionalCertificates[${index}].additionalCertifications`;
                          const filesForGroup = getIn(values, filesPath) || [];

                          return (
                            <div key={index} className="mb-3">
                              {/* Use your CustomDropdown (no changes) */}
                              <Field
                                component={CustomDropdown}
                                label="Additional Certifications"
                                name={namePath}
                                placeHolder="Select Certification Type"
                                className="form-control"
                                type="string"
                                showLabel
                                showInputBelow
                                options={certificatesDropdown}
                                handleChange={(e: any) => {
                                  // first let Formik update the dropdown value
                                  handleChange(e);
                                  // then sync desc for already-uploaded files in this group
                                  const selectedName = e?.target?.value;
                                  const existingFiles = getIn(values, filesPath) || [];
                                  if (Array.isArray(existingFiles) && existingFiles.length) {
                                    const updatedFiles = existingFiles.map((f: any) => ({
                                      ...f,
                                      desc: selectedName,
                                    }));
                                    setFieldValue(filesPath, updatedFiles);
                                  }
                                }}
                                isRequired={false}
                              />

                              {/* Use your CustomFileUploader (no changes) - will render same UI */}
                              <Field
                                name={filesPath}
                                component={CustomFileUploader}
                                btnName="Upload Certificate"
                                placeholder="Upload your certificate"
                                isRequired={false}
                                customLogoClass="bi-image"
                                multiple
                              />

                              {/* small remove group button */}
                              {index !== 0 && (
                                <div className="mt-2">
                                  <button
                                    type="button"
                                    className="btn btn-sm"
                                    onClick={() => remove(index)}
                                  >
                                    <FaTrashAlt size={16} />
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })}

                        <div className="mb-3">
                          <button
                            type="button"
                            className="btn btn-dark btn-sm px-2 py-1 text-decoration-none"
                            onClick={() => push({ additionalCertificateName: '', additionalCertifications: [] })}
                          >
                            + Add another certificate
                          </button>
                        </div>
                      </>
                    )}
                  </FieldArray>
                </div>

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
                  icon={<BiAward size={16} />}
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
                  <div className="d-flex flex-column flex-sm-row gap-3 w-100">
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
