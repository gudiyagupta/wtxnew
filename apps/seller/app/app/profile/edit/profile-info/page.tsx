'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Formik } from 'formik';
import { useMutation, useQuery } from '@apollo/client';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  FileText,
  Image as ImageIcon,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import PhoneInput from 'react-phone-number-input';
import clsx from 'clsx';
import Cookies from 'js-cookie';
import { Spinner } from '@wtx/shared/ui';
import { Toaster, toast } from 'react-hot-toast';
import * as yup from 'yup';
import { Storage } from 'aws-amplify';

import styles from './page.module.css';
import { SellerProfileEditSkeleton } from './SellerProfileEditSkeleton';
import { NO_IMAGE_AVAILABLE_ICON } from 'apps/seller/assets';
import { GET_USER_DETAILS } from 'apps/seller/graphql/queries/profile';
import { STEP_WISE_ONBOARDING_ACTION } from 'apps/seller/graphql/mutation/auth';
import { UPDATE_SELLER_PROFILE } from 'apps/seller/graphql/queries/profile';
import stepOneValidationSchema from 'apps/seller/validations/onboarding/stepOneValidation';
import stepTwoValidationSchema from 'apps/seller/validations/onboarding/stepTwoValidation';
import {
  businessTypeDropdown,
  industryTypeDropdown,
} from 'apps/seller/app/(auth)/onboarding/constant';

interface FormValues {
  fullName: string;
  email: string;
  registeredBusinessName: string;
  usdaNumber: string;
  businessRegistrationNumber: string;
  typeOfBusiness: string;
  typeOfIndustry: string;
  businessEmailId: string;
  businessPhoneNumber: string;
  companyWebsite: string;
  aboutCompany: string;
  addressLine: string;
  country: string;
  provinceState: string;
  city: string;
  zipPostalCode: string;
}

type DocumentType = 'businessRegistrationCertificate' | 'companyLogo';

type DocumentState = Record<DocumentType, any[]>;

declare const google: any;

const validationSchema = stepOneValidationSchema
  .concat(stepTwoValidationSchema)
  .shape({
    fullName: yup.string().trim().required('Full name is required'),
  });

const defaultValues: FormValues = {
  fullName: '',
  email: '',
  registeredBusinessName: '',
  usdaNumber: '',
  businessRegistrationNumber: '',
  typeOfBusiness: '',
  typeOfIndustry: '',
  businessEmailId: '',
  businessPhoneNumber: '',
  companyWebsite: '',
  aboutCompany: '',
  addressLine: '',
  country: '',
  provinceState: '',
  city: '',
  zipPostalCode: '',
};

