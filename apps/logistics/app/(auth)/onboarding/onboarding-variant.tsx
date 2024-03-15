/* eslint-disable react/no-unescaped-entities */
'use client';
import { Toaster, toast } from 'react-hot-toast';
import { Formik } from 'formik';
import { useRouter } from 'next/navigation';
import { useMutation } from '@apollo/client';
import { useState, useEffect } from 'react';


// Static imports
import { ONBOARDING_USER } from '../../../graphql/mutation/auth';
import validationSchema from '../../../validations/onboardingValidation';
import step1validation from '../../../validations/step1validation';
import step2validation from '../../../validations/step2validation';
import BusinessInfo from '../../app/onboarding/business-info';
import PersonalInfo from '../../app/onboarding/freight-info';

export default function RegisterControl() {
  const router = useRouter();
  const [onBoardUser] = useMutation(ONBOARDING_USER);
  const [isMobile, setIsMobile] = useState(false);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [initialValues, setInitialValues] = useState({
    // Registration Information
    business_name: '',
    address_line: '',
    state: '',
    city: '',
    zipcode: '',
    reg_certificate: [],
    reg_number: '',
    // Additional Business Information
    business_email: '',
    business_phone: '',
    company_website: '',
    company_description: '',
    company_logo: '',
    // Freight Information
    air_freight: true,
    air_freight_list: [],
    truck_freight: false,
    truck_freight_list: [],
    sea_freight: false,
    sea_freight_list: [],
    rail_freight: false,
    rail_freight_list: [],
  });

  const validateAuth = () => {
    const loggedIn = localStorage.getItem('accessToken');
    return loggedIn;
  };

  useEffect(() => {
    if (!validateAuth()) {
      router.push('/login');
    }
  }, []);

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

  const onFormSubmit = async (values: any) => {
    try {
      setLoading(true);
      const {
        air_freight_list,
        truck_freight_list,
        sea_freight_list,
        rail_freight_list,
        reg_certificate,
        company_logo,
        company_description,
        company_website,
        business_phone,
        business_email,
        reg_number,
        zipcode,
        address_line,
        city,
        business_name,
        state,
      } = values;
      const regCertificates = reg_certificate
        ? await reg_certificate.map((cert: any) => {
            return {
              desc: 'reg_certificate',
              url: cert.name,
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
      const body = {
        images: [...companyLogos],
        documents: [...regCertificates],
        businessInformation: {
          businessName: business_name,
          state: state,
          city: city,
          street: address_line,
          zipcode: zipcode,
          businessRegistrationNo: reg_number,
          businessEmail: business_email,
          businessPhoneNo: business_phone.toString(),
          companyWebsite: company_website,
          aboutCompany: company_description,
        },
        frieghtInformation: {
          airFreight: air_freight_list.length ? air_freight_list : [''],
          truckFreight: truck_freight_list.length ? truck_freight_list : [''],
          seaFreight: sea_freight_list.length ? sea_freight_list : [''],
          railFreight: rail_freight_list.length ? rail_freight_list : [''],
        },
      };
      const { data } = await onBoardUser({
        variables: {
          input: body,
        },
      });

      if (!data?.logisticsOnboarding?.success)
        toast.error(data?.logisticsOnboarding?.message);
      else {
        toast.success(data?.logisticsOnboarding?.message);
        router.push('/app/dashboard');
      }
      setLoading(false);
    } catch (err: any) {
      console.log('data api error', err);
      toast.error(err?.message);
      setLoading(false);
    }
  };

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
              <h2 className="fs-1 header-main-2">Logistics Onboarding</h2>
            </div>
            <h5 className="step-label d-sm-none">Step {step} of 2</h5>
            <div className="stepper-container d-sm-none">
              <div
                className={`stepper-grey ${step >= 1 && 'stepper-active'}`}
              ></div>
              <div
                className={`stepper-grey ${step >= 2 && 'stepper-active'}`}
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
                    ? validationSchema
                    : step === 1
                    ? step1validation
                    : step2validation
                }
                onSubmit={(values, { setSubmitting }) => {
                  console.log('values', values);
                  if (isMobile) {
                    step < 2 && setStep(step + 1);
                    window.scrollTo(20, 20);
                  }
                  ((step === 2 && isMobile) || !isMobile) &&
                    onFormSubmit(values);
                }}
              >
                {({
                  values,
                  errors,
                  touched,
                  handleChange,
                  handleBlur,
                  handleSubmit,
                  isSubmitting,
                  setFieldValue,
                  isValid,
                  dirty,
                  /* and other goodies */
                }) => (
                  <form onSubmit={handleSubmit}>
                    <div className="display-lg-screen">
                      <BusinessInfo
                        setFieldValue={setFieldValue}
                        handleChange={handleChange}
                        values={values}
                        touched={touched}
                        errors={errors}
                      />
                      <PersonalInfo
                        setFieldValue={setFieldValue}
                        handleChange={handleChange}
                        values={values}
                        touched={touched}
                        errors={errors}
                      />
                    </div>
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
                          <PersonalInfo
                            setFieldValue={setFieldValue}
                            handleChange={handleChange}
                            values={values}
                            touched={touched}
                            errors={errors}
                          />
                        )}
                      </div>
                    )}
                    <div className="d-sm-none gap-2 w-100">
                      <button
                        type="submit"
                        className="btn-custom mb-10 mt-6 w-100"
                      >
                        {step !== 2 ? (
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
                    <div className="d-sm-grid gap-2 display-lg-screen">
                      <button
                        type="submit"
                        disabled={loading}
                        // disabled={!(isValid && dirty)}
                        className="btn-custom mb-10 mt-6"
                      >
                        {!loading ? (
                          'Submit'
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
