'use client';
import { Toaster, toast } from 'react-hot-toast';
import { Formik } from 'formik';
import { useState, useEffect } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { useRouter } from 'next/navigation';

// Static imports
import { ONBOARDING_USER } from '../../../graphql/mutation/auth';
import validationSchema from '../../../validations/onboardingValidation';
import validationSchema1 from '../../../validations/onboardingWithoutPersonalProfileValidation';
import step1validation from '../../../validations/step1validation';
import step2validation from '../../../validations/step2validation';
import step3validation from '../../../validations/step3validation';
import step3validationVariant from '../../../validations/step3WithoutPersonalValidation';
import BusinessInfo from '../../app/onboarding/business-info';
import AdditionalBusinessInfo from '../../app/onboarding/additional_business_info';
import PersonalInfo from '../../app/onboarding/personal_info';
import FcmTokenComp from 'apps/seller/components/firebaseForeground/firebaseForeground';
import { GET_USER_DETAILS } from 'apps/seller/graphql/queries/profile';
import { handleRequestKyc } from 'apps/seller/utils/functions';
import { REQUEST_KYC } from 'apps/seller/graphql/mutation/shufti-pro';
import { TRACK_ONBOARDED } from 'apps/seller/constants';
import { trackMixpanelEvent } from 'apps/seller/utils';
import Cookies from 'js-cookie';

