'use client';
import { Toaster, toast } from 'react-hot-toast';
import { Formik } from 'formik';
import { useState, useEffect } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { useRouter } from 'next/navigation';

// Static imports
import { ONBOARDING_USER } from '../../../graphql/mutation/auth';
import validationSchema, { step1validation, step2validation, step3validation } from '../../../validations/onboardingValidation';
// import validationSchema1 from '../../../validations/onboardingWithoutPersonalProfileValidation';
// import step1validation from '../../../validations/step1validation';
// import step2validation from '../../../validations/step2validation';
// import step3validation from '../../../validations/step3validation';
// import step3validationVariant from '../../../validations/step3WithoutPersonalValidation';
import BusinessInfo from '../../app/onboarding/business-info';
import AdditionalBusinessInfo from '../../app/onboarding/additional_business_info';
import PersonalInfo from '../../app/onboarding/personal_info';
import { GET_USER_DATA } from 'apps/ppd/graphql/queries';
import { REQUEST_KYC } from 'apps/ppd/graphql/mutation/shufti-pro';
import { handleRequestKyc } from 'apps/ppd/utils';
import { PPD_AUTH_ONBOARDING } from 'apps/ppd/constants/mix_panel_constant';
import { trackMixpanelEvent } from 'apps/ppd/utils/mixPanel';
import Cookies from 'js-cookie';
// import { containsComponentDeclaration } from '@nx/react/src/generators/stories/stories';

