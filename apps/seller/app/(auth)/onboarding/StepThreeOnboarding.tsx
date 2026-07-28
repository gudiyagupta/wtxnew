'use client';
// third party
import { useId, useRef, useState } from 'react';
import { Field, FieldArray, FieldProps, Formik, getIn } from 'formik';
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';
import { Storage } from 'aws-amplify';
import { FaFileAlt, FaVideo } from 'react-icons/fa';
import { FiUpload } from 'react-icons/fi';
// custom
import useOnboarding from './useOnboarding';
import stepThreeValidationSchema from 'apps/seller/validations/onboarding/stepThreeValidation';
import { StepOnboardingProps } from './interface';
import { ButtonSpinner } from 'apps/seller/components';
import FcmTokenComp from 'apps/seller/components/firebaseForeground/firebaseForeground';
import { CustomDropdown } from 'apps/seller/components/customFields/customComponents';
import { certificatesDropdown } from './constant';
import layoutStyles from './OnboardingLayout.module.css';
import styles from './StepThreeOnboarding.module.css';
// api

const StepThreeOnboarding: React.FC<StepOnboardingProps> = ({
  currentStep: _currentStep,
  handleStepChange: _handleStepChange,
  onStepComplete: _onStepComplete,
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


  const initialAdditionalCertificates = (() => {
    if (Array.isArray(stepData?.additionalCertificates) && stepData.additionalCertificates.length) {
      return stepData.additionalCertificates.map((group: any) => ({
        additionalCertificateName: group?.additionalCertificateName ?? '',
        additionalCertifications: group?.additionalCertifications ?? [],
      }));
    }

    if (Array.isArray(stepData?.additionalCertifications) && stepData.additionalCertifications.length) {
      const grouped: Record<string, any[]> = {};
      stepData.additionalCertifications.forEach((cert: any) => {
        const key = cert?.desc || 'Other';
        if (!grouped[key]) grouped[key] = [];
        grouped[key].push(cert);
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
    additionalCertificates: initialAdditionalCertificates,
    companyLogo: stepData?.companyLogo || null,
    companyImagesVideos: stepData?.companyImagesVideos || [],
    awardsRecognition: stepData?.awardsRecognition || [],
  };

  // handle submit step 3
  const handleSubmitStepThree = async (values: any) => {
    const flattenedAdditionalCertifications = Array.isArray(values?.additionalCertificates)
      ? values.additionalCertificates.flatMap((group: any) => {
          const files = Array.isArray(group?.additionalCertifications)
            ? group.additionalCertifications
            : group?.additionalCertifications
            ? [group.additionalCertifications]
            : [];
          return files.map((file: any) => {
            const descFromFile = file?.desc;
            const finalDesc =
              isFieldPathDesc(descFromFile) || !descFromFile
                ? group?.additionalCertificateName ?? ''
                : descFromFile;
            return { ...file, desc: finalDesc };
          });
        })
      : [];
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

      if (data?.stepWiseOnboarding?.success) {
        toast.success(data?.stepWiseOnboarding?.message);
        _onStepComplete(_currentStep);
        setFCMCalled(true);
        Cookies.set('onboardedStatus', data?.stepWiseOnboarding?.isCompleted);
        window.localStorage.setItem('onboardedStatus', data?.stepWiseOnboarding?.isCompleted);
        window.location.href = '/app/dashboard';
      } else {
        toast.error(data?.stepWiseOnboarding?.message);
      }
    } catch (err: any) {
      console.log(err);
      toast.error(err?.message);
    }
  };

  // function to handle skip (unchanged)
  const handleSkipStep = async () => {
    if (isStepCompleted) {
      window.location.href = '/app/dashboard';
      return;
    }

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

      if (data?.stepWiseOnboarding?.success) {
        toast.success(data?.stepWiseOnboarding?.message);
        setFCMCalled(true);
        Cookies.set('onboardedStatus', data?.stepWiseOnboarding?.isCompleted);
        window.localStorage.setItem('onboardedStatus', data?.stepWiseOnboarding?.isCompleted);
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
      <h4 className="fw-bold info-title " style={{marginBottom:"0px"}}>Upload Business Documents</h4>

      <Formik
        initialValues={stepThreeInitialValues}
        validationSchema={stepThreeValidationSchema}
        enableReinitialize
        onSubmit={(values) => {
          handleSubmitStepThree(values);
        }}
      >
        {({ handleSubmit, values, handleChange, setFieldValue }) => (
          <form onSubmit={handleSubmit} className={layoutStyles.form}>
            <div className={`modal-body ${layoutStyles.scrollArea}`}>
              <div className={styles.sectionsCard}>
                <Field
                  name="businessRegistrationCertificate"
                  component={DocumentUploadField}
                  title="Business Registration Certificate"
                  description="Upload a valid copy of your business registration certificate."
                  tooltipText="Upload your official business registration document. For international sellers, provide the equivalent certificate used in your country."
                  required
                  multiple
                  maxFiles={3}
                  accept=".png,.jpg,.jpeg,.pdf"
                />

                <div className={styles.sectionRow}>
                  <div className={styles.sectionHeader}>
                    <p className={styles.sectionTitle}>
                      Additional Certifications
                      <span className={styles.optionalTag}>(optional)</span>
                    </p>
                    <p className={styles.sectionDescription}>
                      Upload supporting certificates in PDF, JPG, or PNG format.
                    </p>
                  </div>
                  <div className={styles.sectionBody}>
                    <FieldArray name="additionalCertificates">
                      {({ push, remove }) => (
                        <div className="d-flex flex-column ">
                          {values?.additionalCertificates?.map(
                            (group: any, index: number) => {
                              const namePath = `additionalCertificates[${index}].additionalCertificateName`;
                              const filesPath = `additionalCertificates[${index}].additionalCertifications`;
                              return (
                                <div key={index} className={styles.certificateGroup}>
                                  {/* <p className={styles.inputLabel}>Certification type</p> */}
                                  <Field
                                    component={CustomDropdown}
                                    name={namePath}
                                    placeHolder="Select certification type"
                                    className="form-control"
                                    type="string"
                                    showLabel={false}
                                    showInputBelow
                                    options={certificatesDropdown}
                                    handleChange={(event: any) => {
                                      handleChange(event);
                                      const selectedName = event?.target?.value;
                                      const existingFiles = getIn(
                                        values,
                                        filesPath
                                      ) || [];
                                      if (
                                        Array.isArray(existingFiles) &&
                                        existingFiles.length
                                      ) {
                                        const updatedFiles = existingFiles.map(
                                          (file: any) => ({
                                            ...file,
                                            desc: selectedName,
                                          })
                                        );
                                        setFieldValue(filesPath, updatedFiles);
                                      }
                                    }}
                                    isRequired={false}
                                  />

                                  <Field
                                    name={filesPath}
                                    component={DocumentUploadField}
                                    multiple
                                    maxFiles={1}
                                    accept=".png,.jpg,.jpeg,.pdf"
                                    tileCount={1}
                                  />

                                  {index !== 0 && (
                                    <div className="d-flex justify-content-end">
                                      <button
                                        type="button"
                                        className={styles.removeGroup}
                                        onClick={() => remove(index)}
                                      >
                                        Remove
                                      </button>
                                    </div>
                                  )}
                                </div>
                              );
                            }
                          )}

                          <button
                            type="button"
                            className={styles.addLink}
                            onClick={() =>
                              push({
                                additionalCertificateName: '',
                                additionalCertifications: [],
                              })
                            }
                          >
                            + Add Another Certificate
                          </button>
                        </div>
                      )}
                    </FieldArray>
                  </div>
                </div>

                <Field
                  name="companyLogo"
                  component={DocumentUploadField}
                  title="Company logo"
                  description="Add company logo to strengthen your profile "
                  required
                  multiple={false}
                  maxFiles={1}
                  accept=".png,.jpg,.jpeg"
                  tileCount={1}
                />

                <Field
                  name="companyImagesVideos"
                  component={DocumentUploadField}
                  title="Company video"
                  description="Add company video to strengthen your profile (optional)"
                  optional
                  multiple
                  maxFiles={3}
                  accept=".png,.jpg,.jpeg,.mp4,.mov"
                />

                <Field
                  name="awardsRecognition"
                  component={DocumentUploadField}
                  title="Awards & Recognition"
                  description="Add awards or honors to strengthen your profile (optional)"
                  optional
                  multiple
                  maxFiles={3}
                  accept=".png,.jpg,.jpeg,.pdf"
                />
              </div>
            </div>

            <div className={`${layoutStyles.actions} d-flex flex-column flex-sm-row w-100`}>
              <button
                className={`${layoutStyles.actionButton} btn_light_blue text-nowrap order-2 order-sm-1`}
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
              <button
                className={`${layoutStyles.actionButton} btn_dark_blue text-nowrap order-1 order-sm-2`}
                type="submit"
                disabled={stepWiseOnboardingLoading}
              >
                {!skipStep && stepWiseOnboardingLoading ? (
                  <ButtonSpinner />
                ) : (
                  'Complete'
                )}
              </button>
            </div>
          </form>
        )}
      </Formik>
    </>
  );
};

export default StepThreeOnboarding;

interface DocumentUploadFieldExtras {
  title: string;
  description: string;
  required?: boolean;
  optional?: boolean;
  helperText?: string;
  tileCount?: number;
  multiple?: boolean;
  maxFiles?: number;
  maxSizeMB?: number;
  accept?: string;
  tooltipText?: string;
}

type DocumentUploadFieldProps = FieldProps<any> & DocumentUploadFieldExtras;

const DocumentUploadField: React.FC<DocumentUploadFieldProps> = ({
  field,
  form: { setFieldValue, touched, errors },
  title,
  description,
  required = false,
  optional = false,
  helperText,
  tooltipText,
  tileCount,
  multiple = true,
  maxFiles,
  maxSizeMB = 5,
  accept = '.png,.jpeg,.pdf',
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const tooltipId = useId();
  const value = field?.value;
  const filesArray = Array.isArray(value)
    ? value
    : value
    ? [value]
    : [];
  const limit = multiple ? maxFiles ?? Number.POSITIVE_INFINITY : 1;
  const canAddMore = filesArray.length < limit;
  const slots = tileCount ?? (multiple ? 3 : 1);
  const placeholders = Math.max(0, slots - 1 - filesArray.length);
  const touch = getIn(touched, field?.name);
  const error = getIn(errors, field?.name);

  const handleFileSelection = async (fileList: FileList | null) => {
    if (!fileList) return;
    const availableSlots = limit - filesArray.length;
    if (availableSlots <= 0) {
      toast.error('You have reached the maximum number of uploads.');
      return;
    }
    const selectedFiles = Array.from(fileList).slice(0, availableSlots);
    if (!selectedFiles.length) return;

    const hasEmpty = selectedFiles.some((file) => file.size === 0);
    if (hasEmpty) {
      toast.error('One or more files are empty (0 KB). Please upload valid files.');
      return;
    }

    const exceedsSize = selectedFiles.some(
      (file) => file.size > maxSizeMB * 1024 * 1024
    );
    if (exceedsSize) {
      toast.error(`Each file must be smaller than ${maxSizeMB}MB.`);
      return;
    }

    const toastId = toast.loading('Uploading...');
    try {
      const uploaded = await Promise.all(
        selectedFiles.map(async (file) => {
          const extension = file.name?.split('.')?.pop() || '';
          const key = `WTX-${Math.random().toString(36).substring(2, 15)}.${extension}`;
          const result = await Storage.put(key, file, { contentType: file.type });
          const url = await Storage.get(result?.key, { level: 'public' });
          return {
            id: result?.key,
            name: result?.key,
            type: file?.type,
            url: url?.split('?')[0],
            desc: field?.name,
          };
        })
      );

      if (multiple) {
        const updated = [...filesArray, ...uploaded].slice(0, limit);
        setFieldValue(field?.name, updated);
      } else {
        setFieldValue(field?.name, uploaded[0] || null);
      }
      toast.success('Uploaded');
    } catch (err) {
      toast.error('Failed to upload file. Try again!');
    } finally {
      toast.dismiss(toastId);
    }
  };

  const handleRemove = (index: number) => {
    if (multiple) {
      const updated = filesArray.filter((_, idx) => idx !== index);
      setFieldValue(field?.name, updated);
    } else {
      setFieldValue(field?.name, null);
    }
  };

  const renderPreview = (file: any) => {
    const fileType = file?.type || '';
    if (fileType.startsWith('image')) {
      return (
        <img
          src={file?.url}
          alt={file?.name || 'preview'}
          className={styles.filePreview}
        />
      );
    }

    if (fileType.startsWith('video')) {
      return <FaVideo className={styles.previewIcon} />;
    }

    return <FaFileAlt className={styles.previewIcon} />;
  };

  return (
    <div className={styles.sectionRow}>
      <div className={styles.sectionHeader}>
        <div className={styles.titleRow}>
          <p className={styles.sectionTitle}>
            {title}
            {required && <span className="form-label-required"> *</span>}
            {optional && <span className={styles.optionalTag}>(optional)</span>}
          </p>
          {tooltipText && (
            <div className={styles.tooltipWrapper}>
              <button
                type="button"
                aria-label={`More information on ${title}`}
                aria-describedby={tooltipId}
                className={styles.tooltipIcon}
              >
                ?
              </button>
              <div
                className={styles.tooltipTip}
                role="tooltip"
                id={tooltipId}
              >
                <p className="mb-0">{tooltipText}</p>
              </div>
            </div>
          )}
        </div>
        <p className={styles.sectionDescription}>{description}</p>
        {helperText && <p className={styles.helperText}>{helperText}</p>}
      </div>

      <div className={styles.sectionUploader}>
        <div className={styles.tileGrid}>
          <button
            type="button"
            className={`${styles.tileBase} ${styles.uploadTile}`}
            onClick={() => canAddMore && inputRef.current?.click()}
            disabled={!canAddMore}
          >
            <FiUpload size={20} />
          </button>

          {filesArray.map((file: any, index: number) => (
            <div key={file?.id || index} className={`${styles.tileBase} ${styles.fileTile}`}>
              {renderPreview(file)}
              <button
                type="button"
                className={styles.removeButton}
                onClick={() => handleRemove(index)}
                aria-label="Remove file"
              >
                ×
              </button>
            </div>
          ))}

          {Array.from({ length: placeholders }).map((_, index) => (
            <div
              key={`placeholder-${index}`}
              className={`${styles.tileBase} ${styles.emptyState}`}
              aria-hidden="true"
            />
          ))}
        </div>

        <input
          ref={inputRef}
          type="file"
          hidden
          accept={accept}
          multiple={multiple}
          onChange={(event) => {
            handleFileSelection(event?.target?.files);
            if (event?.target) {
              event.target.value = '';
            }
          }}
        />

        {touch && error && <p className={styles.errorText}>{error}</p>}
      </div>
    </div>
  );
};