const SellerProfileEditPage = () => {
  const router = useRouter();
  const aboutCompanyLimit = 800;
  const [sellerId, setSellerId] = useState('');
  const [initialValues, setInitialValues] = useState<FormValues>(defaultValues);
  const [countriesAndStates, setCountriesAndStates] = useState<any[]>([]);
  const [states, setStates] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [documentState, setDocumentState] = useState<DocumentState>({
    businessRegistrationCertificate: [],
    companyLogo: [],
  });
  const [documentLoading, setDocumentLoading] = useState(false);
  const formikRef = useRef<any>(null);
  const fileInputRefs = useRef<Record<DocumentType, HTMLInputElement | null>>({
    businessRegistrationCertificate: null,
    companyLogo: null,
  });
  const otherDocumentsRef = useRef<{
    additionalCertifications: any[];
    companyImagesVideos: any[];
    awardsRecognition: any[];
  }>({
    additionalCertifications: [],
    companyImagesVideos: [],
    awardsRecognition: [],
  });

  const [stepWiseOnboardingAction] = useMutation(STEP_WISE_ONBOARDING_ACTION);
  const [updateSellerDetails] = useMutation(UPDATE_SELLER_PROFILE);

  useEffect(() => {
    const id = Cookies.get('userId') || '';
    setSellerId(id);
  }, []);

  const {
    data,
    loading: profileLoading,
    refetch: refetchSellerDetails,
  } = useQuery(GET_USER_DETAILS, {
    variables: {
      sellerId,
    },
    skip: !sellerId,
    fetchPolicy: 'network-only',
  });

  const sellerData = data?.getSellerDetailsById?.data;
  const primaryAddress = sellerData?.step1Data?.addresses?.[0];
  const resolvedAddressLine =
    primaryAddress?.addressLine1 ||
    primaryAddress?.addressLine ||
    sellerData?.step1Data?.addressLine;
  const resolvedCountry =
    primaryAddress?.country || sellerData?.step1Data?.country;
  const resolvedProvinceState =
    primaryAddress?.provinceState || sellerData?.step1Data?.provinceState;
  const resolvedCity =
    primaryAddress?.city || sellerData?.step1Data?.city;
  const resolvedZipPostalCode =
    primaryAddress?.zipPostalCode || sellerData?.step1Data?.zipPostalCode;

  useEffect(() => {
    if (!sellerData) return;
    const step3Docs = sellerData?.step3Data || {};
    setDocumentState({
      businessRegistrationCertificate:
        step3Docs?.businessRegistrationCertificate || [],
      companyLogo: Array.isArray(step3Docs?.companyLogo)
        ? step3Docs?.companyLogo
        : step3Docs?.companyLogo
        ? [step3Docs?.companyLogo]
        : [],
    });
    otherDocumentsRef.current = {
      additionalCertifications: step3Docs?.additionalCertifications || [],
      companyImagesVideos: step3Docs?.companyImagesVideos || [],
      awardsRecognition: step3Docs?.awardsRecognition || [],
    };
    setInitialValues({
      fullName: sellerData?.fullName || '',
      email: sellerData?.email || '',
      registeredBusinessName:
        sellerData?.step1Data?.registeredBusinessName || '',
      usdaNumber: sellerData?.step1Data?.usdaNumber || '',
      businessRegistrationNumber:
        sellerData?.step2Data?.businessRegistrationNumber || '',
      typeOfBusiness: sellerData?.step2Data?.typeOfBusiness || '',
      typeOfIndustry: sellerData?.step2Data?.typeOfIndustry || '',
      businessEmailId: sellerData?.step2Data?.businessEmailId || '',
      businessPhoneNumber: sellerData?.step2Data?.businessPhoneNumber || '',
      companyWebsite: sellerData?.step2Data?.companyWebsite || '',
      aboutCompany: sellerData?.step2Data?.aboutCompany || '',
      addressLine: resolvedAddressLine || '',
      country: resolvedCountry || '',
      provinceState: resolvedProvinceState || '',
      city: resolvedCity || '',
      zipPostalCode: resolvedZipPostalCode || '',
    });
  }, [sellerData]);

  useEffect(() => {
    const requestOptions: RequestInit = {
      method: 'GET',
      redirect: 'follow',
    };

    fetch('https://countriesnow.space/api/v0.1/countries/states', requestOptions)
      .then((response) => response.json())
      .then((result) => {
        setCountriesAndStates(result?.data || []);
      })
      .catch((error) => console.log('error', error));
  }, []);

  useEffect(() => {
    if (!countriesAndStates?.length || !resolvedCountry) return;
    const selectedCountryData = countriesAndStates.find(
      (item: any) => item?.name === resolvedCountry
    );
    setStates(selectedCountryData?.states || []);
  }, [countriesAndStates, resolvedCountry]);

  const getCities = async (state: string, country: string) => {
    if (!state || !country) return;
    const raw = {
      country,
      state,
    };

    const requestOptions: RequestInit = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(raw),
    };

    try {
      const response = await fetch(
        'https://countriesnow.space/api/v0.1/countries/state/cities',
        requestOptions
      );
      const result = await response.json();
      setCities(result?.data || []);
    } catch (error) {
      console.log('error', error);
    }
  };

  useEffect(() => {
    if (resolvedCountry && resolvedProvinceState) {
      getCities(resolvedProvinceState, resolvedCountry);
    }
  }, [resolvedCountry, resolvedProvinceState]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const googleInstance = typeof window !== 'undefined' ? (window as any).google : null;
      if (!googleInstance?.maps?.places) return;
      const input = document.getElementById('addressLine') as HTMLInputElement | null;
      if (!input) return;
      const autocomplete = new googleInstance.maps.places.Autocomplete(input);
      googleInstance.maps.event.addListener(
        autocomplete,
        'place_changed',
        async () => {
          const place = autocomplete.getPlace();
          if (!place?.address_components) return;
          const line1Parts: string[] = [];
          let detectedCountry = '';
          let detectedState = '';
          let detectedCity = '';
          let postalCode = '';

          place.address_components.forEach((component: any) => {
            const type = component.types?.[0];
            if (
              [
                'floor',
                'neighborhood',
                'premise',
                'room',
                'route',
                'street_number',
                'subpremise',
              ].includes(type)
            ) {
              line1Parts.push(component.long_name);
            }
            if (type === 'country') {
              detectedCountry = component.long_name;
            }
            if (type === 'administrative_area_level_1') {
              detectedState = component.long_name;
            }
            if (type === 'locality') {
              detectedCity = component.long_name;
            }
            if (type === 'postal_code') {
              postalCode = component.long_name;
            }
          });

          if (detectedCountry) {
            formikRef.current?.setFieldValue('country', detectedCountry);
            const selectedCountryData = countriesAndStates.find(
              (item: any) => item?.name === detectedCountry
            );
            setStates(selectedCountryData?.states || []);
          }

          if (detectedState) {
            formikRef.current?.setFieldValue('provinceState', detectedState);
            getCities(detectedState, detectedCountry);
          }

          if (detectedCity) {
            formikRef.current?.setFieldValue('city', detectedCity);
          }

          if (postalCode) {
            formikRef.current?.setFieldValue('zipPostalCode', postalCode);
          }

          formikRef.current?.setFieldValue(
            'addressLine',
            line1Parts.length ? line1Parts.join(' ') : place?.name || ''
          );
        }
      );
    }, 500);

    return () => clearTimeout(timeout);
  }, [countriesAndStates]);

  const profileImage = useMemo(() => {
    return (
      sellerData?.image ||
      NO_IMAGE_AVAILABLE_ICON?.src ||
      ''
    );
  }, [sellerData?.image]);

  const documentLimits: Record<DocumentType, number> = {
    businessRegistrationCertificate: 3,
    companyLogo: 1,
  };

  const documentCards = useMemo(
    () => [
      {
        key: 'businessRegistrationCertificate' as DocumentType,
        title: 'Business Registration Certificate',
        files: documentState.businessRegistrationCertificate || [],
        type: 'document' as const,
        multiple: true,
        accept: '.png,.jpg,.jpeg,.pdf',
      },
      {
        key: 'companyLogo' as DocumentType,
        title: 'Company Logo',
        files: documentState.companyLogo || [],
        type: 'image' as const,
        multiple: false,
        accept: 'image/*',
      },
    ],
    [documentState]
  );

  const updateDocumentsOnServer = async (
    docs: DocumentState,
    successMessage = 'Documents updated'
  ) => {
    const toastId = toast.loading('Saving documents...');
    try {
      const response = await stepWiseOnboardingAction({
        variables: {
          input: {
            step: 'STEP_3',
            skipStep: false,
            step3Data: {
              businessRegistrationCertificate:
                docs.businessRegistrationCertificate,
              companyLogo: docs.companyLogo?.[0] || null,
              additionalCertifications:
                otherDocumentsRef.current.additionalCertifications || [],
              companyImagesVideos:
                otherDocumentsRef.current.companyImagesVideos || [],
              awardsRecognition:
                otherDocumentsRef.current.awardsRecognition || [],
            },
          },
        },
      });
      if (!response?.data?.stepWiseOnboarding?.success) {
        throw new Error(
          response?.data?.stepWiseOnboarding?.message ||
            'Failed to update documents.'
        );
      }
      toast.success(successMessage, { id: toastId });
      await refetchSellerDetails();
    } catch (error: any) {
      toast.error(error?.message || 'Failed to update documents.', {
        id: toastId,
      });
      throw error;
    }
  };

  const handleDocumentUpload = async (
    docType: DocumentType,
    fileList: FileList | null
  ) => {
    if (!fileList?.length) return;
    const files = Array.from(fileList);
    const previousState = documentState;
    const toastId = toast.loading('Uploading document...');
    setDocumentLoading(true);
    try {
      const uploadedFiles = await Promise.all(
        files.map(async (file) => {
          const result = await Storage.put(
            `WTX-${Math.random().toString(36).substring(2, 15)}.${file.name
              .split('.')
              .pop()}`,
            file,
            { contentType: file.type }
          );
          const url = await Storage.get(result.key, { level: 'public' });
          return {
            id: result.key,
            name: file.name,
            type: file.type?.split('/')?.[0] || 'file',
            url: typeof url === 'string' ? url.split('?')[0] : '',
            desc: docType,
          };
        })
      );

      const limit = documentLimits[docType] || 1;
      const existing = documentState[docType] || [];
      const combined =
        docType === 'companyLogo'
          ? uploadedFiles.slice(-1)
          : [...existing, ...uploadedFiles];
      const nextList =
        docType === 'companyLogo'
          ? combined.slice(-1)
          : combined.slice(-limit);
      const updatedDocs: DocumentState = {
        ...documentState,
        [docType]: nextList,
      };
      setDocumentState(updatedDocs);
      toast.dismiss(toastId);
      await updateDocumentsOnServer(updatedDocs, 'Document uploaded successfully.');
    } catch (error: any) {
      toast.error(error?.message || 'Failed to upload document.', {
        id: toastId,
      });
      setDocumentState(previousState);
    } finally {
      setDocumentLoading(false);
      const inputRef = fileInputRefs.current[docType];
      if (inputRef) inputRef.value = '';
    }
  };

  const handleRemoveDocument = async (
    docType: DocumentType,
    index: number
  ) => {
    const previousState = documentState;
    const files = documentState[docType] || [];
    if (!files.length) return;
    const updatedDocs: DocumentState = {
      ...documentState,
      [docType]: files.filter((_, i) => i !== index),
    };
    setDocumentState(updatedDocs);
    setDocumentLoading(true);
    try {
      await updateDocumentsOnServer(updatedDocs, 'Document removed successfully.');
    } catch (error) {
      setDocumentState(previousState);
    } finally {
      setDocumentLoading(false);
    }
  };

  const submitForm = async (values: FormValues) => {
    try {
      setIsSubmitting(true);
      const combinedAddress = values.addressLine;

      if (
        sellerId &&
        (values.fullName !== sellerData?.fullName ||
          values.email !== sellerData?.email)
      ) {
        const profileResponse = await updateSellerDetails({
          variables: {
            sellerId,
            input: {
              fullName: values.fullName,
              email: values.email,
            },
          },
        });
        if (!profileResponse?.data?.updateSellerDetailsById?.success) {
          toast.error(
            profileResponse?.data?.updateSellerDetailsById?.message ||
              'Failed to update profile information.'
          );
          setIsSubmitting(false);
          return;
        }
      }

      const stepOneResponse = await stepWiseOnboardingAction({
        variables: {
          input: {
            step: 'STEP_1',
            skipStep: false,
            step1Data: {
              usdaNumber: values.usdaNumber,
              registeredBusinessName: values.registeredBusinessName,
              addresses: [
                {
                  addressLine1: combinedAddress || values.addressLine,
                  country: values.country,
                  provinceState: values.provinceState,
                  city: values.city,
                  zipPostalCode: values.zipPostalCode,
                },
              ],
            },
          },
        },
      });

      if (!stepOneResponse?.data?.stepWiseOnboarding?.success) {
        toast.error(
          stepOneResponse?.data?.stepWiseOnboarding?.message ||
            'Failed to update address information.'
        );
        setIsSubmitting(false);
        return;
      }

      const stepTwoResponse = await stepWiseOnboardingAction({
        variables: {
          input: {
            step: 'STEP_2',
            skipStep: false,
            step2Data: {
              businessRegistrationNumber: values.businessRegistrationNumber,
              typeOfBusiness: values.typeOfBusiness,
              typeOfIndustry: values.typeOfIndustry,
              businessEmailId: values.businessEmailId,
              businessPhoneNumber: values.businessPhoneNumber || '',
              companyWebsite: values.companyWebsite,
              aboutCompany: values.aboutCompany,
            },
          },
        },
      });

      if (!stepTwoResponse?.data?.stepWiseOnboarding?.success) {
        toast.error(
          stepTwoResponse?.data?.stepWiseOnboarding?.message ||
            'Failed to update company profile.'
        );
        setIsSubmitting(false);
        return;
      }

      toast.success('Company information updated successfully!');
      router.push('/app/profile');
    } catch (error: any) {
      console.log(error);
      toast.error(error?.message || 'Something went wrong.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCountryChange = (
    e: React.ChangeEvent<HTMLSelectElement>,
    setFieldValue: (field: string, value: any) => void
  ) => {
    const value = e.target.value;
    setFieldValue('country', value);
    setFieldValue('provinceState', '');
    setFieldValue('city', '');
    const selectedCountryData = countriesAndStates.find(
      (item: any) => item?.name === value
    );
    setStates(selectedCountryData?.states || []);
    setCities([]);
  };

  const handleStateChange = async (
    e: React.ChangeEvent<HTMLSelectElement>,
    setFieldValue: (field: string, value: any) => void,
    country: string
  ) => {
    const value = e.target.value;
    setFieldValue('provinceState', value);
    setFieldValue('city', '');
    await getCities(value, country);
  };

  const renderDocumentIcon = (type: 'image' | 'document') => {
    if (type === 'image') {
      return <ImageIcon size={16} />;
    }
    return <FileText size={16} />;
  };

  // Show the skeleton until the profile API responds, so the page never flashes
  // an empty form before the real data (and its loader) arrive.
  if (!data) {
    return <SellerProfileEditSkeleton />;
  }

  return (
    <Spinner show={profileLoading}>
      <div className={styles.page}>
        <header className={styles.pageHeader}>
            <div className={styles.headerContent}>
              <button
                type="button"
                onClick={() => router.push('/app/profile')}
                className={styles.backButton}
                aria-label="Go back"
              >
                <ArrowLeft size={20} />
              </button>
              <div className={styles.titleWrapper}>
                <h1 className={styles.pageTitle}>Edit Profile</h1>
              </div>
            </div>
        </header>
        <Formik
          initialValues={initialValues}
          enableReinitialize
          innerRef={formikRef}
          validationSchema={validationSchema}
          onSubmit={(values) => submitForm(values)}
        >
          {({
            values,
            errors,
            touched,
            handleChange,
            handleSubmit,
            setFieldValue,
            handleBlur,
            isValid,
            dirty,
          }) => (
            <form className={styles.form} onSubmit={handleSubmit}>
              <section className={styles.sectionCard}>
                <div className={styles.sectionHeader}>
                  <h2 className={styles.sectionTitle}>Profile</h2>
                </div>
                <div className={styles.sectionBody}>
                  <div className={styles.profileBlock}>
                    <div className={styles.avatarWrapper}>
                      <img
                        src={profileImage}
                        alt={(values.fullName || sellerData?.fullName || 'Seller') as string}
                        className={styles.avatarImage}
                        onError={({ currentTarget }) => {
                          currentTarget.onerror = null;
                          currentTarget.src = NO_IMAGE_AVAILABLE_ICON?.src || '';
                        }}
                      />
                    </div>
                    <div className={styles.profileDetails}>
                      <h3 className={styles.profileName}>
                        {values.fullName || sellerData?.fullName || 'Seller'}
                      </h3>
                      <p className={styles.profileEmail}>
                        {values.email || sellerData?.email}
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              <section className={styles.sectionCard}>
                <div className={styles.sectionHeader}>
                  <h2 className={styles.sectionTitle}>Personal Details</h2>
                </div>
                <div className={clsx(styles.sectionBody, styles.formGrid)}>
                  <div className={styles.fieldGroup}>
                    <input
                      type="text"
                      id="fullName"
                      className={styles.input}
                      name="fullName"
                      placeholder="Full name"
                      value={values.fullName}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                    {errors.fullName && touched.fullName && (
                      <p className={styles.error}>{errors.fullName as string}</p>
                    )}
                  </div>
                  <div className={styles.fieldGroup}>
                    <input
                      type="email"
                      id="email"
                      className={`${styles.input} ${styles.inputReadOnly}`}
                      name="email"
                      placeholder="Email address"
                      value={values.email}
                      disabled
                      readOnly
                    />
                  </div>
                </div>
              </section>

              <section className={styles.sectionCard}>
                <div className={styles.sectionHeader}>
                  <h2 className={styles.sectionTitle}>Business Information</h2>
                </div>
                <div className={clsx(styles.sectionBody, styles.formGrid)}>
                  <div className={styles.fieldGroup}>
                    <input
                      type="text"
                      id="registeredBusinessName"
                      className={styles.input}
                      name="registeredBusinessName"
                      placeholder="Registered business name"
                      value={values.registeredBusinessName}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                    {errors.registeredBusinessName && touched.registeredBusinessName && (
                      <p className={styles.error}>{errors.registeredBusinessName as string}</p>
                    )}
                  </div>

                  <div className={styles.fieldGroup}>
                    <input
                      type="text"
                      id="businessRegistrationNumber"
                      className={styles.input}
                      name="businessRegistrationNumber"
                      placeholder="Business registration number"
                      value={values.businessRegistrationNumber}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                    {errors.businessRegistrationNumber &&
                      touched.businessRegistrationNumber && (
                        <p className={styles.error}>
                          {errors.businessRegistrationNumber as string}
                        </p>
                      )}
                  </div>

                  <div className={styles.fieldGroup}>
                    <input
                      type="text"
                      id="addressLine"
                      name="addressLine"
                      className={styles.input}
                      placeholder="Address line"
                      value={values.addressLine}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                    {errors.addressLine && touched.addressLine && (
                      <p className={styles.error}>{errors.addressLine as string}</p>
                    )}
                  </div>

                  <div className={styles.fieldGroup}>
                    <select
                      id="city"
                      name="city"
                      className={clsx(styles.input, styles.select)}
                      value={values.city}
                      onChange={(e) => setFieldValue('city', e.target.value)}
                    >
                      <option value="">Select</option>
                      {cities?.map((city: string) => (
                        <option key={city} value={city}>
                          {city}
                        </option>
                      ))}
                    </select>
                    {errors.city && touched.city && (
                      <p className={styles.error}>{errors.city as string}</p>
                    )}
                  </div>

                  <div className={styles.fieldGroup}>
                    <select
                      id="country"
                      name="country"
                      className={clsx(styles.input, styles.select)}
                      value={values.country}
                      onChange={(e) => handleCountryChange(e, setFieldValue)}
                    >
                      <option value="">Select</option>
                      {countriesAndStates?.map((item: any) => (
                        <option key={item?.name} value={item?.name}>
                          {item?.name}
                        </option>
                      ))}
                    </select>
                    {errors.country && touched.country && (
                      <p className={styles.error}>{errors.country as string}</p>
                    )}
                  </div>

                  <div className={styles.fieldGroup}>
                    <select
                      id="provinceState"
                      name="provinceState"
                      className={clsx(styles.input, styles.select)}
                      value={values.provinceState}
                      onChange={(e) => handleStateChange(e, setFieldValue, values.country)}
                    >
                      <option value="">Select</option>
                      {states?.map((state: any) => (
                        <option key={state?.name} value={state?.name}>
                          {state?.name}
                        </option>
                      ))}
                    </select>
                    {errors.provinceState && touched.provinceState && (
                      <p className={styles.error}>{errors.provinceState as string}</p>
                    )}
                  </div>

                  <div className={styles.fieldGroup}>
                    <input
                      type="text"
                      id="zipPostalCode"
                      name="zipPostalCode"
                      className={styles.input}
                      placeholder="Zip / Postal code"
                      value={values.zipPostalCode}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                    {errors.zipPostalCode && touched.zipPostalCode && (
                      <p className={styles.error}>{errors.zipPostalCode as string}</p>
                    )}
                  </div>

                </div>
              </section>

              <section className={styles.sectionCard}>
                <div className={styles.sectionHeader}>
                  <h2 className={styles.sectionTitle}>Business Profile</h2>
                </div>
                <div className={clsx(styles.sectionBody, styles.formGrid)}>
                  <div className={styles.fieldGroup}>
                    <input
                      type="text"
                      id="usdaNumber"
                      className={styles.input}
                      name="usdaNumber"
                      placeholder="USDA farm number"
                      value={values.usdaNumber}
                      onChange={(e) => {
                        if (e.target.value.includes('.') || e.target.value.includes('-')) {
                          return;
                        }
                        handleChange(e);
                      }}
                      onBlur={handleBlur}
                    />
                    {errors.usdaNumber && touched.usdaNumber && (
                      <p className={styles.error}>{errors.usdaNumber as string}</p>
                    )}
                  </div>

                  <div className={styles.fieldGroup}>
                    <select
                      id="typeOfBusiness"
                      name="typeOfBusiness"
                      className={clsx(styles.input, styles.select)}
                      value={values.typeOfBusiness}
                      onChange={(e) => setFieldValue('typeOfBusiness', e.target.value)}
                    >
                      <option value="">Select</option>
                      {businessTypeDropdown.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    {errors.typeOfBusiness && touched.typeOfBusiness && (
                      <p className={styles.error}>{errors.typeOfBusiness as string}</p>
                    )}
                  </div>

                  <div className={styles.fieldGroup}>
                    <select
                      id="typeOfIndustry"
                      name="typeOfIndustry"
                      className={clsx(styles.input, styles.select)}
                      value={values.typeOfIndustry}
                      onChange={(e) => setFieldValue('typeOfIndustry', e.target.value)}
                    >
                      <option value="">Select</option>
                      {industryTypeDropdown.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    {errors.typeOfIndustry && touched.typeOfIndustry && (
                      <p className={styles.error}>{errors.typeOfIndustry as string}</p>
                    )}
                  </div>

                  <div className={styles.fieldGroup}>
                    <input
                      type="email"
                      id="businessEmailId"
                      className={styles.input}
                      name="businessEmailId"
                      placeholder="Business email"
                      value={values.businessEmailId}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                    {errors.businessEmailId && touched.businessEmailId && (
                      <p className={styles.error}>{errors.businessEmailId as string}</p>
                    )}
                  </div>

                  <div className={styles.fieldGroup}>
                    <PhoneInput
                      international
                      defaultCountry="US"
                      value={values.businessPhoneNumber}
                      onChange={(value) => setFieldValue('businessPhoneNumber', value || '')}
                      className={styles.phoneInput}
                    />
                    {errors.businessPhoneNumber && touched.businessPhoneNumber && (
                      <p className={styles.error}>{errors.businessPhoneNumber as string}</p>
                    )}
                  </div>

                  <div className={styles.fieldGroup}>
                    <input
                      type="text"
                      id="companyWebsite"
                      className={styles.input}
                      name="companyWebsite"
                      placeholder="Company website"
                      value={values.companyWebsite}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                  </div>

                  <div className={clsx(styles.fieldGroup, styles.fullWidth)}>
                    <textarea
                      id="aboutCompany"
                      name="aboutCompany"
                      className={styles.textarea}
                      placeholder="About your business"
                      value={values.aboutCompany}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      maxLength={aboutCompanyLimit}
                    />
                    <p className={styles.characterCount}>
                      {(values.aboutCompany?.length || 0)}/{aboutCompanyLimit}
                    </p>
                  </div>
                </div>
              </section>

              <section className={styles.sectionCard}>
                <div className={styles.sectionHeader}>
                  <h2 className={styles.sectionTitle}>Business Documents</h2>
                </div>
                <div className={styles.sectionBody}>
                  <p className={styles.documentHelper}>
                    Please upload up to three scanned documents or high resolution PNG, JPG, or PDF files smaller than 5MB.
                  </p>
                  <div className={styles.documentColumns}>
                    {documentCards.map((card, index) => (
                      <div
                        key={card.title}
                        className={clsx(
                          styles.documentColumn,
                          index !== documentCards.length - 1 && styles.documentColumnDivider
                        )}
                      >
                        <p className={styles.documentColumnTitle}>{card.title}</p>
                        <div className={styles.uploadDropzone}>
                          <button
                            type="button"
                            className={styles.uploadDropzoneButton}
                            disabled={documentLoading}
                            onClick={() => fileInputRefs.current[card.key]?.click()}
                          >
                            <UploadCloud size={16} />
                            Add Document
                          </button>
                          <input
                            type="file"
                            hidden
                            ref={(ref) => {
                              fileInputRefs.current[card.key] = ref;
                            }}
                            accept={card.accept}
                            multiple={card.multiple}
                            onChange={(event) =>
                              handleDocumentUpload(card.key, event.target.files)
                            }
                            disabled={documentLoading}
                          />
                        </div>
                        <div className={styles.documentFileList}>
                          {card.files.length ? (
                            card.files.map((file: any, fileIndex: number) => (
                              <div
                                key={`${file?.id || file?.url || fileIndex}`}
                                className={styles.documentFileRow}
                              >
                                <span className={styles.documentFileIcon}>
                                  {renderDocumentIcon(card.type)}
                                </span>
                                <a
                                  href={file?.url}
                                  className={styles.documentFileName}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  {file?.name || file?.desc || 'Document'}
                                </a>
                                <button
                                  type="button"
                                  className={styles.documentDelete}
                                  onClick={() => handleRemoveDocument(card.key, fileIndex)}
                                  aria-label="Remove document"
                                  disabled={documentLoading}
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            ))
                          ) : (
                            <p className={styles.documentEmpty}>No documents uploaded yet.</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              <div className={styles.formActions}>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  onClick={() => router.push('/app/profile')}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={styles.primaryButton}
                  disabled={isSubmitting || !(isValid && dirty)}
                >
                  {isSubmitting ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          )}
        </Formik>
        <Toaster />
      </div>
    </Spinner>
  );
};

export default SellerProfileEditPage;
