'use client';
import { Toaster, toast } from 'react-hot-toast';
import { Formik } from 'formik';
import { useState, useEffect } from 'react';
import { useMutation } from '@apollo/client';
import { useRouter } from 'next/navigation';

// Static imports
import { ONBOARDING_USER, UPDATE_USER_DATA } from '../../../graphql/mutation/auth';
import validationSchema from '../../../validations/onboardingValidation';
import validationSchema1 from '../../../validations/onboardingWithoutPersonalProfileValidation';
import step1validation from '../../../validations/step1validation';
import step2validation from '../../../validations/step2validation';
import step3validation from '../../../validations/step3validation';
import step3validationVariant from '../../../validations/step3WithoutPersonalValidation';
import EditBusinessInfo from './editBusinessInfo';
import EditAdditionalBusinessInfo from './editAdditionalBusinessInfo';
import EditPersonalInfo from './editPersonalInfo';

export default function SecondStep(props: any) {
  const [onBoardUser] = useMutation(ONBOARDING_USER, {
    errorPolicy: 'all',
  });
  const [userDataUpdate] = useMutation(UPDATE_USER_DATA,{
    errorPolicy:'all',
  })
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
  const apiData = props?.data;
  const [initialValues, setInitialValues] = useState({
    // Business Information
    farm_number: apiData?.businessAssociationNumber || '',
    // Registration Information
    business_name: apiData?.registrationInformation?.businessName || '',
    country: apiData?.registrationInformation?.country || 'US',
    address_line: apiData?.registrationInformation?.street || '',
    state: apiData?.registrationInformation?.state || '',
    city: apiData?.registrationInformation?.city || '',
    zipcode: apiData?.registrationInformation?.zipcode || '',
    reg_certificate: apiData?.documents?.filter(function (item: any) {
      return item.desc === 'reg_certificate'
    }) || [],
    reg_number: apiData?.registrationInformation?.businessRegistrationNo || '',
    // Tax Information
    gst_yes: apiData?.taxInformation?.vatGstApplicable === 'YES' ? 'True' : 'False',
    gst_no: apiData?.taxInformation?.vatGstApplicable === 'NO' ? 'True' : 'False' || "True",
    gst_number: apiData?.taxInformation?.vatGstRegistrationNo || '',
    gst_certificate: apiData?.images?.filter(function (item: any) {
      return item.desc === 'vat_gst'
    }) || [],
    // Additional Business Information
    business_type: apiData?.additionalBusinessInformation?.typeOfBusiness || '',
    industry_type: apiData?.additionalBusinessInformation?.typeOfIndustry || '',
    business_email:
      apiData?.additionalBusinessInformation?.businessEmailId || '',
    business_phone: apiData?.additionalBusinessInformation?.businessPhone || '',
    company_website:
      apiData?.additionalBusinessInformation?.companyWebsite || '',
    company_description:
      apiData?.additionalBusinessInformation?.aboutCompany || '',
    additional_certificate: '',
    additional_certificate_document: '',
    // certificate_number:
    //   apiData?.additionalBusinessInformation?.certificateNo[0] || '',
    company_logo: apiData?.images?.filter(function (item: any) {
      return item.desc === 'company_logo'
    })[0].url || '',
    company_images_videos: apiData?.images?.filter(function (item: any) {
      return item.desc === 'company_images_videos'
    }) || [],
    awards_recognition: apiData?.images?.filter(function (item: any) {
      return item.desc === 'awards_recognition'
    }) || [],
    // Personal Information
    representative_yes:apiData?.aboutYouInformation?.fullName?.length > 0 ? "True" : 'False',
    representative_no:apiData?.aboutYouInformation?.fullName?.length < 1 ? "True" : 'False' ,
    // Company representative information
    full_name: apiData?.representativeInformation?.fullName || '',
    position: apiData?.representativeInformation?.position || '',
    email_address: apiData?.representativeInformation?.email || '',
    id_document: apiData?.images?.filter(function (item: any) {
      return item.desc === 'id_document'
    }) || [],
    id_document_number:
      apiData?.representativeInformation?.identityDocumentNo || '',

    //About You
    applicant_full_name:
      apiData?.aboutCompanyaboutYouInformation?.fullName || '',
    applicant_position:
      apiData?.aboutCompanyaboutYouInformation?.position || '',
    applicant_email_address:
      apiData?.aboutCompanyaboutYouInformation?.email || '',
    applicant_id_document: apiData?.images?.filter(function (item: any) {
      return item.desc === 'id_document'
    }) || [],
    applicant_id_document_number:
      apiData?.aboutCompanyaboutYouInformation?.identityDocumentNo || '',
  });

  const filteredMediaRegCer = apiData?.documents?.filter(function (item: any) {
    return item.desc === 'reg_certificate'
  })
  const filteredMediaAdditionalCer = apiData?.documents?.filter(function (
    item: any
  ) {
    return item.desc === 'additional_certificate_document'
  })
  const filteredMediaLogo = apiData?.images?.filter(function (item: any) {
    return item.desc === 'company_logo'
  })
  const filteredMediaAward = apiData?.images?.filter(function (item: any) {
    return item.desc === 'awards_recognition'
  })
  const filteredMediaVatGst = apiData?.images?.filter(function (item: any) {
    return item.desc === 'vat_gst'
  })
  const filteredMediaCompanyAssets = apiData?.images?.filter(function (item: any) {
    return item.desc === 'company_images_videos'
  })
  const filteredMediaId = apiData?.images?.filter(function (item: any) {
    return item.desc === 'id_document'
  })
  

  // To check whether we or on mobile view or Desktop view
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 600);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  useEffect(()=>{

  },[apiData])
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
console.log("id_document",id_document);

      const regCertificates = reg_certificate
        ? await reg_certificate?.map((cert: any) => {
            return {
              desc: 'reg_certificate',
              url: cert.name || cert.url,
            };
          })
        : [];
      const copmanyImageDocuments = company_images_videos
        ? await company_images_videos.map((item: any) => {
            return {
              desc: 'company_images_videos',
              url: item.name || item.url,
            };
          })
        : [];
      const copmanyAwardsDocuments = awards_recognition
        ? await awards_recognition.map((item: any) => {
            return {
              desc: 'awards_recognition',
              url: item.name || item.url,
            };
          })
        : [];
      const companyLogos = company_logo
        ? [
            {
              desc: 'company_logo',
              url: company_logo ,
            },
          ]
        : [];
      const gstCerificates = gst_certificate
        ? await gst_certificate?.map((cert: any) => {
            return {
              desc: 'gst_certificate',
              url: cert.name || cert.url,
            };
          })
        : [];
      const idDocuments = id_document
        ? await id_document?.map((ids: any) => {
            return {
              desc: 'id_document',
              url:  ids.url,
            };
          })
        : [];
      const appilicationIdDocuments = applicant_id_document
        ? await applicant_id_document?.map((ids: any) => {
            return {
              desc: 'applicant_id_document',
              url: ids.url,
            };
          })
        : [];
      // const additionalCertificates = additionalDetails?.map(
      //   (cert: any) => cert.additional_certificate
      // );
      // const additionalCertificateNumbers = additionalDetails?.map(
      //   (cert: any) => cert.certificate_number
      // );
      const body = {
        usdaNumber: farm_number,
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
        id:localStorage.getItem('userId'),
        additionalBusinessInformation: {
          typeOfBusiness: business_type,
          typeOfIndustry: industry_type,
          businessEmailId: business_email,
          businessPhone: business_phone.toString(),
          companyWebsite: company_website,
          aboutCompany: company_description,
          // additionalCertificate: additionalCertificates,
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
      console.log("BODY",body);
      
      const { data } = await userDataUpdate({
        variables: {
          input: body,
        },
      });

      if (!data?.ppdOnboarding?.success)
        toast.error(data?.ppdOnboarding?.message);
      else {
        toast.success(data?.ppdOnboarding?.message);
        router.push('/app/dashboard');
      }
      setLoading(false);
    } catch (err: any) {
      toast.error(err?.message);
      setLoading(false);
    }
  };

  // Additinal certificates validation manually without use of formik validator
  // const validateAdditionalCertificates = (values: any) => {
  //   const validation = additionalDetails?.map((item: any) => {
  //     if (
  //       item.additional_certificate.length &&
  //       item.additional_certificate_document[0].medias.length
  //     )
  //       return true;
  //     else return false;
  //   });

  //   if (!validation.includes(false)) {
  //     submitForm(values);
  //   }
  // };

  return (
    <>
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
      <div>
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
        <div>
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
              submitForm(values);
              // ((step === 3 && isMobile) || !isMobile) &&
                // validateAdditionalCertificates(values);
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
                  <EditBusinessInfo
                    setFieldValue={setFieldValue}
                    handleChange={handleChange}
                    values={values}
                    touched={touched}
                    errors={errors}
                  />
                  <EditAdditionalBusinessInfo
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
                  <EditPersonalInfo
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
                      <EditBusinessInfo
                        setFieldValue={setFieldValue}
                        handleChange={handleChange}
                        values={values}
                        touched={touched}
                        errors={errors}
                      />
                    )}
                    {step === 2 && (
                      <EditAdditionalBusinessInfo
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
                      <EditPersonalInfo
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
                    className="btn-update btn-absol2"
                  >
                    {step !== 3 ? (
                      'Continue'
                    ) : !loading ? (
                      'Update'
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
                    className="btn-update btn-absol2"
                  >
                    {!loading ? (
                      'Update'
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

      <Toaster />
    </>
  );
}
