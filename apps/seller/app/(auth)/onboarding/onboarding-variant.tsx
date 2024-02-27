/* eslint-disable react/no-unescaped-entities */
'use client';
import { Toaster, toast } from 'react-hot-toast';
import { Formik } from 'formik';
import validationSchema from '../../../validations/onboardingValidation';
import { useState } from 'react';
import BusinessInfo from '../../app/onboarding/business-info';
import AdditionalBusinessInfo from '../../app/onboarding/additional_business_info';
import PersonalInfo from '../../app/onboarding/personal_info';

export default function RegisterControl() {
  const categories = ["Chemicals", "Metal & Alloys", "Rubber", "Plastics", "Fabric & Textile", "Agriculture"]
  const markets = ["North America", "South America", "Western Europe", "Eastern Europe", "Asia", "Southeast Asia", "Pacific Asia", "Middle East", "Africa"]
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedMarkets, setSelectedMarkets] = useState<string[]>([]);
  const [initialValues, setInitialValues] = useState({
    // Business Information
    farm_number: '123456',
    // Registration Information
    business_name: '',
    country: '',
    address_line: '',
    state: '',
    city: '',
    zipcode: '',
    reg_certificate: '',
    reg_number: '',
    // Tax Information
    gst_yes: "True",
    gst_no: "False",
    gst_number: '',
    gst_certificate: '',
    // Additional Business Information
    business_type: '',
    industry_type: '',
    business_email: 'aa@aa.com',
    business_phone: '',
    company_website: '',
    company_description: '',
    additional_certificate: '',
    additional_certificate_document: '',
    certificate_number: '',
    company_logo: '',
    company_images_videos: '',
    awards_recognition: '',
    // Personal Information
    representative_yes: "False",
    representative_no: "True",
    // Company representative information
    full_name: '',
    position: '',
    email_address: '',
    id_document: '',
    id_document_number: '',
  })

  // console.log("aa", initialValues);
  

  const handleSelectCategories = (categoryName:any) =>{
    const isCategorySelected = selectedCategories.includes(categoryName)
    if(isCategorySelected){
       const updatedCategories = selectedCategories.filter((category:any) => category != categoryName)
       setSelectedCategories(updatedCategories);
    } else {
       setSelectedCategories([...selectedCategories, categoryName]);
    }
   }

  const handleSelectMarkets = (marketName:any) =>{
    const isMarketSelected = selectedMarkets.includes(marketName)
    if(isMarketSelected){
        const updatedMarkets = selectedMarkets.filter((market:any) => market != marketName)
        setSelectedMarkets(updatedMarkets);
    } else {
      setSelectedMarkets([...selectedMarkets, marketName]);
    }
   }


  return (
    <>
      <div
        className="col-12 col-md-12 col-xl-12 onboarding_container p-4"
      >
        <div
          className="row col-12 col-md-10 col-xl-10 z-index-100 d-flex align-items-center justify-content-center rounded inner-container"
          style={{ margin: '20px 20px' }}
        >
          <div className="col-lg-12 mx-auto bac pad-container">
            <div className="mb-10 mt-6" style={{ borderBottom: "1px solid #E0E0E0" }}>
              <h2 className="fs-1 header-main-2">Seller Onboarding</h2>
            </div>
            <div
              className="row col-12 col-md-10 col-xl-6 z-index-100 d-flex align-items-center justify-content-center rounded"
              style={{ margin: '20px auto' }}
            >
              <Formik
                initialValues={initialValues}
                enableReinitialize
                validationSchema={validationSchema}
                onSubmit={(values, { setSubmitting }) => {
                  console.log('values', values);
                  toast.success("Profile Created Successfully!")
                } }
              >
                {({
                  values, errors, touched, handleChange, handleBlur, handleSubmit, isSubmitting, setFieldValue, isValid, dirty
                  /* and other goodies */
                }) => (
                  <form onSubmit={handleSubmit}>
                    <BusinessInfo setFieldValue={setFieldValue} handleChange={handleChange} values={values} touched={touched} errors={errors} />
                    <AdditionalBusinessInfo setFieldValue={setFieldValue} handleChange={handleChange} values={values} touched={touched} errors={errors} />
                    <PersonalInfo setFieldValue={setFieldValue} handleChange={handleChange} values={values} touched={touched} errors={errors} />
                    <div className="d-grid gap-2">
                      <button
                        type="submit"
                        // disabled={!(isValid && dirty)}
                        className="btn-custom mb-10 mt-6"
                      >
                        Agree & Submit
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