export default function RegisterControl() {
  const [onBoardUser] = useMutation(ONBOARDING_USER);

  const [fcmCalled, setFCMCalled] = useState(false);

  const [loading, setLoading] = useState(false);
  const [validate, setValidate] = useState(false);
  const [personal, setPersonal] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [additionalDocuments, setAdditionalDocuments] = useState([]);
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

  const [currentSeller, setcurrentSeller] = useState<any>(null);
  const [RequestKYC] = useMutation(REQUEST_KYC);
  // api call - to get business name pre entered
  const { data: SellerDetail, refetch: refetchSellerDetails } = useQuery(
    GET_USER_DETAILS,
    {
      variables: {
        sellerId: currentSeller,
      },
      skip: !currentSeller,
    }
  );

  const [initialValues, setInitialValues] = useState({
    // Business Information
    farm_number: '',
    // Registration Information
    business_name: '',
    country: '',
    address_line: '',
    state: '',
    city: '',
    zipcode: '',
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
    const getToken = window.localStorage.getItem('userId');
    if (getToken) {
      setcurrentSeller(getToken);
    }
  }, []);

  // update business name
  useEffect(() => {
    if (SellerDetail?.getSellerDetailsById?.data?.businessName) {
      setInitialValues({
        ...initialValues,
        business_name: SellerDetail?.getSellerDetailsById?.data?.businessName,
        ...(SellerDetail?.getSellerDetailsById.data?.usdaSignUp && {
          country:
            SellerDetail?.getSellerDetailsById.data.registrationInformation
              ?.country ?? '',
          address_line:
            SellerDetail?.getSellerDetailsById.data.registrationInformation
              ?.street ?? '',
          state:
            SellerDetail?.getSellerDetailsById.data.registrationInformation
              ?.state ?? '',
          city:
            SellerDetail?.getSellerDetailsById.data.registrationInformation
              ?.city ?? '',
          zipcode:
            SellerDetail?.getSellerDetailsById.data.registrationInformation
              ?.zipcode ?? '',
        }),
      });
    }
  }, [SellerDetail]);

  // To check whether we or on mobile view or Desktop view
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 600); // Adjust the threshold based on your design
    };

    // Initial check on component mount
    handleResize();

    // Listen for window resize events
    window.addEventListener('resize', handleResize);

    // Clean up the event listener when the component unmounts
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Onboarding form submission
  const submitForm = async (values: any) => {
    try {
      setLoading(true);
      const {
        farm_number,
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
              id: cert.id,
              name: cert.name,
              type: cert.type,
            };
          })
        : [];
      const copmanyImageDocuments = company_images_videos
        ? await company_images_videos.map((item: any) => {
            return {
              desc: 'company_images_videos',
              url: item.url,
              id: item.id,
              name: item.name,
              type: item.type,
            };
          })
        : [];
      const copmanyAwardsDocuments = awards_recognition
        ? await awards_recognition.map((item: any) => {
            return {
              desc: 'awards_recognition',
              url: item.url,
              id: item.id,
              name: item.name,
              type: item.type,
            };
          })
        : [];
      // GG
      const companyLogos = company_logo
        ? [
            {
              desc: 'company_logo',
              url: company_logo?.url,
              id: company_logo.id,
              name: company_logo.name,
              type: company_logo.typex,
            },
          ]
        : [];
      const gstCerificates = gst_certificate
        ? await gst_certificate?.map((cert: any) => {
            return {
              desc: 'gst_certificate',
              url: cert.url,
              id: cert.id,
              name: cert.name,
              type: cert.type,
            };
          })
        : [];
      const idDocuments = id_document
        ? await id_document?.map((ids: any) => {
            return {
              desc: 'id_document',
              url: ids.url,
              id: ids.id,
              name: ids.name,
              type: ids.type,
            };
          })
        : [];
      const appilicationIdDocuments = applicant_id_document
        ? await applicant_id_document?.map((ids: any) => {
            return {
              desc: 'applicant_id_document',
              url: ids.url,
              id: ids.id,
              name: ids.name,
              type: ids.type,
            };
          })
        : [];
      const additionalCertificates = additionalDetails?.map(
        (cert: any) => cert.additional_certificate
      );
      const additionalCertificateNumbers = additionalDetails?.map(
        (cert: any) => cert.certificate_number
      );
      const body = {
        ...(farm_number && { usdaNumber: farm_number }),
        images: [
          ...companyLogos,
          ...regCertificates,
          ...copmanyImageDocuments,
          ...copmanyAwardsDocuments,
          ...idDocuments,
          ...appilicationIdDocuments,
        ],
        documents: [...gstCerificates, ...additionalDocuments],
        registrationInformation: {
          businessName: business_name,
          country,
          state,
          city,
          street: address_line,
          zipcode: zipcode.toString(),
          businessRegistrationNo: reg_number,
        },
        taxInformation: {
          vatGstApplicable: gst_yes === 'True' ? 'YES' : 'NO',
          vatGstRegistrationNo: gst_number,
        },
        additionalBusinessInformation: {
          typeOfBusiness: business_type,
          typeOfIndustry: industry_type,
          businessEmailId: business_email,
          businessPhone: business_phone.toString(),
          companyWebsite: company_website,
          aboutCompany: company_description,
          additionalCertificate: additionalCertificates,
          certificateNo: additionalCertificateNumbers,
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

      
      // track mixpanel event
      trackMixpanelEvent(TRACK_ONBOARDED, {
        success: data?.sellerOnboarding?.success
      });

      if (!data?.sellerOnboarding?.success)
        toast.error(data?.sellerOnboarding?.message);
      else {
        setFCMCalled(true);
        refetchSellerDetails();
        Cookies.set('onboardedStatus','true');
        window.localStorage.setItem('onboardedStatus', 'true');
        toast.success(data?.sellerOnboarding?.message);
        handleRequestKyc(RequestKYC);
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
    //   return true;
    //   else return false;
    // });
    submitForm(values);
    // if (!validation.includes(false)) {
    //   submitForm(values);
    // }
  };

  return (
    <>
      <div className="col-12 col-md-12 col-xl-12 onboarding_container p-4">
        <div
          className="row col-12 col-md-10 col-xl-10 z-index-100 d-flex align-items-center justify-content-center rounded inner-container"
          style={{ margin: '20px 20px' }}
        >
          {fcmCalled && <FcmTokenComp />}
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
              <h2 className="fs-1 header-main-2">Seller Onboarding</h2>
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
                validationSchema={
                  !isMobile
                    ? personal
                      ? validationSchema
                      : validationSchema1
                    : step === 1
                    ? step1validation
                    : step === 2
                    ? step2validation
                    : personal
                    ? step3validation
                    : step3validationVariant
                }
                onSubmit={(values, { setSubmitting }) => {
                  if (isMobile) {
                    step < 3 && setStep(step + 1);
                    window.scrollTo(20, 20);
                  }
                  ((step === 3 && isMobile) || !isMobile) &&
                    validateAdditionalCertificates(values);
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
                  isValid,
                  /* and other goodies */
                }) => (
                  <form onSubmit={handleSubmit}>
                    {/* Desktop View */}
                    <div className="display-lg-screen">
                      <BusinessInfo
                        setFieldValue={setFieldValue}
                        handleChange={handleChange}
                        values={values}
                        touched={touched}
                        errors={errors}
                        usdaSignUp={SellerDetail?.getSellerDetailsById?.data?.usdaSignUp}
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
                    </div>

                    {/* Mobile View */}
                    {isMobile && (
                      <div className="d-sm-none">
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
                        onClick={() =>
                          validateForm().then(() => {
                            setValidate(true);
                          })
                        }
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
