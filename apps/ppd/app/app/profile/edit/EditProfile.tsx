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
import Select from 'react-select';
import clsx from 'clsx';
import Cookies from 'js-cookie';
import { Spinner } from '@wtx/shared/ui';
import { Toaster, toast } from 'react-hot-toast';
import * as yup from 'yup';
import { Storage } from 'aws-amplify';

import styles from './page.module.css';
import { GET_USER_DATA } from 'apps/ppd/graphql/queries/index';
import {
  STEP_WISE_ONBOARDING_ACTION,
  UPDATE_USER_DATA,
} from 'apps/ppd/graphql/mutation/auth';
import stepOneValidationSchema from 'apps/ppd/validations/onboarding/stepOneValidation';
import stepTwoValidationSchema from 'apps/ppd/validations/onboarding/stepTwoValidation';
import {
  businessTypeDropdown,
  industryTypeDropdown,
} from 'apps/ppd/app/(auth)/onboarding/constant';
import {
  fetchCities,
  fetchCountriesStates,
  fetchStates,
} from 'apps/ppd/utils/address';

declare const google: any;

type StateOption = {
  label: string;
  value: string;
  state_code?: string;
};

type CountryOption = {
  label: string;
  value: string;
  iso2?: string;
  iso3?: string;
  states?: StateOption[];
};

type CityOption = {
  label: string;
  value: string;
};

interface FormValues {
  fullName: string;
  email: string;
  registeredBusinessName: string;
  businessAssociationNumber: string;
  serviceProvidedIn: string[];
  addressLine: string;
  country: string;
  provinceState: string;
  city: string;
  zipPostalCode: string;
  businessRegistrationNumber: string;
  typeOfBusiness: string;
  typeOfIndustry: string;
  businessEmailId: string;
  businessPhoneNumber: string;
  companyWebsite: string;
  aboutCompany: string;
}

type DocumentType = 'businessRegistrationCertificate' | 'companyLogo';
type DocumentState = Record<DocumentType, any[]>;

const DOCUMENT_UPLOAD_MAX_SIZE_BYTES = 5 * 1024 * 1024;
const DOCUMENT_UPLOAD_ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'application/pdf',
]);
const DOCUMENT_UPLOAD_ALLOWED_EXTENSIONS = new Set(['png', 'jpg', 'jpeg', 'pdf']);

const validationSchema = stepOneValidationSchema
  .concat(stepTwoValidationSchema)
  .shape({
    fullName: yup.string().trim().required('Full name is required'),
    email: yup
      .string()
      .trim()
      .email('Enter a valid email')
      .required('Email is required'),
  });

const defaultValues: FormValues = {
  fullName: '',
  email: '',
  registeredBusinessName: '',
  businessAssociationNumber: '',
  serviceProvidedIn: [],
  addressLine: '',
  country: '',
  provinceState: '',
  city: '',
  zipPostalCode: '',
  businessRegistrationNumber: '',
  typeOfBusiness: '',
  typeOfIndustry: '',
  businessEmailId: '',
  businessPhoneNumber: '',
  companyWebsite: '',
  aboutCompany: '',
};

const serviceProvidedInSelectStyles = {
  menuPortal: (base: Record<string, unknown>) => ({
    ...base,
    zIndex: 9999,
  }),
};

const fallbackProfile =
  'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg';