export default function RegisterControl() {
  const [onBoardUser] = useMutation(ONBOARDING_USER, {
    errorPolicy: 'all',
  });

  const [loading, setLoading] = useState(false);
  const [validate, setValidate] = useState(false);
  const [personal, setPersonal] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [additionalDocuments, setAdditionalDocuments] = useState([]);
  const [RequestKYC] = useMutation(REQUEST_KYC);
  const [additionalDetails, setAdditionalDetails] = useState([
    {
      additional_certificate: '',
      additional_certificate_document: [
        {
          id: Math.random().toString(36),
          documentName: 'Additional Certificate',
          documentNumber: '',
          medias: [],
        },
      ],
      certificate_number: '',
    },
  ]);
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [userId, setUserId] = useState<string | null>(null);

  const { data: userData, error } = useQuery(GET_USER_DATA, {
    variables: {
      getUserId: userId,
    },
    skip: !userId,
    errorPolicy: 'all',
  });

  const [initialValues, setInitialValues] = useState({
    // Business Information
    businessAssociationNumber: '',
    // Registration Information
    business_name: userData?.getUser?.data?.businessName,
    country: '',
    address_line: '',
    state: '',
    city: '',
    zipcode: '',
    serviceProvidedIn: [],
    reg_certificate: [],
    reg_number: '',
    // Tax Information
    gst_yes: 'False',
    gst_no: 'True',
    gst_number: '',
    gst_certificate: [],
    // Additional Business Information
    business_type: '',
    industry_type: '',
    business_email: '',
    business_phone: '',
    company_website: '',
    company_description: '',
    additional_certificate: '',
    additional_certificate_document: '',
    certificate_number: '',
    company_logo: '',
    company_images_videos: [],
    awards_recognition: [],
    // Personal Information
    representative_yes: 'True',
    representative_no: 'False',
    // Company representative information
    full_name: '',
    position: '',
    email_address: '',
    id_document: [],
    id_document_number: '',

    //About You
    applicant_full_name: '',
    applicant_position: '',
    applicant_email_address: '',
    applicant_id_document: [],
    applicant_id_document_number: '',
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setUserId(window.localStorage.getItem('userId'));
    }
  }, []);

  // To check whether we or on mobile view or Desktop view
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 600); // Adjust the threshold based on your design
    };
    if (window && document) {
      const script = document.createElement('script');
      const body = document.getElementsByTagName('body')[0];
      script.src =
        'https://maps.googleapis.com/maps/api/js?key=AIzaSyC1U6s_cNHlar4BQQP17PDbwx93m8kRkp4&v=3.exp@sensor=false&libraries=places';
      body.appendChild(script);
    }
    // Initial check on component mount
    handleResize();

    // Listen for window resize events
    window.addEventListener('resize', handleResize);

    // Clean up the event listener when the component unmounts
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  useEffect(() => {
    if (userData?.getUser?.data?.businessName && !initialValues.business_name) {
      setInitialValues((prev) => ({
        ...prev,
        business_name: userData.getUser.data.businessName,
      }));
    }
    // ...other logic
  }, [userData]);

  // Onboarding form submission
  const submitForm = async (values: any) => {
    try {
      setLoading(true);
      const {
        businessAssociationNumber,
        full_name,
        representative_yes,
        email_address,
        id_document_number,
        business_type,
        industry_type,
        business_email,
        business_phone,
        company_website,
        company_description,
        applicant_full_name,
        applicant_position,
        applicant_email_address,
        applicant_id_document_number,
        applicant_id_document,
        gst_yes,
        position,
        reg_certificate,
        gst_certificate,
        id_document,
        awards_recognition,
        company_images_videos,
        gst_number,
        company_logo,
        business_name,
        address_line,
        zipcode,
        reg_number,
        state,
        city,
        country,
      } = values;

      const regCertificates = reg_certificate
        ? await reg_certificate?.map((cert: any) => {
          return {
            desc: 'reg_certificate',
            url: cert.url,
          };
        })
        : [];
      const copmanyImageDocuments = company_images_videos
        ? await company_images_videos.map((item: any) => {
          return {
            desc: 'company_images_videos',
            url: item.url,
          };
        })
        : [];
      const copmanyAwardsDocuments = awards_recognition
        ? await awards_recognition.map((item: any) => {
          return {
            desc: 'awards_recognition',
            url: item.url,
          };
        })
        : [];
      const companyLogos = company_logo
        ? [
          {
            desc: 'company_logo',
            url: company_logo,
          },
        ]
        : [];
      const gstCerificates = gst_certificate
        ? await gst_certificate?.map((cert: any) => {
          return {
            desc: 'gst_certificate',
            url: cert.url,
          };
        })
        : [];
      const idDocuments = id_document
        ? await id_document?.map((ids: any) => {
          return {
            desc: 'id_document',
            url: ids,
          };
        })
        : [];
      const appilicationIdDocuments = applicant_id_document
        ? await applicant_id_document?.map((ids: any) => {
          return {
            desc: 'applicant_id_document',
            url: ids,
          };
        })
        : [];
      // const additionalCertificates = additionalDetails?.map(
      //   (cert: any) => cert.additional_certificate
      // );

      const additionalCertificates = additionalDetails
        ?.map((cert: any) => cert.additional_certificate)
        ?.filter((cert: string) => cert !== '');

      const additionalCertificateNumbers = additionalDetails?.map(
        (cert: any) => cert.certificate_number
      );

      const taxInformation = gst_number
        ? {
          vatGstApplicable: gst_yes === 'True' ? 'YES' : 'NO',
          vatGstRegistrationNo: gst_number,
        }
        : {
          vatGstApplicable: gst_yes === 'True' ? 'YES' : 'NO',
        };

      console.log(additionalCertificates.length);

      const body = {
        businessAssociationNumber: businessAssociationNumber,
        images: [
          ...companyLogos,
          ...copmanyImageDocuments,
          ...copmanyAwardsDocuments,
          ...idDocuments,
          ...appilicationIdDocuments,
        ],
        documents: [
          ...gstCerificates,
          ...additionalDocuments,
          ...regCertificates,
        ],
        registrationInformation: {
          businessName: userData?.getUser?.data?.businessName,
          country,
          state,
          city,
          street: address_line,
          zipcode: zipcode.toString(),
          businessRegistrationNo: reg_number,
        },
        serviceProvidedIn: values.serviceProvidedIn.map(
          (item: any) => item.label
        ),
        taxInformation,
        additionalBusinessInformation: {
          typeOfBusiness: business_type,
          typeOfIndustry: industry_type,
          businessEmailId: business_email,
          businessPhone: business_phone.toString(),
          ...(company_website && company_website.trim() !== "" && { companyWebsite: company_website }),
          aboutCompany: company_description,
          // ...(additionalCertificates.length === 0
          //   ? { additionalCertificate: additionalCertificateNumbers }
          //   : {
          //       additionalCertificate: additionalCertificates,
          //     }),
          // certificateNo: additionalCertificateNumbers,
        },
        legalRepresentation: representative_yes === 'True' ? 'YES' : 'NO',
        representativeInformation: {
          fullName: full_name,
          position,
          email: email_address,
          identityDocumentNo: id_document_number,
        },
        aboutYouInformation: {
          fullName: applicant_full_name,
          position: applicant_position,
          email: applicant_email_address,
          identityDocumentNo: applicant_id_document_number,
        },
      };
      const { data } = await onBoardUser({
        variables: {
          input: body,
        },
      });
      trackMixpanelEvent(PPD_AUTH_ONBOARDING, {
        status: data?.ppdOnboarding?.success,
      });
      if (!data?.ppdOnboarding?.success)
        toast.error(data?.ppdOnboarding?.message);
      else {
        toast.success(data?.ppdOnboarding?.message);
        Cookies.set('onboardedStatus', "true", {
          expires: 1,
          secure: true,
        });
        window.localStorage.setItem('onboardedStatus', 'true');
        // handleRequestKyc(RequestKYC);
        router.push('/app/dashboard');
      }
      setLoading(false);
    } catch (err: any) {
      console.log('data api error', err);
      toast.error(err?.message);
      setLoading(false);
    }
  };

  // Additinal certificates validation manually without use of formik validator
  const validateAdditionalCertificates = (values: any) => {
    // const validation = additionalDetails?.map((item: any) => {
    //   if (
    //     item.additional_certificate.length &&
    //     item.additional_certificate_document[0].medias.length &&
    //     item.certificate_number.length
    //   )
    //     return true;
    //   else return false;
    // });
    if (values?.representative_yes === 'False') {
      delete values.aboutYouInformation;
    }
    // if (!validation.includes(false)) {
    submitForm(values);
    // }
  };

    const getValidationSchema = () => {
    if (!isMobile) return validationSchema // full schema for desktop
    if (step === 1) return step1validation
    if (step === 2) return step2validation
    if (step === 3) return step3validation
    return validationSchema
  }


  return (
    <>
      <div className="col-12 col-md-12 col-xl-12 onboarding_container p-4">
        <div
          className="row col-12 col-md-10 col-xl-10 z-index-100 d-flex align-items-center justify-content-center rounded inner-container"
          style={{ margin: '20px 20px' }}
        >
          {step > 1 && (
            <div
              onClick={() => {
                setStep(step - 1);
              }}
              className="d-sm-none align-items-center mt-3 cursor-pointer"
            >
              <i
                onClick={() => setStep(step - 1)}
                className="fa fa-angle-left back-arrow"
                style={{ fontSize: '25px', marginRight: '5px' }}
                aria-hidden="true"
              ></i>
            </div>
          )}
          <div className="col-lg-12 mx-auto bac pad-container">
            <div
              className="mb-4 mb-sm-10 mt-2 mt-sm-6"
              style={{ borderBottom: '1px solid #E0E0E0' }}
            >
              <h2 className="fs-1 header-main-2">PPD Onboarding</h2>
            </div>
            <h5 className="step-label d-sm-none">Step {step} of 3</h5>
            <div className="stepper-container d-sm-none">
              <div
                className={`stepper-grey ${step >= 1 && 'stepper-active'}`}
              ></div>
              <div
                className={`stepper-grey ${step >= 2 && 'stepper-active'}`}
              ></div>
              <div
                className={`stepper-grey ${step >= 3 && 'stepper-active'}`}
              ></div>
            </div>
            <div
              className="row col-12 col-md-10 col-xl-6 z-index-100 d-flex align-items-center justify-content-center rounded"
              style={{ margin: '20px auto' }}
            >
              <Formik
                initialValues={initialValues}
                enableReinitialize
                validationSchema={getValidationSchema()}
                onSubmit={(values, { setSubmitting, resetForm }) => {
                  if (isMobile && step < 3) {
                    setStep(step + 1)
                    setSubmitting(false)
                    return
                  }
                  validateAdditionalCertificates(values)
                  setSubmitting(false)
                }}
              >
                {({
                  values,
                  errors,
                  touched,
                  handleChange,
                  validateForm,
                  handleSubmit,
                  setFieldValue,
                  handleBlur,
                  isValid,
                  /* and other goodies */
                }) => (
                  <form onSubmit={handleSubmit}>
                    {/* Desktop View */}
                    {!isMobile && (
                    <div className="display-lg-screen">
                      <BusinessInfo
                        setFieldValue={setFieldValue}
                        handleChange={handleChange}
                        values={values}
                        touched={touched}
                        errors={errors}
                        handleBlur={handleBlur}
                        data={userData}
                      />
                      <AdditionalBusinessInfo
                        setAdditionalDocuments={setAdditionalDocuments}
                        additionalDocuments={additionalDocuments}
                        noError={isValid}
                        isValid={validate}
                        additionalDetails={additionalDetails}
                        setAdditionalDetails={setAdditionalDetails}
                        setFieldValue={setFieldValue}
                        handleChange={handleChange}
                        values={values}
                        touched={touched}
                        errors={errors}
                      />
                      <PersonalInfo
                        setPersonal={setPersonal}
                        setFieldValue={setFieldValue}
                        handleChange={handleChange}
                        values={values}
                        touched={touched}
                        errors={errors}
                      />
                    </div>)}

                    {/* Mobile View */}
                    {isMobile && (
                      <div className="d-sm-block">
                        {step === 1 && (
                          <BusinessInfo
                            setFieldValue={setFieldValue}
                            handleChange={handleChange}
                            values={values}
                            touched={touched}
                            errors={errors}
                          />
                        )}
                        {step === 2 && (
                          <AdditionalBusinessInfo
                            setAdditionalDocuments={setAdditionalDocuments}
                            additionalDocuments={additionalDocuments}
                            noError={isValid}
                            isValid={validate}
                            additionalDetails={additionalDetails}
                            setAdditionalDetails={setAdditionalDetails}
                            setFieldValue={setFieldValue}
                            handleChange={handleChange}
                            values={values}
                            touched={touched}
                            errors={errors}
                          />
                        )}
                        {step === 3 && (
                          <PersonalInfo
                            setPersonal={setPersonal}
                            setFieldValue={setFieldValue}
                            handleChange={handleChange}
                            values={values}
                            touched={touched}
                            errors={errors}
                          />
                        )}
                      </div>
                    )}
                    {/* Mobile View */}
                    <div className="d-sm-none gap-2 w-100">
                      <button
                        type="submit"
                        disabled={loading}
                        // onClick={() =>
                        //   validateForm().then(() => {
                        //     setValidate(true);
                        //   })
                        // }
                        className="btn-custom mb-10 mt-6 w-100"
                      >
                        {step !== 3 ? (
                          'Continue'
                        ) : !loading ? (
                          'Agree & Submit'
                        ) : (
                          <>
                            <span
                              className="spinner-border spinner-border-sm loader-btn"
                              role="status"
                              aria-hidden="true"
                            ></span>
                            <span className="sr-only"> Loading...</span>
                          </>
                        )}
                      </button>
                    </div>
                    {/* Desktop View */}
                    <div className="d-sm-grid gap-2 display-lg-screen">
                      <button
                        type="submit"
                        disabled={loading}
                        onClick={() =>
                          validateForm().then(() => {
                            setValidate(true);
                          })
                        }
                        className="btn-custom mb-10 mt-6"
                      >
                        {!loading ? (
                          'Agree & Submit'
                        ) : (
                          <>
                            <span
                              className="spinner-border spinner-border-sm loader-btn"
                              role="status"
                              aria-hidden="true"
                            ></span>
                            <span className="sr-only"> Loading...</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </Formik>
            </div>
          </div>
        </div>
      </div>
      <Toaster />
    </>
  );
}
