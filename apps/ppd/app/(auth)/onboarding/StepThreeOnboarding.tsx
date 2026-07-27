'use client';
// third party
import { useRef, useState } from 'react';
import { Field, FieldArray, FieldProps, Formik, getIn } from 'formik';
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';
import { Storage } from 'aws-amplify';
import { useMutation } from '@apollo/client';
import { FiUpload } from 'react-icons/fi';
import { FaFileAlt, FaTrashAlt, FaVideo } from 'react-icons/fa';
// custom
import useOnboarding from './useOnboarding';
import { StepOnboardingProps } from './interface';
import { certificatesDropdown } from './constant';
import FcmTokenComp from 'apps/ppd/components/firebaseForeground/firebaseForeground';
import stepThreeValidationSchema from 'apps/ppd/validations/onboarding/stepThreeValidation';
import {
  ButtonSpinner,
  CustomDropdown,
} from 'apps/ppd/components';
// api
import { REQUEST_KYC } from 'apps/ppd/graphql/mutation/shufti-pro';
import layoutStyles from './OnboardingLayout.module.css';
import styles from './StepThreeOnboarding.module.css';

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
        _onStepComplete(_currentStep);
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
      <h4 className="fw-bold info-title">Upload Business Documents</h4>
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
          setFieldValue,
          handleChange,
          handleSubmit,
        }) => (
          <form onSubmit={handleSubmit} className={layoutStyles.form}>
            <div className={`modal-body ${layoutStyles.scrollArea}`}>
              <div className={styles.sectionsCard}>
                <UploadSection
                  title="Business Registration Certificate"
                  description="Upload a valid copy of your business registration certificate."
                  required
                  // tooltipText="Upload your official business registration document. For international sellers, provide the equivalent certificate used in your country."
                >
                  <Field
                    name="businessRegistrationCertificate"
                    component={DocumentTileUploader}
                    multiple
                    maxFiles={3}
                    accept=".png,.jpg,.jpeg,.pdf"
                    tileCount={3}
                  />
                </UploadSection>

                <UploadSection
                  title="Additional Certifications"
                  description="Upload supporting certificates in PDF, JPG, or PNG format."
                  optional
                >
                  <FieldArray name="additionalCertificates">
                    {({ push, remove }) => (
                      <div className="d-flex flex-column gap-3">
                        {values?.additionalCertificates?.map(
                          (group: any, index: number) => {
                            const namePath = `additionalCertificates[${index}].additionalCertificateName`;
                            const filesPath = `additionalCertificates[${index}].additionalCertifications`;

                            return (
                              <div key={index} className={styles.certificateGroup}>
                                <p className={styles.inputLabel}>Certification type</p>
                                <Field
                                  component={CustomDropdown}
                                  name={namePath}
                                  placeHolder="Select certification type"
                                  className="form-control"
                                  type="string"
                                  showLabel={false}
                                  showInputBelow
                                  options={certificatesDropdown}
                                  handleChange={(e: any) => {
                                    handleChange(e);
                                    const selectedName = e?.target?.value;
                                    const existingFiles =
                                      getIn(values, filesPath) || [];
                                    if (
                                      Array.isArray(existingFiles) &&
                                      existingFiles.length
                                    ) {
                                      const updatedFiles = existingFiles.map(
                                        (f: any) => ({
                                          ...f,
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
                                  component={DocumentTileUploader}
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
                                      <FaTrashAlt size={14} />
                                      <span className="ms-1">Remove</span>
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
                </UploadSection>

                <UploadSection
                  title="Company logo"
                  description="Add company logo to strengthen your profile"
                  required
                >
                  <Field
                    name="companyLogo"
                    component={DocumentTileUploader}
                    multiple={false}
                    maxFiles={1}
                    accept=".png,.jpg,.jpeg"
                    tileCount={1}
                  />
                </UploadSection>

                <UploadSection
                  title="Company video"
                  description="Add company video to strengthen your profile (optional)"
                  optional
                >
                  <Field
                    name="companyImagesVideos"
                    component={DocumentTileUploader}
                    multiple
                    maxFiles={3}
                    accept=".png,.jpg,.jpeg,.mp4,.mov"
                    tileCount={3}
                  />
                </UploadSection>

                <UploadSection
                  title="Awards & Recognition"
                  description="Add awards or honors to strengthen your profile (optional)"
                  optional
                >
                  <Field
                    name="awardsRecognition"
                    component={DocumentTileUploader}
                    multiple
                    maxFiles={3}
                    accept=".png,.jpg,.jpeg,.pdf"
                    tileCount={3}
                  />
                </UploadSection>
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

interface UploadSectionProps {
  title: string;
  description: string;
  required?: boolean;
  optional?: boolean;
  helperText?: string;
  tooltipText?: string;
  children: React.ReactNode;
}

const UploadSection: React.FC<UploadSectionProps> = ({
  title,
  description,
  required = false,
  optional = false,
  helperText,
  tooltipText,
  children,
}) => (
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
            <button type="button" className={styles.tooltipIcon} aria-label={`${title} info`}>
              ?
            </button>
            <div className={styles.tooltipTip} role="tooltip">
              <p className="mb-0">{tooltipText}</p>
            </div>
          </div>
        )}
      </div>
      <p className={styles.sectionDescription}>{description}</p>
      {helperText && <p className={styles.helperText}>{helperText}</p>}
    </div>
    <div className={styles.sectionBody}>{children}</div>
  </div>
);

interface DocumentTileUploaderExtras {
  multiple?: boolean;
  maxFiles?: number;
  maxSizeMB?: number;
  accept?: string;
  tileCount?: number;
}

type DocumentTileUploaderProps = FieldProps & DocumentTileUploaderExtras;

const DocumentTileUploader: React.FC<DocumentTileUploaderProps> = ({
  field,
  form: { setFieldValue, touched, errors },
  multiple = true,
  maxFiles,
  maxSizeMB = 5,
  accept = '.png,.jpeg,.pdf',
  tileCount = 4,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const { name, value } = field;
  const filesArray = Array.isArray(value) ? value : value ? [value] : [];
  const limit = multiple ? maxFiles ?? Number.POSITIVE_INFINITY : 1;
  const canAddMore = filesArray.length < limit;
  const placeholders = Math.max(0, tileCount - 1 - filesArray.length);
  const touch = getIn(touched, name);
  const error = getIn(errors, name);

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
          const result = await Storage.put(key, file, {
            contentType: file?.type,
          });
          const url = await Storage.get(result?.key, { level: 'public' });
          return {
            id: result?.key,
            name: result?.key,
            type: file?.type?.split('/')?.[0] || '',
            url: url?.split('?')[0],
            desc: name,
          };
        })
      );

      if (multiple) {
        setFieldValue(name, [...filesArray, ...uploaded].slice(0, limit));
      } else {
        setFieldValue(name, uploaded[0] || null);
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
      setFieldValue(name, updated);
    } else {
      setFieldValue(name, null);
    }
  };

  const renderPreview = (file: any) => {
    const fileType = file?.type || '';
    if ((fileType as string)?.startsWith('image')) {
      return (
        <img
          src={file?.url}
          alt={file?.name || 'preview'}
          className={styles.filePreview}
        />
      );
    }

    if ((fileType as string)?.startsWith('video')) {
      return <FaVideo className={styles.previewIcon} />;
    }

    return <FaFileAlt className={styles.previewIcon} />;
  };

  return (
    <div className={styles.sectionUploader}>
      <div className={styles.tileGrid}>
        <button
          type="button"
          className={`${styles.tileBase} ${styles.uploadTile}`}
          onClick={() => canAddMore && inputRef.current?.click()}
          disabled={!canAddMore}
        >
          <FiUpload size={18} />
        </button>

        {filesArray.map((file: any, index: number) => (
          <div
            key={file?.id || index}
            className={`${styles.tileBase} ${styles.fileTile}`}
          >
            {renderPreview(file)}
            <button
              type="button"
              className={styles.removeButton}
              onClick={() => handleRemove(index)}
              aria-label="Remove file"
            >
              x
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
  );
};