const EditProfile = () => {
  const router = useRouter();
  const aboutCompanyLimit = 800;
  const [userId, setUserId] = useState('');
  const [initialValues, setInitialValues] = useState<FormValues>(defaultValues);
  const [countryOptions, setCountryOptions] = useState<CountryOption[]>([]);
  const [states, setStates] = useState<StateOption[]>([]);
  const [cities, setCities] = useState<CityOption[]>([]);
  const [countriesAndStates, setCountriesAndStates] = useState<CountryOption[]>([]);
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

  const [updateUserData] = useMutation(UPDATE_USER_DATA);
  const [stepWiseOnboardingAction] = useMutation(STEP_WISE_ONBOARDING_ACTION);

  useEffect(() => {
    const id = Cookies.get('userId') || '';
    setUserId(id);
  }, []);

  const {
    data,
    loading: profileLoading,
    refetch,
  } = useQuery(GET_USER_DATA, {
    variables: {
      getUserId: userId,
    },
    skip: !userId,
    fetchPolicy: 'network-only',
  });

  const userDetail = data?.getUser?.data;

  useEffect(() => {
    if (!userDetail) return;
    const step3Docs = userDetail?.step3Data || {};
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
    const address = userDetail?.step1Data?.addresses?.[0];
    setInitialValues({
      fullName: userDetail?.fullName || '',
      email: userDetail?.email || '',
      registeredBusinessName:
        userDetail?.step1Data?.registeredBusinessName || '',
      businessAssociationNumber:
        userDetail?.step1Data?.businessAssociationNumber || '',
      serviceProvidedIn: userDetail?.step1Data?.serviceProvidedIn || [],
      addressLine: address?.addressLine1 || '',
      country: address?.country || '',
      provinceState: address?.state || '',
      city: address?.city || '',
      zipPostalCode: address?.zipCode || '',
      businessRegistrationNumber:
        userDetail?.step2Data?.businessRegistrationNumber || '',
      typeOfBusiness: userDetail?.step2Data?.typeOfBusiness || '',
      typeOfIndustry: userDetail?.step2Data?.typeOfIndustry || '',
      businessEmailId: userDetail?.step2Data?.businessEmailId || '',
      businessPhoneNumber: userDetail?.step2Data?.businessPhoneNumber || '',
      companyWebsite: userDetail?.step2Data?.companyWebsite || '',
      aboutCompany: userDetail?.step2Data?.aboutCompany || '',
    });
  }, [userDetail]);

  useEffect(() => {
    const loadCountries = async () => {
      const fetchedCountries = await fetchCountriesStates();
      setCountryOptions(fetchedCountries || []);
      setCountriesAndStates(fetchedCountries || []);
    };
    loadCountries();
  }, []);

  useEffect(() => {
    const loadRegion = async () => {
      const address = userDetail?.step1Data?.addresses?.[0];
      const country = address?.country;
      const state = address?.state;
      if (country) {
        const fetchedStates = await fetchStates(country, countryOptions);
        setStates(fetchedStates || []);
        if (state) {
          const fetchedCities = await fetchCities(state, country);
          setCities(fetchedCities || []);
        }
      }
    };
    if (countryOptions.length) {
      loadRegion();
    }
  }, [countryOptions, userDetail?.step1Data?.addresses]);

  const getCities = async (state: string, country: string) => {
    if (!state || !country) return;
    const fetchedCities = await fetchCities(state, country);
    setCities(fetchedCities || []);
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      const googleInstance =
        typeof window !== 'undefined' ? (window as any).google : null;
      if (!googleInstance?.maps?.places) return;
      const input = document.getElementById(
        'addressLine'
      ) as HTMLInputElement | null;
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
              (item) => item.value === detectedCountry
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
    return userDetail?.image || fallbackProfile;
  }, [userDetail?.image]);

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
        accept: '.png,.jpg,.jpeg,.pdf',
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
      await refetch?.();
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
    const hasInvalidFile = files.some((file) => {
      const extension = file.name.split('.').pop()?.toLowerCase() || '';
      const hasAllowedExtension =
        DOCUMENT_UPLOAD_ALLOWED_EXTENSIONS.has(extension);
      const hasAllowedMimeType =
        !file.type || DOCUMENT_UPLOAD_ALLOWED_MIME_TYPES.has(file.type);
      const isAllowedType = hasAllowedExtension && hasAllowedMimeType;
      const isAllowedSize = file.size <= DOCUMENT_UPLOAD_MAX_SIZE_BYTES;
      return !isAllowedType || !isAllowedSize;
    });

    if (hasInvalidFile) {
      toast.error('Please upload PNG, JPG, or PDF files smaller than 5MB.');
      const inputRef = fileInputRefs.current[docType];
      if (inputRef) inputRef.value = '';
      return;
    }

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
      await updateDocumentsOnServer(
        updatedDocs,
        'Document uploaded successfully.'
      );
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

  const handleRemoveDocument = async (docType: DocumentType, index: number) => {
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
      await updateDocumentsOnServer(
        updatedDocs,
        'Document removed successfully.'
      );
    } catch (error) {
      setDocumentState(previousState);
    } finally {
      setDocumentLoading(false);
    }
  };

  const submitForm = async (values: FormValues) => {
    try {
      setIsSubmitting(true);
      const profileId = userDetail?.id || userId;

      const fullNameChanged = userDetail && profileId && values.fullName !== userDetail.fullName;
      const step1Fields: (keyof FormValues)[] = [
        'registeredBusinessName',
        'businessAssociationNumber',
        'serviceProvidedIn',
        'addressLine',
        'country',
        'provinceState',
        'city',
        'zipPostalCode',
      ];
      const step2Fields: (keyof FormValues)[] = [
        'businessRegistrationNumber',
        'typeOfBusiness',
        'typeOfIndustry',
        'businessEmailId',
        'businessPhoneNumber',
        'companyWebsite',
        'aboutCompany',
      ];
      const step1Changed = step1Fields.some(
        (field) => JSON.stringify(values[field]) !== JSON.stringify(initialValues[field])
      );
      const step2Changed = step2Fields.some(
        (field) => JSON.stringify(values[field]) !== JSON.stringify(initialValues[field])
      );

      if (fullNameChanged) {
        const profileResponse = await updateUserData({
          variables: {
            input: {
              id: profileId,
              fullName: values.fullName,
            },
          },
        });
        if (!profileResponse?.data?.updateProfile?.success) {
          toast.error(
            profileResponse?.data?.updateProfile?.message ||
              'Failed to update profile information.'
          );
          setIsSubmitting(false);
          return;
        }
      }

      if (step1Changed) {
        const stepOneResponse = await stepWiseOnboardingAction({
          variables: {
            input: {
              step: 'STEP_1',
              skipStep: false,
              step1Data: {
                registeredBusinessName: values.registeredBusinessName,
                serviceProvidedIn: values.serviceProvidedIn,
                businessAssociationNumber: values.businessAssociationNumber,
                addresses: [
                  {
                    addressLine1: values.addressLine,
                    country: values.country,
                    state: values.provinceState,
                    city: values.city,
                    zipCode: values.zipPostalCode,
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
      }

      if (step2Changed) {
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
      }

      await refetch?.();
      toast.success('Profile updated successfully!');
      router.push('/app/profile');
    } catch (error: any) {
      console.log(error);
      toast.error(error?.message || 'Something went wrong.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCountrySelect = async (
    e: React.ChangeEvent<HTMLSelectElement>,
    setFieldValue: (field: string, value: any) => void
  ) => {
    const value = e.target.value;
    setFieldValue('country', value);
    setFieldValue('provinceState', '');
    setFieldValue('city', '');
    setCities([]);
    const fetchedStates = await fetchStates(value, countryOptions);
    setStates(fetchedStates || []);
  };

  const handleStateSelect = async (
    e: React.ChangeEvent<HTMLSelectElement>,
    setFieldValue: (field: string, value: any) => void,
    country: string
  ) => {
    const value = e.target.value;
    setFieldValue('provinceState', value);
    setFieldValue('city', '');
    setCities([]);
    await getCities(value, country);
  };

  const renderDocumentIcon = (type: 'image' | 'document') => {
    if (type === 'image') {
      return <ImageIcon size={16} />;
    }
    return <FileText size={16} />;
  };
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
            setFieldTouched,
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
                        alt={
                          (values.fullName || userDetail?.fullName || 'PPD') as string
                        }
                        className={styles.avatarImage}
                        onError={({ currentTarget }) => {
                          currentTarget.onerror = null;
                          currentTarget.src = fallbackProfile;
                        }}
                      />
                    </div>
                    <div className={styles.profileDetails}>
                      <h3 className={styles.profileName}>
                        {values.fullName || userDetail?.fullName || 'PPD'}
                      </h3>
                      <p className={styles.profileEmail}>
                        {values.email || userDetail?.email}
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
                      className={clsx(styles.input, styles.inputReadOnly)}
                      name="email"
                      placeholder="Email address"
                      value={values.email}
                      disabled
                      readOnly
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                    {errors.email && touched.email && (
                      <p className={styles.error}>{errors.email as string}</p>
                    )}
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
                    {errors.registeredBusinessName &&
                      touched.registeredBusinessName && (
                        <p className={styles.error}>
                          {errors.registeredBusinessName as string}
                        </p>
                      )}
                  </div>
                  <div className={styles.fieldGroup}>
                    <input
                      type="text"
                      id="businessAssociationNumber"
                      className={styles.input}
                      name="businessAssociationNumber"
                      placeholder="Business association number"
                      value={values.businessAssociationNumber}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                    {errors.businessAssociationNumber &&
                      touched.businessAssociationNumber && (
                        <p className={styles.error}>
                          {errors.businessAssociationNumber as string}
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
                      {cities?.map((city) => (
                        <option key={city.value} value={city.value}>
                          {city.label}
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
                      onChange={(e) => handleCountrySelect(e, setFieldValue)}
                    >
                      <option value="">Select</option>
                      {countryOptions?.map((item) => (
                        <option key={item.value} value={item.value}>
                          {item.label}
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
                      onChange={(e) =>
                        handleStateSelect(e, setFieldValue, values.country)
                      }
                    >
                      <option value="">Select</option>
                      {states?.map((state) => (
                        <option key={state.value} value={state.value}>
                          {state.label}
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

                  <div className={clsx(styles.fieldGroup, styles.fullWidth)}>
                    <span className={styles.label}>
                      Service Provided In <span className={styles.required}>*</span>
                    </span>
                    <div className={styles.serviceSelectWrapper}>
                      <Select
                        isMulti
                        className="react-select-container"
                        classNamePrefix="service-select"
                        options={countryOptions}
                        menuPortalTarget={
                          typeof window !== 'undefined' ? document.body : undefined
                        }
                        menuPosition="fixed"
                        styles={serviceProvidedInSelectStyles}
                        value={countryOptions.filter((option) =>
                          values.serviceProvidedIn.includes(option.value)
                        )}
                        onChange={(selected) => {
                          const selectedValues = Array.isArray(selected)
                            ? selected.map((option) => option.value)
                            : [];
                          setFieldValue('serviceProvidedIn', selectedValues);
                          setFieldTouched('serviceProvidedIn', true);
                        }}
                        onBlur={() => setFieldTouched('serviceProvidedIn', true)}
                        placeholder="Select countries"
                        closeMenuOnSelect={false}
                        isSearchable
                      />
                      {errors.serviceProvidedIn &&
                        touched.serviceProvidedIn && (
                          <p className={styles.error}>
                            {errors.serviceProvidedIn as string}
                          </p>
                        )}
                    </div>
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
                    <select
                      id="typeOfBusiness"
                      name="typeOfBusiness"
                      className={clsx(styles.input, styles.select)}
                      value={values.typeOfBusiness}
                      onChange={(e) =>
                        setFieldValue('typeOfBusiness', e.target.value)
                      }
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
                      onChange={(e) =>
                        setFieldValue('typeOfIndustry', e.target.value)
                      }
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
                      onChange={(value) =>
                        setFieldValue('businessPhoneNumber', value || '')
                      }
                      className={styles.phoneInput}
                    />
                    {errors.businessPhoneNumber &&
                      touched.businessPhoneNumber && (
                        <p className={styles.error}>
                          {errors.businessPhoneNumber as string}
                        </p>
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
                          index !== documentCards.length - 1 &&
                            styles.documentColumnDivider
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
                                  onClick={() =>
                                    handleRemoveDocument(card.key, fileIndex)
                                  }
                                  aria-label="Remove document"
                                  disabled={documentLoading}
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            ))
                          ) : (
                            <p className={styles.documentEmpty}>
                              No documents uploaded yet.
                            </p>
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

export default EditProfile;
