'use client';
// third party
import { useRef, useState } from 'react';
import { Field, FieldProps, Formik, getIn } from 'formik';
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
import styles from './StepThreeOnboarding.module.css';
// api

const StepThreeOnboarding: React.FC<StepOnboardingProps> = ({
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


  const normalizedAdditionalCertifications = (() => {
    if (Array.isArray(stepData?.additionalCertificates) && stepData.additionalCertificates.length) {
      return stepData.additionalCertificates.flatMap(
        (group: any) => group?.additionalCertifications || []
      );
    }

    if (Array.isArray(stepData?.additionalCertifications) && stepData.additionalCertifications.length) {
      return stepData.additionalCertifications;
    }

    if (stepData?.additionalCertifications) {
      return [stepData.additionalCertifications];
    }

    return [];
  })();

  // form values - step 3
  const stepThreeInitialValues = {
    businessRegistrationCertificate: stepData?.businessRegistrationCertificate || [],
    additionalCertifications: normalizedAdditionalCertifications,
    companyLogo: stepData?.companyLogo || null,
    companyImagesVideos: stepData?.companyImagesVideos || [],
    awardsRecognition: stepData?.awardsRecognition || [],
  };

  // handle submit step 3
  const handleSubmitStepThree = async (values: any) => {
    try {
      const { data } = await stepWiseOnboardingAction({
        variables: {
          input: {
            step: 'STEP_3',
            skipStep: false,
            step3Data: {
              businessRegistrationCertificate: values?.businessRegistrationCertificate,
              additionalCertifications: values?.additionalCertifications,
              companyLogo: values?.companyLogo,
              companyImagesVideos: values?.companyImagesVideos,
              awardsRecognition: values?.awardsRecognition,
            },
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
      <h4 className="fw-bold info-title">Upload Business Documents</h4>

      <Formik
        initialValues={stepThreeInitialValues}
        validationSchema={stepThreeValidationSchema}
        enableReinitialize
        onSubmit={(values) => {
          handleSubmitStepThree(values);
        }}
      >
        {({ handleSubmit }) => (
          <>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className={styles.sectionsCard}>
                  <Field
                    name="businessRegistrationCertificate"
                    component={DocumentUploadField}
                    title="Business Registration Certificate"
                    description="Upload a valid copy of your business registration certificate."
                 
                    multiple
                    maxFiles={3}
                    accept=".png,.jpg,.jpeg,.pdf"
                  />

                  <Field
                    name="additionalCertifications"
                    component={DocumentUploadField}
                    title="Additional Certifications"
                    description="Upload supporting certificates in PDF, JPG, or PNG format."
                    optional
                    multiple
                    maxFiles={3}
                    accept=".png,.jpg,.jpeg,.pdf"
                  />

                  <Field
                    name="companyLogo"
                    component={DocumentUploadField}
                    title="Company logo"
                    description="Add company logo to strengthen your profile (optional)"
                    optional
                  
                    multiple={false}
                    maxFiles={1}
                    accept=".png,.jpg,.jpeg"
                    tileCount={3}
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

                <div className="mt-5 d-flex flex-column flex-sm-row gap-3">
                  <div className="d-flex flex-column flex-sm-row gap-3 w-100">
                    <button
                      className="btn_light_blue flex-fill text-nowrap order-2 order-sm-1"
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
                      className="btn_dark_blue flex-fill text-nowrap order-1 order-sm-2"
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

interface DocumentUploadFieldExtras {
  title: string;
  description: string;
  optional?: boolean;
  helperText?: string;
  tileCount?: number;
  multiple?: boolean;
  maxFiles?: number;
  maxSizeMB?: number;
  accept?: string;
}

type DocumentUploadFieldProps = FieldProps<any> & DocumentUploadFieldExtras;

const DocumentUploadField: React.FC<DocumentUploadFieldProps> = ({
  field,
  form: { setFieldValue, touched, errors },
  title,
  description,
  optional = false,
  helperText,
  tileCount,
  multiple = true,
  maxFiles,
  maxSizeMB = 5,
  accept = '.png,.jpeg,.pdf',
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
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
        <p className={styles.sectionTitle}>
          {title}
          {optional && <span className={styles.optionalTag}>(optional)</span>}
        </p>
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
